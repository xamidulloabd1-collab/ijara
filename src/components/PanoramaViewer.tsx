'use client';
import { useState, useRef, useEffect } from 'react';
import { X, Compass } from 'lucide-react';

export function PanoramaViewer({ src, title = 'Virtual tour' }: { src: string; title?: string }) {
  const [open, setOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  const dragRef = useRef<{ startX: number; startOffset: number } | null>(null);

  const onMouseDown = (e: React.MouseEvent) => {
    dragRef.current = { startX: e.clientX, startOffset: offset };
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragRef.current) return;
    setOffset(dragRef.current.startOffset + (e.clientX - dragRef.current.startX));
  };
  const onMouseUp = () => { dragRef.current = null; };

  return (
    <>
      <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border)' }}>
        <img src={src} alt={title} style={{ width: '100%', display: 'block', maxHeight: 300, objectFit: 'cover' }} />
        <button onClick={() => setOpen(true)} style={{
          position: 'absolute', bottom: 12, right: 12, padding: '8px 14px',
          borderRadius: 999, background: '#173C35', color: '#F5F0E7',
          border: 0, fontWeight: 600, cursor: 'pointer', fontSize: 13,
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <Compass size={14} /> 360° Tour
        </button>
      </div>

      {open && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100, background: '#000',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: 16, color: '#F5F0E7' }}>
            <h3 style={{ margin: 0, fontFamily: 'var(--font-editorial)', fontSize: 20 }}>{title}</h3>
            <button onClick={() => setOpen(false)} style={{
              padding: 8, borderRadius: 8, background: 'rgba(245,240,231,0.1)',
              border: '1px solid rgba(245,240,231,0.2)', color: '#F5F0E7', cursor: 'pointer',
            }}><X size={18} /></button>
          </div>
          <div
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onMouseLeave={onMouseUp}
            style={{
              flex: 1, overflow: 'hidden', cursor: dragRef.current ? 'grabbing' : 'grab',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <img src={src} alt={title} draggable={false}
              style={{
                width: '200%', maxWidth: 'none',
                transform: `translateX(${-offset}px)`,
                userSelect: 'none', transition: 'transform 0.05s',
              }} />
          </div>
          <p style={{ color: '#D6E0D7', textAlign: 'center', fontSize: 12, padding: 12 }}>
            Drag horizontally to look around
          </p>
        </div>
      )}
    </>
  );
}
