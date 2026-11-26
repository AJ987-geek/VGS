// Zero-dependency CSV and Excel (.xlsx) parser for Bulk Upload.

export const SAMPLE_CSV = `name,category,price,mrp,unit,stock,description
Amul Taaza Milk,dairy-bread-eggs,27,28,500 ml,25,Fresh toned milk
Aashirvaad Chakki Atta,atta-rice-dal,255,280,5 kg,15,Whole wheat sharbati atta
Tata Salt Iodised,masala-oil,28,30,1 kg,40,Pure iodised salt
Maggi Masala Noodles,snacks-biscuits,14,15,70 g,50,2-minute instant noodles
Fresh Red Onions,fruits-veggies,38,45,1 kg,30,Morning mandi fresh onions`;

export function downloadSampleCsv() {
  const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'vikas-store-sample-items.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** RFC-4180 compliant CSV parser (supports quoted commas & newlines). */
export function parseCsvText(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  const clean = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c !== '')) rows.push(row);
  }
  return rows;
}

// ── Minimal browser-native .xlsx reader (ZIP + DecompressionStream + DOMParser) ──
async function inflateRaw(bytes) {
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  writer.write(bytes);
  writer.close();
  const buf = await new Response(ds.readable).arrayBuffer();
  return new TextDecoder('utf-8').decode(buf);
}

async function extractZipEntries(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  const u8 = new Uint8Array(arrayBuffer);
  const files = {};

  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd === -1) throw new Error('Invalid XLSX archive');

  const cdOffset = view.getUint32(eocd + 16, true);
  const cdEntries = view.getUint16(eocd + 10, true);
  let ptr = cdOffset;

  for (let i = 0; i < cdEntries; i++) {
    if (view.getUint32(ptr, true) !== 0x02014b50) break;
    const method = view.getUint16(ptr + 10, true);
    const compSize = view.getUint32(ptr + 20, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localOffset = view.getUint32(ptr + 42, true);

    const name = new TextDecoder().decode(u8.slice(ptr + 46, ptr + 46 + nameLen));
    ptr += 46 + nameLen + extraLen + commentLen;

    if (name === 'xl/sharedStrings.xml' || name === 'xl/worksheets/sheet1.xml') {
      const localNameLen = view.getUint16(localOffset + 26, true);
      const localExtraLen = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + localNameLen + localExtraLen;
      const slice = u8.slice(dataStart, dataStart + compSize);
      if (method === 0) {
        files[name] = new TextDecoder('utf-8').decode(slice);
      } else if (method === 8) {
        files[name] = await inflateRaw(slice);
      }
    }
  }
  return files;
}

function colRefToIndex(ref = '') {
  const letters = ref.replace(/\d+/g, '').toUpperCase();
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, idx - 1);
}

async function parseXlsxFile(file) {
  const buf = await file.arrayBuffer();
  const entries = await extractZipEntries(buf);
  const sheetXml = entries['xl/worksheets/sheet1.xml'];
  if (!sheetXml) throw new Error('Worksheet not found');

  const parser = new DOMParser();
  const sharedStrings = [];
  if (entries['xl/sharedStrings.xml']) {
    const ssDoc = parser.parseFromString(entries['xl/sharedStrings.xml'], 'application/xml');
    ssDoc.querySelectorAll('si').forEach((si) => {
      const text = Array.from(si.querySelectorAll('t'))
        .map((t) => t.textContent || '')
        .join('');
      sharedStrings.push(text);
    });
  }

  const sheetDoc = parser.parseFromString(sheetXml, 'application/xml');
  const rows = [];
  sheetDoc.querySelectorAll('sheetData > row').forEach((rowEl) => {
    const rowArr = [];
    rowEl.querySelectorAll('c').forEach((c) => {
      const colIdx = colRefToIndex(c.getAttribute('r') || '');
      const type = c.getAttribute('t');
      let val = '';
      if (type === 's') {
        const sIdx = Number(c.querySelector('v')?.textContent || 0);
        val = sharedStrings[sIdx] ?? '';
      } else if (type === 'inlineStr') {
        val = c.querySelector('is t')?.textContent ?? '';
      } else {
        val = c.querySelector('v')?.textContent ?? '';
      }
      rowArr[colIdx] = String(val).trim();
    });
    if (rowArr.some((v) => v && v.length > 0)) {
      rows.push(rowArr.map((v) => v ?? ''));
    }
  });
  return rows;
}

/**
 * Parse a .csv or .xlsx file into normalized product objects ready for preview & import.
 */
export async function parseBulkFile(file, categories = []) {
  const ext = file.name.split('.').pop().toLowerCase();
  let matrix;
  if (ext === 'xlsx') {
    matrix = await parseXlsxFile(file);
  } else {
    const text = await file.text();
    matrix = parseCsvText(text);
  }

  if (!matrix || matrix.length < 2) {
    throw new Error('File must have a header row and at least one item row');
  }

  const headers = matrix[0].map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const findCol = (aliases) => headers.findIndex((h) => aliases.includes(h));

  const idxName = findCol(['name', 'item', 'itemname', 'product', 'productname', 'title']);
  const idxCategory = findCol(['category', 'cat', 'section']);
  const idxPrice = findCol(['price', 'sellingprice', 'rate', 'sp']);
  const idxMrp = findCol(['mrp', 'originalprice', 'listprice']);
  const idxUnit = findCol(['unit', 'size', 'pack', 'packsize', 'weight']);
  const idxStock = findCol(['stock', 'qty', 'quantity', 'available', 'instock']);
  const idxDesc = findCol(['description', 'desc', 'details', 'note']);
  const idxImage = findCol(['image', 'photo', 'imageurl', 'img']);

  if (idxName === -1 || idxPrice === -1) {
    throw new Error('Missing required columns: "name" and "price"');
  }

  const defaultCatId = categories[0]?.id || 'dairy-bread-eggs';
  const resolveCategory = (raw) => {
    if (!raw) return defaultCatId;
    const q = raw.toLowerCase().trim();
    const found = categories.find(
      (c) =>
        c.id.toLowerCase() === q ||
        c.name.toLowerCase().includes(q) ||
        (c.shortName && c.shortName.toLowerCase().includes(q))
    );
    return found ? found.id : defaultCatId;
  };

  return matrix.slice(1).map((cols, i) => {
    const name = (cols[idxName] || '').trim();
    const price = Number(String(cols[idxPrice] || '').replace(/[^\d.]/g, ''));
    const mrpRaw = idxMrp !== -1 ? Number(String(cols[idxMrp] || '').replace(/[^\d.]/g, '')) : 0;
    const mrp = mrpRaw > price ? mrpRaw : price;
    const unit = idxUnit !== -1 && cols[idxUnit] ? cols[idxUnit].trim() : '1 pack';
    const rawStock = idxStock !== -1 ? String(cols[idxStock] || '').trim().toLowerCase() : '20';
    let stock = 20;
    if (rawStock === 'no' || rawStock === 'false' || rawStock === '0') stock = 0;
    else if (rawStock === 'yes' || rawStock === 'true' || rawStock === '') stock = 20;
    else if (!Number.isNaN(Number(rawStock))) stock = Math.max(0, Number(rawStock));

    const category = resolveCategory(idxCategory !== -1 ? cols[idxCategory] : '');
    const description = idxDesc !== -1 ? (cols[idxDesc] || '').trim() : '';
    const image =
      idxImage !== -1 && cols[idxImage]
        ? cols[idxImage].trim()
        : 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80';

    const errors = [];
    if (!name) errors.push('Missing name');
    if (!price || Number.isNaN(price) || price <= 0) errors.push('Invalid price');

    return {
      rowNumber: i + 2,
      valid: errors.length === 0,
      errors,
      product: {
        name,
        category,
        price,
        mrp,
        unit,
        stock,
        description,
        image,
      },
    };
  });
}
