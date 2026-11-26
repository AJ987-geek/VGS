import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import {
  ArrowLeft,
  Download,
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import Button from '../components/ui/Button';
import {
  fetchCategories,
  createCategory,
  insertProductsInBatches,
} from '../lib/api';
import {
  ALLOWED_UNITS,
  isValidImageUrl,
  parseNonNegativeNumber,
  sanitizeText,
} from '../lib/validation';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../i18n';
import { cn, formatCurrency } from '../lib/utils';

const SAMPLE_ROWS = [
  ['name', 'category', 'price', 'mrp', 'unit', 'pack_size', 'in_stock', 'image_url'],
  ['Amul Taaza Milk', 'Dairy & Bread', 27, 28, 'ml', '500', 'true', ''],
  ['Aashirvaad Chakki Atta', 'Atta, Rice & Dal', 255, 280, 'kg', '5', 'true', ''],
  ['Tata Salt Iodised', 'Masalas & Cooking Oils', 28, 30, 'kg', '1', 'true', ''],
  ['Maggi Masala Noodles', 'Snacks & Munchies', 14, 15, 'g', '70', 'true', ''],
];

function downloadSampleSheet() {
  const csv = Papa.unparse(SAMPLE_ROWS);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'vikas-store-sample-sheet.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function parseBoolean(val) {
  const s = String(val ?? 'true').trim().toLowerCase();
  if (s === 'false' || s === '0' || s === 'no' || s === 'n') return false;
  return true;
}

export default function BulkUploadPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t } = useI18n();

  const fileRef = useRef(null);
  const [categories, setCategories] = useState([]);
  const [rawRows, setRawRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [autoCreateCats, setAutoCreateCats] = useState(true);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => {});
  }, []);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setResult(null);
    setFileName(file.name);

    try {
      const ext = file.name.split('.').pop()?.toLowerCase();
      let objects = [];

      if (ext === 'csv' || ext === 'txt') {
        const text = await file.text();
        const parsed = Papa.parse(text, {
          header: true,
          skipEmptyLines: true,
          transformHeader: (h) => h.trim().toLowerCase(),
        });
        objects = parsed.data || [];
      } else {
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array' });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet, { defval: '' });
        objects = json.map((row) => {
          const lower = {};
          Object.entries(row).forEach(([k, v]) => {
            lower[String(k).trim().toLowerCase()] = v;
          });
          return lower;
        });
      }

      if (objects.length === 0) {
        showToast(t('errReadFile'), 'error');
        setRawRows([]);
        return;
      }
      setRawRows(objects);
    } catch {
      showToast(t('errReadFile'), 'error');
      setRawRows([]);
    }
  };

  // Validate every row against current categories & rules
  const { analyzed, missingCategoryNames } = useMemo(() => {
    const missingSet = new Set();

    const list = rawRows.map((row, idx) => {
      const name = sanitizeText(row.name, 140);
      const catText = sanitizeText(row.category, 80);
      const price = parseNonNegativeNumber(row.price);
      const mrp = parseNonNegativeNumber(row.mrp);
      const rawUnit = String(row.unit || 'pack').trim();
      const unit = ALLOWED_UNITS.includes(rawUnit) ? rawUnit : 'pack';
      const pack_size = sanitizeText(row.pack_size || '1', 30);
      const in_stock = parseBoolean(row.in_stock);
      const image_url = sanitizeText(row.image_url, 600);

      const matchedCat = categories.find(
        (c) =>
          c.id === catText ||
          c.name.toLowerCase() === catText.toLowerCase()
      );

      if (catText && !matchedCat) {
        missingSet.add(catText);
      }

      const rowErrors = [];
      if (!name) rowErrors.push(t('errMissingName'));
      if (price === null || Number.isNaN(price)) rowErrors.push(t('errInvalidPrice'));
      if (Number.isNaN(mrp)) rowErrors.push(t('errInvalidMrp'));
      if (!catText || (!matchedCat && !autoCreateCats)) {
        rowErrors.push(t('errUnknownCategory'));
      }
      if (image_url && !isValidImageUrl(image_url)) {
        rowErrors.push(t('errInvalidUrl'));
      }

      return {
        rowNum: idx + 2,
        valid: rowErrors.length === 0,
        errors: rowErrors,
        catText,
        category_id: matchedCat?.id || null,
        payload: {
          name,
          price: price ?? 0,
          mrp: mrp !== null && !Number.isNaN(mrp) && mrp > 0 ? mrp : null,
          unit,
          pack_size,
          in_stock,
          image_url: image_url || null,
        },
      };
    });

    return { analyzed: list, missingCategoryNames: Array.from(missingSet) };
  }, [rawRows, categories, autoCreateCats, t]);

  const validRows = analyzed.filter((r) => r.valid);
  const invalidCount = analyzed.length - validRows.length;

  const handleImport = async () => {
    if (validRows.length === 0 || importing) return;
    setImporting(true);

    try {
      let currentCategories = [...categories];

      // Create missing categories if opted in
      if (autoCreateCats && missingCategoryNames.length > 0) {
        for (const catName of missingCategoryNames) {
          const created = await createCategory({
            name: catName,
            icon: 'ShoppingBag',
            sort_order: currentCategories.length,
          });
          currentCategories.push(created);
        }
        setCategories(currentCategories);
      }

      const readyToInsert = validRows
        .map((r) => {
          const cat =
            currentCategories.find(
              (c) => c.id === r.category_id || c.name.toLowerCase() === r.catText.toLowerCase()
            ) || null;
          if (!cat) return null;
          return { ...r.payload, category_id: cat.id };
        })
        .filter(Boolean);

      const { inserted, failed } = await insertProductsInBatches(readyToInsert, 50);
      const skipped = analyzed.length - inserted;
      setResult({ added: inserted, skipped: skipped + failed });
      setRawRows([]);
      setFileName('');
      showToast(t('importDone', { added: inserted, skipped }));
    } catch {
      showToast(t('actionFailed'), 'error');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="inline-flex items-center gap-1.5 min-h-tap px-2 -ml-2 rounded-xl text-xs font-heading font-bold text-ink hover:bg-card"
        >
          <ArrowLeft size={18} /> {t('back')}
        </button>
        <div>
          <h1 className="text-xl font-heading font-black">{t('bulkTitle')}</h1>
          <p className="text-xs text-muted">{t('bulkSubtitle')}</p>
        </div>
      </div>

      {/* Download Sample Sheet */}
      <div className="bg-lime/25 border-2 border-lime rounded-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-ink text-lime flex items-center justify-center shrink-0">
            <FileSpreadsheet size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-heading font-extrabold text-ink">{t('downloadSample')}</p>
            <p className="text-[11px] text-ink/75">{t('uploadSheetHint')}</p>
          </div>
        </div>
        <Button variant="dark" leftIcon={Download} onClick={downloadSampleSheet}>
          CSV
        </Button>
      </div>

      {/* File Upload Dropzone */}
      <div
        onClick={() => fileRef.current?.click()}
        className="bg-card rounded-banner border-2 border-dashed border-ink/25 hover:border-ink p-8 text-center space-y-3 cursor-pointer shadow-soft transition"
      >
        <div className="w-14 h-14 rounded-2xl bg-green text-ink border-2 border-ink shadow-chunky mx-auto flex items-center justify-center">
          <Upload size={26} strokeWidth={2.5} />
        </div>
        <p className="text-sm font-heading font-extrabold text-ink">{t('uploadSheetTitle')}</p>
        {fileName && <p className="text-xs text-muted font-medium">{fileName}</p>}
        <input
          ref={fileRef}
          type="file"
          accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={handleFile}
          className="hidden"
        />
      </div>

      {/* Result Banner */}
      {result && (
        <div className="bg-ink text-card rounded-banner p-5 space-y-3 shadow-float">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-lime text-ink flex items-center justify-center shrink-0">
              <CheckCircle2 size={24} strokeWidth={2.5} />
            </div>
            <p className="text-base font-heading font-extrabold text-lime">
              {t('importDone', { added: result.added, skipped: result.skipped })}
            </p>
          </div>
          <Button variant="primary" onClick={() => navigate('/products')} className="w-full">
            {t('navProducts')}
          </Button>
        </div>
      )}

      {/* Preview Table */}
      {analyzed.length > 0 && (
        <section className="bg-card rounded-card border border-ink/10 shadow-soft p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-heading font-extrabold">
              {t('previewHeading', { valid: validRows.length, invalid: invalidCount })}
            </h2>
            <button
              type="button"
              onClick={() => {
                setRawRows([]);
                setFileName('');
              }}
              className="inline-flex items-center gap-1 text-xs font-heading font-bold text-muted hover:text-danger min-h-tap"
            >
              <X size={14} /> {t('clearSheet')}
            </button>
          </div>

          {/* Missing categories toggle */}
          {missingCategoryNames.length > 0 && (
            <div className="bg-lime/25 border border-ink/15 rounded-xl p-3 space-y-2">
              <p className="text-xs font-heading font-bold text-ink">
                {t('missingCategoriesNotice', { list: missingCategoryNames.join(', ') })}
              </p>
              <label className="flex items-center gap-2.5 cursor-pointer min-h-[36px]">
                <input
                  type="checkbox"
                  checked={autoCreateCats}
                  onChange={(e) => setAutoCreateCats(e.target.checked)}
                  className="w-5 h-5 accent-ink rounded"
                />
                <span className="text-xs font-medium text-ink">
                  {t('createMissingCategories')}
                </span>
              </label>
            </div>
          )}

          {/* Rows Table */}
          <div className="overflow-x-auto max-h-80 border border-ink/10 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-bg border-b border-ink/10 font-heading font-bold text-muted sticky top-0">
                <tr>
                  <th className="p-2.5">#</th>
                  <th className="p-2.5">{t('itemName')}</th>
                  <th className="p-2.5">{t('categoryLabel')}</th>
                  <th className="p-2.5">{t('priceLabel')}</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {analyzed.map((r) => (
                  <tr
                    key={r.rowNum}
                    className={cn(!r.valid && 'bg-danger/10')}
                  >
                    <td className="p-2.5 text-muted">{r.rowNum}</td>
                    <td className="p-2.5 font-bold text-ink">{r.payload.name || '—'}</td>
                    <td className="p-2.5 text-muted">{r.catText || '—'}</td>
                    <td className="p-2.5 font-bold">
                      {r.valid ? formatCurrency(r.payload.price) : '—'}
                    </td>
                    <td className="p-2.5">
                      {r.valid ? (
                        <span className="inline-flex items-center gap-1 text-ink bg-lime px-2 py-0.5 rounded-md font-heading font-bold text-[10px]">
                          <CheckCircle2 size={12} /> OK
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-danger font-bold text-[11px]">
                          <AlertCircle size={13} className="shrink-0" />
                          {r.errors.join(', ')}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Button
            variant="primary"
            size="lg"
            isLoading={importing}
            disabled={validRows.length === 0}
            onClick={handleImport}
            className="w-full"
          >
            {importing ? t('importing') : t('confirmImport', { count: validRows.length })}
          </Button>
        </section>
      )}
    </div>
  );
}
