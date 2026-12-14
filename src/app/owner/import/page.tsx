'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { db } from '@/persistence/db';
import type { Property } from '@/domain/property-schema';
import { useT } from '@/i18n/I18nProvider';

function uid() { return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2); }

export default function ImportPage() {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<any[]>([]);
  const [errors, setErrors] = useState<string[]>([]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true); setErrors([]); setPreview([]);
    try {
      const text = await file.text();
      let rows: any[] = [];
      if (file.name.endsWith('.json')) rows = JSON.parse(text);
      else if (file.name.endsWith('.csv')) rows = parseCSV(text);
      else throw new Error(t('import.onlyFormats'));

      const errs: string[] = [];
      const valid: Property[] = [];
      rows.forEach((row, idx) => {
        try {
          if (!row.title || row.title.length < 3) throw new Error('title too short');
          if (!row.city) throw new Error('city required');
          if (!row.rentalPrice || Number(row.rentalPrice) <= 0) throw new Error('rentalPrice must be positive');
          const lat = Number(row.latitude), lng = Number(row.longitude);
          if (Number.isNaN(lat) || lat < -90 || lat > 90) throw new Error('latitude out of range');
          if (Number.isNaN(lng) || lng < -180 || lng > 180) throw new Error('longitude out of range');

          const isComm = ['office','shop','retail','warehouse','commercial_building','coworking'].includes(row.category);
          const base = {
            id: uid(),
            ownerId: row.ownerId || 'imported-owner',
            title: String(row.title),
            description: String(row.description ?? row.title),
            category: row.category || 'apartment',
            country: 'UZ' as const,
            region: String(row.region ?? ''),
            city: String(row.city),
            latitude: lat, longitude: lng,
            locationPrecision: 'approximate' as const,
            areaTotal: Number(row.area ?? row.areaTotal ?? 50),
            rentalPrice: Number(row.rentalPrice),
            currency: (row.currency || 'UZS') as any,
            rentalPeriod: (row.rentalPeriod || 'monthly') as any,
            deposit: Number(row.deposit ?? 0),
            commission: Number(row.commission ?? 0),
            utilityEstimate: Number(row.utilityEstimate ?? 0),
            maintenance: 0, minDuration: 1,
            availabilityDate: new Date().toISOString(),
            amenities: Array.isArray(row.amenities) ? row.amenities : [],
            images: [],
            status: (row.status || 'available') as any,
            isSample: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          if (isComm) valid.push({ ...base, kind: 'commercial' });
          else valid.push({ ...base, kind: 'residential' });
        } catch (err: any) {
          errs.push(`Row ${idx + 1}: ${err.message}`);
        }
      });
      setPreview(valid);
      setErrors(errs);
    } catch (err: any) { toast.error(err.message); }
    setBusy(false);
  };

  const confirmImport = async () => {
    if (preview.length === 0) return;
    await db.properties.bulkAdd(preview as Property[]);
    toast.success(`${preview.length} ${t('import.imported')}`);
    setPreview([]);
  };

  return (
    <main style={{ padding: '32px 40px', maxWidth: 1000, margin: '0 auto' }}>
      <h1 className="animate-fade-up" style={{ fontFamily: 'var(--font-editorial)', fontSize: 48 }}>{t('import.title')}</h1>
      <p className="animate-fade-up delay-1" style={{ color: 'var(--muted)', marginBottom: 24 }}>{t('import.subtitle')}</p>

      <input type="file" accept=".csv,.json" onChange={handleFile} disabled={busy} />

      {errors.length > 0 && (
        <div style={{ marginTop: 24, padding: 16, background: '#fee', border: '1px solid #c0392b', borderRadius: 12 }}>
          <strong style={{ color: '#c0392b' }}>{errors.length} {t('import.errors')}</strong>
          <ul style={{ margin: '8px 0 0', paddingLeft: 20, fontSize: 13 }}>
            {errors.slice(0, 10).map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}

      {preview.length > 0 && (
        <div style={{ marginTop: 24, padding: 16, background: 'var(--surface)', borderRadius: 12, border: '1px solid var(--border)' }}>
          <strong>{preview.length} {t('import.ready')}</strong>
          <ul style={{ margin: '8px 0 0', paddingLeft: 20, fontSize: 13, maxHeight: 240, overflow: 'auto' }}>
            {preview.slice(0, 20).map((p, i) => <li key={i}>{p.title} — {p.city} — {p.rentalPrice.toLocaleString()} {p.currency}</li>)}
          </ul>
          <button onClick={confirmImport} style={{
            marginTop: 16, padding: '12px 24px', borderRadius: 10,
            background: '#173C35', color: '#F5F0E7', border: 0, fontWeight: 600, cursor: 'pointer',
          }}>
            {preview.length} {t('import.importBtn')}
          </button>
        </div>
      )}
    </main>
  );
}

function parseCSV(text: string): any[] {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) return [];
  const headers = splitCSVLine(lines[0]);
  return lines.slice(1).map(line => {
    const values = splitCSVLine(line);
    const obj: any = {};
    headers.forEach((h, i) => { obj[h.trim()] = values[i]?.trim() ?? ''; });
    return obj;
  });
}

function splitCSVLine(line: string): string[] {
  const out: string[] = []; let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
    else if (c === '"') inQ = !inQ;
    else if (c === ',' && !inQ) { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}
