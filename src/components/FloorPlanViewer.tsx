'use client';
import { useState, useRef, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, RotateCw } from 'lucide-react';

export function FloorPlanViewer({ src, alt = 'Floor plan' }: { src: string; alt?: string }) {
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);

  useEffect(() => {
    if (!open) { setScale(1); setRotation(0); setPos({ x: 0, y: 0 }); }
  }, [open]);

  const onWheel = (e: React.WheelEvent) => {
    setScale(s => Math.min(5, Math.max(0.5, s - e.deltaY * 0.001)));
  };

  const onMouseDown = (e: React.MouseEvent) => {
    dragRef.current = { x: pos.x, y: pos.y, startX: e.clientX, startY: e.clientY };
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragRef.current) return;
    setPos({
      x: dragRef.current.x + (e.clientX - dragRef.current.startX),
      y: dragRef.current.y + (e.clientY - dragRef.current.startY),
    });
  };
  const onMouseUp = () => { dragRef.current = null; };

  return (
    <>
      <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border)', background: 'var(--bg)' }}>
        <img src={src} alt={alt} style={{ width: '100%', display: 'block', maxHeight: 300, objectFit: 'cover' }} />
        <button onClick={() => setOpen(true)} style={{
          position: 'absolute', bottom: 12, right: 12, padding: '8px 14px',
          borderRadius: 999, background: '#173C35', color: '#F5F0E7',
          border: 0, fontWeight: 600, cursor: 'pointer', fontSize: 13,
        }}>
          View full screen
        </button>
      </div>

      {open && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(18,28,25,0.95)',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: 16, color: '#F5F0E7' }}>
            <h3 style={{ margin: 0, fontFamily: 'var(--font-editorial)', fontSize: 20 }}>{alt}</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <ToolButton onClick={() => setScale(s => Math.min(5, s + 0.2))}><ZoomIn size={18} /></ToolButton>
              <ToolButton onClick={() => setScale(s => Math.max(0.5, s - 0.2))}><ZoomOut size={18} /></ToolButton>
              <ToolButton onClick={() => setRotation(r => (r + 90) % 360)}><RotateCw size={18} /></ToolButton>
              <ToolButton onClick={() => setOpen(false)}><X size={18} /></ToolButton>
            </div>
          </div>
          <div
            onWheel={onWheel}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onMouseLeave={onMouseUp}
            style={{
              flex: 1, overflow: 'hidden', cursor: dragRef.current ? 'grabbing' : 'grab',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <img src={src} alt={alt} draggable={false}
              style={{
                maxWidth: '90%', maxHeight: '90%',
                transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale}) rotate(${rotation}deg)`,
                transition: 'transform 0.1s',
                userSelect: 'none',
              }} />
          </div>
          <p style={{ color: '#D6E0D7', textAlign: 'center', fontSize: 12, padding: 12 }}>
            Scroll to zoom · Drag to pan · Rotate button to rotate
          </p>
        </div>
      )}
    </>
  );
}

function ToolButton({ onClick, children }: any) {
  return (
    <button onClick={onClick} style={{
      padding: 8, borderRadius: 8, background: 'rgba(245,240,231,0.1)',
      border: '1px solid rgba(245,240,231,0.2)', color: '#F5F0E7', cursor: 'pointer',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>{children}</button>
  );
}
