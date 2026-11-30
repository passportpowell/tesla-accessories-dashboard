import { useState, useRef, useEffect } from 'react';
import { Download, Save, Upload, Trash2, RotateCcw } from 'lucide-react';
import { useGarage } from '../lib/store';
import { defaultDesign, type StudioDesign } from '../lib/model';
import { Field, CopyButton } from '../components/UI';
export const searchPhrase =
  'Tesla Model Y 2020-2024 custom logo puddle light plug and play replacement';
const fonts = {
  'Elegant serif': 'Georgia, serif',
  'Modern sans': 'Arial, sans-serif',
  Monospace: 'Consolas, monospace',
};

function starterEmblemPng(kind: 'crest' | 'silhouette' | 'compass'): string {
  const c = document.createElement('canvas');
  c.width = 240;
  c.height = 240;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  ctx.clearRect(0, 0, 240, 240);
  ctx.strokeStyle = '#f5dfb8';
  ctx.fillStyle = '#f5dfb8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(120, 120, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(120, 120, 86, 0, Math.PI * 2);
  ctx.stroke();
  if (kind === 'crest') {
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(82, 76);
    ctx.lineTo(120, 166);
    ctx.lineTo(158, 76);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(96, 76);
    ctx.lineTo(120, 134);
    ctx.lineTo(144, 76);
    ctx.stroke();
  } else if (kind === 'silhouette') {
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(52, 134);
    ctx.bezierCurveTo(72, 92, 114, 86, 152, 98);
    ctx.bezierCurveTo(176, 106, 190, 118, 192, 134);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(82, 138, 13, 0, Math.PI * 2);
    ctx.arc(162, 138, 13, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? 58 : 18;
      const px = 120 + Math.cos(a) * r;
      const py = 120 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  return c.toDataURL('image/png');
}
export async function localArtwork(file: File): Promise<string> {
  if (file.size > 3000000) throw new Error('Use an image smaller than 3 MB.');
  let source = '';
  if (
    file.type === 'image/svg+xml' ||
    file.name.toLowerCase().endsWith('.svg')
  ) {
    const xml = new DOMParser().parseFromString(
      await file.text(),
      'image/svg+xml',
    );
    if (
      xml.querySelector('parsererror') ||
      xml.documentElement.localName !== 'svg'
    )
      throw new Error('Invalid SVG');
    const allowed = new Set([
      'svg',
      'g',
      'path',
      'rect',
      'circle',
      'ellipse',
      'line',
      'polyline',
      'polygon',
      'text',
      'tspan',
      'defs',
      'linearGradient',
      'radialGradient',
      'stop',
      'clipPath',
    ]);
    for (const el of Array.from(xml.querySelectorAll('*'))) {
      if (!allowed.has(el.localName)) {
        el.remove();
        continue;
      }
      for (const a of Array.from(el.attributes)) {
        if (
          /^on/i.test(a.name) ||
          /href|style/i.test(a.name) ||
          /url\((?!#[\w-]+\))/i.test(a.value)
        )
          el.removeAttribute(a.name);
      }
    }
    source = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(xml)], {
        type: 'image/svg+xml',
      }),
    );
  } else if (['image/png', 'image/jpeg'].includes(file.type)) {
    source = URL.createObjectURL(file);
  } else throw new Error('Choose a PNG, JPG or SVG image.');
  try {
    const img = new Image();
    img.src = source;
    await img.decode();
    const c = document.createElement('canvas');
    const scale = Math.min(1, 600 / Math.max(img.width, img.height));
    c.width = Math.max(1, Math.round(img.width * scale));
    c.height = Math.max(1, Math.round(img.height * scale));
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(source);
  }
}
export function renderProjection(
  canvas: HTMLCanvasElement,
  d: StudioDesign,
  img: HTMLImageElement | null,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width,
    h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const ground = ctx.createLinearGradient(0, 100, 0, h);
  ground.addColorStop(0, '#141c22');
  ground.addColorStop(1, d.wet ? '#192b33' : '#2b3032');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 550; i++) {
    const x = (Math.sin(i * 71.3) * 0.5 + 0.5) * w;
    const y = 220 + (Math.sin(i * 39.9) * 0.5 + 0.5) * (h - 220);
    ctx.fillStyle = i % 3 ? '#ffffff07' : '#00000024';
    ctx.fillRect(x, y, d.wet ? 30 : 2, d.wet ? 1 : 2);
  }
  ctx.save();
  if (d.side === 'Right') {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.fillStyle = '#263137';
  ctx.strokeStyle = '#819095';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(30, 116);
  ctx.lineTo(643, 73);
  ctx.lineTo(687, 238);
  ctx.lineTo(73, 268);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0c1419';
  ctx.beginPath();
  ctx.moveTo(131, 117);
  ctx.lineTo(574, 96);
  ctx.lineTo(615, 195);
  ctx.lineTo(105, 219);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#626d70';
  ctx.beginPath();
  ctx.moveTo(657, 107);
  ctx.lineTo(896, 248);
  ctx.lineTo(857, 377);
  ctx.lineTo(663, 251);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#122027';
  ctx.beginPath();
  ctx.moveTo(671, 120);
  ctx.lineTo(878, 251);
  ctx.lineTo(861, 299);
  ctx.lineTo(671, 193);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d4d8d1';
  ctx.fillRect(713, 250, 28, 4);
  ctx.fillStyle = '#fff1d1';
  ctx.beginPath();
  ctx.ellipse(831, 343, 12, 4, 0.55, 0, Math.PI * 2);
  ctx.fill();
  const cone = ctx.createLinearGradient(810, 340, 570, 590);
  cone.addColorStop(0, '#f4e6c71a');
  cone.addColorStop(1, '#f4e6c700');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(830, 350);
  ctx.lineTo(825, 575);
  ctx.lineTo(359, 545);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  const projection = document.createElement('canvas');
  projection.width = 800;
  projection.height = 400;
  const pc = projection.getContext('2d')!;
  pc.save();
  pc.translate(400 + d.x, 200 + d.y);
  pc.rotate((d.rotation * Math.PI) / 180);
  pc.scale(d.scale, d.scale);
  pc.globalAlpha = Math.min(1, d.brightness);
  if (img) {
    const factor = Math.min(360 / img.width, 190 / img.height);
    pc.filter = `brightness(${d.brightness}) ${d.colour === 'Full-colour simulation' ? '' : d.colour === 'White' ? 'grayscale(1) brightness(1.6)' : 'sepia(.8)'}`;
    pc.drawImage(
      img,
      (-img.width * factor) / 2,
      (-img.height * factor) / 2 - 30,
      img.width * factor,
      img.height * factor,
    );
    pc.filter = 'none';
  }
  pc.font = `${img ? 38 : 64}px ${fonts[d.font]}`;
  pc.textAlign = 'center';
  pc.textBaseline = 'middle';
  pc.fillStyle =
    d.colour === 'White'
      ? '#f9f8ef'
      : d.colour === 'Two-colour'
        ? '#f3c281'
        : '#9fd8f5';
  pc.fillText(d.text, 0, img ? 95 : 0, 620);
  if (d.colour === 'Two-colour') {
    pc.fillStyle = '#f4f7f4';
    pc.fillRect(-80, img ? 124 : 48, 160, 2);
  }
  pc.restore();
  ctx.save();
  ctx.translate(d.side === 'Left' ? 585 : 415, 492);
  ctx.scale(
    d.shape === 'Wide' ? 1.15 : d.shape === 'Circle' ? 0.65 : 1,
    d.shape === 'Circle' ? 0.75 : 0.48,
  );
  ctx.beginPath();
  ctx.ellipse(0, 0, 300, 180, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.globalCompositeOperation = 'screen';
  ctx.filter = `blur(${d.blur}px) brightness(${d.brightness})`;
  ctx.drawImage(projection, -400, -200);
  ctx.restore();
  if (d.wet) {
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.translate(0, 1010);
    ctx.scale(1, -0.85);
    ctx.filter = 'blur(5px)';
    ctx.drawImage(projection, d.side === 'Left' ? 185 : 15, 425, 800, 140);
    ctx.restore();
  }
  ctx.fillStyle = '#b7c1c6';
  ctx.font = '14px Arial';
  ctx.fillText(
    `LOCAL PROJECTION STUDY   /   ${d.side.toUpperCase()} DOOR   /   ${d.wet ? 'WET' : 'DRY'} PAVEMENT`,
    32,
    h - 26,
  );
}
export function Studio() {
  const { state, update, notice } = useGarage();
  const [d, setD] = useState<StudioDesign>(defaultDesign);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const set = <K extends keyof StudioDesign>(key: K, value: StudioDesign[K]) =>
    setD((v) => ({ ...v, [key]: value }));
  useEffect(() => {
    let alive = true;
    if (!d.image) {
      setImg(null);
      return;
    }
    const image = new Image();
    image.src = d.image;
    image
      .decode()
      .then(() => {
        if (alive) setImg(image);
      })
      .catch(() => notice('Artwork could not be read'));
    return () => {
      alive = false;
    };
  }, [d.image, notice]);
  useEffect(() => {
    if (canvas.current) renderProjection(canvas.current, d, img);
  }, [d, img]);
  return (
    <>
      <div className="studio-layout">
        <section>
          <div className="studio-preview">
            <div className="showroom-heading">
              <span className="eyebrow">PUDDLE-LIGHT STUDIO</span>
              <span className="badge">100% LOCAL</span>
            </div>
            <canvas
              ref={canvas}
              width="1000"
              height="660"
              aria-label="Custom puddle light projection preview beneath an open crossover door"
            />
            <div className="view-switch">
              <button
                className={!d.wet ? 'active' : ''}
                onClick={() => set('wet', false)}
              >
                Dry pavement
              </button>
              <button
                className={d.wet ? 'active' : ''}
                onClick={() => set('wet', true)}
              >
                Wet pavement
              </button>
              <button
                className={d.side === 'Left' ? 'active' : ''}
                onClick={() => set('side', 'Left')}
              >
                Left door
              </button>
              <button
                className={d.side === 'Right' ? 'active' : ''}
                onClick={() => set('side', 'Right')}
              >
                Right door
              </button>
            </div>
          </div>
          <div className="toolbar">
            <button
              className="primary"
              onClick={() => {
                const a = document.createElement('a');
                a.download = 'vesper-puddle-preview.png';
                a.href = canvas.current!.toDataURL('image/png');
                a.click();
                notice('PNG preview exported');
              }}
            >
              <Download size={16} /> Export PNG preview
            </button>
            <button
              onClick={() => {
                if (state.designs.length >= 20) {
                  notice('Maximum 20 designs. Delete a saved design first.');
                  return;
                }
                update((s) => ({ ...s, designs: [...s.designs, { ...d }] }));
                notice('Design saved on this device');
              }}
            >
              <Save size={16} /> Save design
            </button>
            <button
              type="button"
              onClick={() => {
                setD({ ...defaultDesign });
                notice('Studio reset to default');
              }}
            >
              <RotateCcw size={16} /> Reset studio
            </button>
          </div>
          <div className="lens-etching-preview" aria-label="Optical lens mask preview">
            <div className="lens-etching-circle">
              {d.image ? (
                <img
                  src={d.image}
                  alt="Optical wafer emblem"
                  style={{ width: '74%', height: '74%', objectFit: 'contain' }}
                />
              ) : (
                <span>{(d.text || 'VESPER').slice(0, 8)}</span>
              )}
            </div>
            <div>
              <strong>Circular lens mask preview</strong>
              <p className="muted" style={{ margin: '4px 0 0', fontSize: 13 }}>
                High-contrast mono silhouettes and crisp vectors etch cleanest
                onto aftermarket projection slides.
              </p>
            </div>
          </div>
          <p className="muted">
            A visual simulation, not proof of manufacturability. Actual optics,
            artwork detail, brightness, colours and fitment must be confirmed
            with your supplier. Images stay in this browser.
          </p>
          <div className="saved-designs">
            {state.designs.map((design, i) => (
              <div key={i}>
                <button onClick={() => setD({ ...design })}>
                  {design.name}
                </button>
                <button
                  aria-label={`Delete design ${design.name}`}
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      designs: s.designs.filter((_, j) => j !== i),
                    }))
                  }
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </section>
        <section className="panel studio-controls">
          <p className="eyebrow">MAKE AN ENTRANCE</p>
          <h2>Your signature light.</h2>
          <Field label="Design name">
            <input
              maxLength={100}
              value={d.name}
              onChange={(e) => set('name', e.target.value)}
            />
          </Field>
          <input
            type="file"
            accept=".png,.jpg,.jpeg,.svg"
            ref={file}
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                set('image', await localArtwork(f));
                notice('Artwork loaded locally');
              } catch (err) {
                notice(
                  err instanceof Error ? err.message : 'Could not load image',
                );
              }
              e.target.value = '';
            }}
          />
          <button onClick={() => file.current?.click()}>
            <Upload size={16} /> Upload PNG, JPG or SVG
          </button>
          <div className="starter-emblems" aria-label="Built-in vector starter emblems">
            {(
              [
                ['crest', 'Vesper Crest'],
                ['silhouette', 'Crossover Profile'],
                ['compass', 'Compass Rose'],
              ] as const
            ).map(([kind, label]) => (
              <button
                key={kind}
                type="button"
                onClick={() => {
                  const png = starterEmblemPng(kind);
                  if (png) {
                    setD((v) => ({ ...v, image: png, text: '' }));
                    notice(`${label} emblem loaded`);
                  }
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {d.image && (
            <button onClick={() => set('image', '')}>Remove artwork</button>
          )}
          <Field label="Custom text">
            <input
              maxLength={100}
              value={d.text}
              onChange={(e) => set('text', e.target.value)}
            />
          </Field>
          {(['font', 'shape', 'colour'] as const).map((key) => (
            <Field
              key={key}
              label={
                key === 'font'
                  ? 'Font style'
                  : key === 'shape'
                    ? 'Projection shape'
                    : 'Output simulation'
              }
            >
              <select
                value={d[key]}
                onChange={(e) => set(key, e.target.value as never)}
              >
                {(key === 'font'
                  ? Object.keys(fonts)
                  : key === 'shape'
                    ? ['Oval', 'Circle', 'Wide']
                    : ['White', 'Two-colour', 'Full-colour simulation']
                ).map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </Field>
          ))}
          {(
            [
              ['x', 'Horizontal position', -180, 180, 1],
              ['y', 'Vertical position', -90, 90, 1],
              ['scale', 'Artwork scale', 0.2, 2.5, 0.05],
              ['rotation', 'Rotation', -180, 180, 1],
              ['brightness', 'Brightness', 0.3, 2, 0.05],
              ['blur', 'Projection blur', 0, 8, 0.1],
            ] as const
          ).map(([key, label, min, max, step]) => (
            <Field key={key} label={`${label} · ${d[key]}`}>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={d[key]}
                onChange={(e) => set(key, Number(e.target.value))}
              />
            </Field>
          ))}
        </section>
      </div>
      <div className="studio-benchmark">
        <div>
          <p className="eyebrow">SUPPLIED PREMIUM BENCHMARK</p>
          <h2>
            $199.99 <span>two doors</span> / $299.99 <span>four doors</span>
          </h2>
          <p className="muted">
            Optional graphic-design service: $65 · Previously verified in the
            supplied research · Last checked: 2026-09-06.
          </p>
          <a
            href="https://custompuddlelights.com/products/custom-led-courtesy-door-projector-puddle-lights-for-tesla-model-y-2020-2024"
            target="_blank"
            rel="noopener noreferrer"
          >
            CustomPuddleLights exact-fit benchmark
          </a>
        </div>
        <div>
          <h3>Find a marketplace alternative</h3>
          <p>{searchPhrase}</p>
          <CopyButton text={searchPhrase} label="Copy search phrase" />
        </div>
      </div>
    </>
  );
}
