'use client';

// ============ CSV EXPORT ============
export function exportCSV(rows: Record<string, any>[], filename: string, columns?: string[]) {
  if (rows.length === 0) {
    alert('No data to export');
    return;
  }
  const cols = columns ?? Object.keys(rows[0]);
  const escape = (v: any) => {
    if (v == null) return '';
    const s = String(v);
    // Formula injection prevention
    if (/^[=+\-@]/.test(s)) return `'${s}`;
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const csv = [
    cols.map(escape).join(','),
    ...rows.map(r => cols.map(c => escape(r[c])).join(',')),
  ].join('\r\n');
  // UTF-8 BOM for Excel compatibility
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
  downloadBlob(blob, filename);
}

// ============ XLSX EXPORT ============
export async function exportXLSX(rows: Record<string, any>[], filename: string, sheetName = 'Sheet1', columns?: string[]) {
  if (rows.length === 0) {
    alert('No data to export');
    return;
  }
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheetName);
  const cols = columns ?? Object.keys(rows[0]);

  ws.columns = cols.map(c => ({
    header: c,
    key: c,
    width: Math.min(40, Math.max(12, c.length + 4)),
  }));
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF173C35' } };
  ws.getRow(1).font = { bold: true, color: { argb: 'FFF5F0E7' } };

  rows.forEach(r => {
    const row: any = {};
    cols.forEach(c => {
      const v = r[c];
      // Prevent formula injection
      if (typeof v === 'string' && /^[=+\-@]/.test(v)) row[c] = `'${v}`;
      else row[c] = v;
    });
    ws.addRow(row);
  });
  ws.views = [{ state: 'frozen', ySplit: 1 }];
  ws.autoFilter = { from: 'A1', to: `${String.fromCharCode(64 + cols.length)}1` };

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  downloadBlob(blob, filename);
}

// ============ PDF EXPORT ============
export async function exportPropertyPDF(property: any, owner?: any) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210;

  // Header band
  doc.setFillColor(23, 60, 53);
  doc.rect(0, 0, W, 40, 'F');
  doc.setTextColor(245, 240, 231);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.text('IJARABOT', 15, 22);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Sizga mos joy. Sizga mos narx.', 15, 30);

  // Title
  doc.setTextColor(23, 60, 53);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  const title = doc.splitTextToSize(property.title, W - 30);
  doc.text(title, 15, 55);

  // Price
  doc.setFontSize(28);
  doc.setTextColor(182, 140, 90);
  const price = `${Number(property.rentalPrice).toLocaleString('uz-UZ')} ${property.currency}`;
  doc.text(price, 15, 75);
  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  doc.text(`/ ${property.rentalPeriod}`, 15 + doc.getTextWidth(price) + 2, 75);

  // Location
  doc.setTextColor(50, 50, 50);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  const loc = `${property.city}${property.district ? ', ' + property.district : ''} — ${property.region}`;
  doc.text(loc, 15, 85);

  // Characteristics
  let y = 100;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(23, 60, 53);
  doc.text('Xususiyatlar', 15, y);
  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(50, 50, 50);
  const lines = [
    `Kategoriya: ${property.category}`,
    `Maydon: ${property.areaTotal} m²`,
    property.kind === 'residential' && property.rooms != null ? `Xonalar: ${property.rooms}` : null,
    property.kind === 'residential' && property.bedrooms != null ? `Yotoqxonalar: ${property.bedrooms}` : null,
    property.kind === 'residential' && property.bathrooms != null ? `Hammomlar: ${property.bathrooms}` : null,
    `Depozit: ${Number(property.deposit).toLocaleString('uz-UZ')} ${property.currency}`,
    `Komissiya: ${Number(property.commission).toLocaleString('uz-UZ')} ${property.currency}`,
    `Minimal muddat: ${property.minDuration} oy`,
  ].filter(Boolean) as string[];
  lines.forEach(line => { doc.text(line, 20, y); y += 6; });

  // Description
  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(23, 60, 53);
  doc.text('Tavsif', 15, y);
  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(50, 50, 50);
  const desc = doc.splitTextToSize(property.description, W - 30);
  doc.text(desc, 15, y);

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text('IjaraBot · Sample fictional listing · Generated ' + new Date().toLocaleString(), 15, 287);

  doc.save(`property-${property.id.slice(0, 8)}.pdf`);
}

// ============ UTIL ============
function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
