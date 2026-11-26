import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Download, CheckCircle2, AlertCircle, FileSpreadsheet, X } from 'lucide-react';
import Button from '../components/ui/Button';
import { useCatalog } from '../context/CatalogContext';
import { useAdminLang } from './i18n';
import { downloadSampleCsv, parseBulkFile } from './csvUtils';
import { formatCurrency, cn } from '../lib/utils';

export default function AdminBulkUploadPage() {
  const { categories, addProductsBulk } = useCatalog();
  const { t } = useAdminLang();
  const navigate = useNavigate();

  const fileRef = useRef(null);
  const [fileName, setFileName] = useState('');
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [importedCount, setImportedCount] = useState(0);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setImportedCount(0);
    setFileName(file.name);
    try {
      const parsed = await parseBulkFile(file, categories);
      setRows(parsed);
    } catch (err) {
      setRows([]);
      setError(err?.message || t('parseError'));
    } finally {
      e.target.value = '';
    }
  };

  const validRows = rows.filter((r) => r.valid);

  const handleImport = () => {
    if (validRows.length === 0) return;
    const count = addProductsBulk(validRows.map((r) => r.product));
    setImportedCount(count);
    setRows([]);
    setFileName('');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-heading font-black text-ink">{t('bulkTitle')}</h1>
        <p className="text-xs text-muted">{t('bulkSub')}</p>
      </div>

      {/* Step 1: Download Sample CSV */}
      <div className="bg-lime/25 border border-lime rounded-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-ink text-lime flex items-center justify-center shrink-0">
            <FileSpreadsheet size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-heading font-black text-ink">{t('downloadSample')}</p>
            <p className="text-[11px] text-ink/75">{t('uploadHint')}</p>
          </div>
        </div>

        <Button
          type="button"
          variant="dark"
          size="sm"
          leftIcon={Download}
          onClick={downloadSampleCsv}
          className="!h-11 !px-4"
        >
          CSV
        </Button>
      </div>

      {/* Step 2: File Picker */}
      <div
        onClick={() => fileRef.current?.click()}
        className="bg-card rounded-banner border-2 border-dashed border-ink/25 hover:border-ink p-8 text-center space-y-3 cursor-pointer transition tap-ripple shadow-soft"
      >
        <div className="w-14 h-14 rounded-2xl bg-green text-ink mx-auto flex items-center justify-center shadow-chunky border-2 border-ink">
          <Upload size={26} strokeWidth={2.5} />
        </div>
        <p className="text-sm font-heading font-black text-ink">{t('uploadFile')}</p>
        {fileName && (
          <p className="text-xs font-bold text-muted">{fileName}</p>
        )}
        <input
          ref={fileRef}
          type="file"
          accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="bg-danger/10 border border-danger/30 text-danger rounded-2xl p-3.5 flex items-center gap-2.5 text-xs font-bold">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Success */}
      {importedCount > 0 && (
        <div className="bg-ink text-white rounded-banner p-5 space-y-3 shadow-float">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-lime text-ink flex items-center justify-center shrink-0">
              <CheckCircle2 size={24} strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-base font-heading font-black text-lime">
                {importedCount} {t('importSuccess')}
              </h2>
            </div>
          </div>
          <Button
            variant="primary"
            onClick={() => navigate('/admin')}
            className="w-full"
          >
            {t('productsTitle')}
          </Button>
        </div>
      )}

      {/* Preview Table */}
      {rows.length > 0 && (
        <section className="bg-card rounded-card border border-ink/10 shadow-soft p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-heading font-black text-ink">{t('previewTitle')}</h2>
              <p className="text-xs text-muted">
                {validRows.length} / {rows.length} {t('validRows')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setRows([]);
                setFileName('');
              }}
              className="inline-flex items-center gap-1 text-xs font-heading font-bold text-muted hover:text-danger min-h-[40px] px-2"
            >
              <X size={14} /> {t('clearFile')}
            </button>
          </div>

          <div className="divide-y divide-ink/5 max-h-72 overflow-y-auto">
            {rows.map((r) => (
              <div
                key={r.rowNumber}
                className={cn(
                  'py-2.5 flex items-center justify-between gap-2 text-xs',
                  !r.valid && 'bg-danger/5 px-2 rounded-lg'
                )}
              >
                <div className="min-w-0">
                  <p className="font-heading font-bold text-ink truncate">
                    {r.product.name || `(Row ${r.rowNumber})`}
                  </p>
                  <p className="text-[11px] text-muted">
                    {r.product.unit} · {r.product.category}
                  </p>
                  {!r.valid && (
                    <p className="text-[11px] text-danger font-bold">{r.errors.join(', ')}</p>
                  )}
                </div>
                <span className="font-heading font-black text-ink shrink-0">
                  {r.valid ? formatCurrency(r.product.price) : '—'}
                </span>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="primary"
            size="lg"
            disabled={validRows.length === 0}
            onClick={handleImport}
            className="w-full !h-14 !text-base shadow-chunky border-2 border-ink"
          >
            {t('importNow')} ({validRows.length})
          </Button>
        </section>
      )}
    </div>
  );
}
