import { useState, useId } from 'react';
import { useGarage } from '../lib/store';
import { ImageOff, ExternalLink, ZoomIn, ZoomOut } from 'lucide-react';
import { Modal } from './UI';
import imageData from '../data/product-images.json';
import auditData from '../data/product-image-audit.json';
export const productImageAudit = auditData as Record<
  string,
  { status: string; note: string }
>;
export type ProductImageRecord = {
  variants?: Record<
    string,
    {
      src: string;
      width: number;
      height: number;
      sourceUrl: string;
      imageUrl: string;
      label: string;
    }
  >;
  defaultVariant?: string;
  sceneCrops?: Record<string, [number, number, number, number]>;
  auditVersion?: number;
  productIdentity?: string;
  installationImage?: {
    src: string;
    sourceUrl: string;
    imageUrl: string;
    width: number;
    height: number;
    view: string;
  };
  src: string;
  sourceUrl: string;
  imageUrl: string;
  sourceTitle: string;
  match: 'exact-product' | 'product-family';
  referenceOnly?: boolean;
  note: string;
  checkedAt: string;
  width: number;
  height: number;
};
export const productImages = Object.fromEntries(
  Object.entries(imageData).filter(
    ([, p]) => p.match === 'exact-product' && p.auditVersion === 4,
  ),
) as Record<string, ProductImageRecord>;
export function ProductPhoto({
  product,
  variant = 'card',
  onOpen,
  installation = false,
  scene,
}: {
  product: { id: string; name: string };
  variant?: 'card' | 'detail' | 'compare' | 'thumb';
  onOpen?: () => void;
  installation?: boolean;
  scene?: string;
}) {
  const { state } = useGarage();
  const clipId = useId();
  const base = productImages[product.id];
  const selectedVariant =
    base?.variants?.[
      state.decisions[product.id]?.previewVariant || base.defaultVariant || ''
    ];
  const record = selectedVariant
    ? {
        ...base,
        ...selectedVariant,
        productIdentity: `${base.productIdentity?.split('—')[0]}— ${selectedVariant.label}`,
        installationImage: undefined,
      }
    : base;
  const crop = scene && installation ? record?.sceneCrops?.[scene] : undefined;
  const photo =
    record && installation && record.installationImage
      ? { ...record, ...record.installationImage }
      : record;
  const [failedSrc, setFailedSrc] = useState('');
  const [enlarged, setEnlarged] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const available = photo && photo.src !== failedSrc;
  const visual =
    available && crop ? (
      <svg
        className="supplier-photo-crop"
        viewBox={crop.join(' ')}
        aria-label={`${product.name} supplier installation detail`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={crop[0]} y={crop[1]} width={crop[2]} height={crop[3]} />
          </clipPath>
        </defs>
        <image
          href={photo.src}
          width={photo.width}
          height={photo.height}
          clipPath={`url(#${clipId})`}
        />
      </svg>
    ) : available ? (
      <img
        src={photo.src}
        alt={`${product.name} — ${photo.match === 'product-family' ? 'product-family reference' : 'supplier product photograph'}`}
        loading={variant === 'detail' || variant === 'thumb' ? 'eager' : 'lazy'}
        decoding="async"
        width={photo.width}
        height={photo.height}
        onError={() => setFailedSrc(photo.src)}
      />
    ) : (
      <span className="photo-placeholder">
        <ImageOff size={variant === 'thumb' ? 18 : 30} />
        {variant !== 'thumb' && (
          <span>
            Exact photo unavailable
            <small>
              {productImageAudit[product.id]?.note ||
                'Exact product and variant still need verification'}
            </small>
          </span>
        )}
      </span>
    );
  return (
    <figure
      className={`product-photo photo-${variant} ${available ? 'has-photo' : 'no-photo'}`}
    >
      {available ? (
        <button
          className="photo-open"
          onClick={() => {
            setZoomed(false);
            setEnlarged(true);
          }}
          aria-label={`Enlarge photo of ${product.name}`}
        >
          {visual}
          <span className="photo-enlarge">
            <ZoomIn size={16} /> Enlarge
          </span>
        </button>
      ) : (
        <div className="photo-visual">{visual}</div>
      )}
      {enlarged && available && (
        <Modal title={product.name} wide onClose={() => setEnlarged(false)}>
          <div className="lightbox-tools">
            <button onClick={() => setZoomed(!zoomed)}>
              {zoomed ? <ZoomOut size={17} /> : <ZoomIn size={17} />}{' '}
              {zoomed ? 'Fit image' : 'Zoom in'}
            </button>
            <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer">
              Image source <ExternalLink size={14} />
            </a>
            {onOpen && (
              <button
                onClick={() => {
                  setEnlarged(false);
                  onOpen();
                }}
              >
                Product details
              </button>
            )}
          </div>
          <div className={`product-lightbox ${zoomed ? 'is-zoomed' : ''}`}>
            <img src={photo.src} alt={product.name} />
          </div>
          <p className="muted">
            {photo.match === 'product-family'
              ? 'Product-family reference. '
              : ''}
            {photo.productIdentity && (
              <strong>{photo.productIdentity}. </strong>
            )}
            {photo.note}
          </p>
        </Modal>
      )}
      {available && variant !== 'thumb' && (
        <figcaption>
          <span>
            {photo.referenceOnly
              ? 'Research reference · variant unresolved'
              : photo.match === 'product-family'
                ? 'Supplier example · check exact model'
                : 'Supplier product photo'}
          </span>
          {variant === 'detail' && (
            <>
              <a
                href={photo.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Image source <ExternalLink size={12} />
              </a>
              <p>
                {photo.note ||
                  'Image identification does not confirm vehicle compatibility.'}
              </p>
              <small>
                Image sourced {photo.checkedAt}. Saved locally for offline
                viewing.
              </small>
            </>
          )}
        </figcaption>
      )}
    </figure>
  );
}
