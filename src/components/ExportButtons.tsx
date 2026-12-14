'use client';
import { toast } from 'sonner';
import { exportCSV, exportXLSX, exportPropertyPDF } from '@/lib/exporters';

export function ExportPropertyButtons({ property }: { property: any }) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <button onClick={() => { exportPropertyPDF(property); toast.success('PDF exported'); }}
        style={btn}>
        PDF
      </button>
      <button onClick={() => { exportCSV([property], `property-${property.id.slice(0,8)}.csv`); toast.success('CSV exported'); }}
        style={btn}>
        CSV
      </button>
      <button onClick={() => { exportXLSX([property], `property-${property.id.slice(0,8)}.xlsx`, 'Property'); toast.success('XLSX exported'); }}
        style={btn}>
        XLSX
      </button>
    </div>
  );
}

export function ExportPortfolioButtons({ properties }: { properties: any[] }) {
  const flat = properties.map(p => ({
    id: p.id, title: p.title, category: p.category, status: p.status,
    city: p.city, region: p.region, district: p.district ?? '',
    area: p.areaTotal, price: p.rentalPrice, currency: p.currency,
    deposit: p.deposit, commission: p.commission,
    rooms: p.kind === 'residential' ? (p.rooms ?? '') : '',
    latitude: p.latitude, longitude: p.longitude,
  }));
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <button onClick={() => { exportCSV(flat, `portfolio-${Date.now()}.csv`); toast.success('CSV exported'); }} style={btn}>CSV</button>
      <button onClick={async () => { await exportXLSX(flat, `portfolio-${Date.now()}.xlsx`, 'Portfolio'); toast.success('XLSX exported'); }} style={btn}>XLSX</button>
    </div>
  );
}

const btn: React.CSSProperties = {
  padding: '8px 16px', borderRadius: 8, border: '1px solid var(--border)',
  background: 'var(--surface)', color: 'var(--fg)', cursor: 'pointer',
  fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
};
