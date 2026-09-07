import type { Product } from '../lib/model';
import { wheelAssignments, isWheelStyle } from '../lib/model';
import { useGarage } from '../lib/store';
import { productImages } from './ProductPhoto';
import { projectiveTransform, type XY } from '../lib/projective';
import type { VehicleScene } from '../lib/vehiclePlacement';
import fittingData from '../data/fitted-products.json';
export type ProductFitting = {
  scene: VehicleScene;
  source: XY[];
  target: XY[];
  clip?: XY[];
  targetClip?: XY[];
  axle?: 'front' | 'rear';
};
export const productFittings = fittingData as unknown as Record<
  string,
  ProductFitting[]
>;
export const fittingIssue = (id: string) =>
  id === 'frunk-storage--1'
    ? 'This Spigen TO229J is Juniper-only. It does not fit this pre-Juniper frunk.'
    : 'A fitted preview is not available for this exact product yet. Your selection is saved; open its product photo for reference.';
export function ProductFittings({
  items,
  scene,
}: {
  items: Product[];
  scene: VehicleScene;
}) {
  const { state } = useGarage();
  const wheels = wheelAssignments(state);
  return (
    <>
      {items.flatMap((p) =>
        (productFittings[p.id] || [])
          .filter(
            (f) =>
              f.scene === scene &&
              (!f.axle ||
                !isWheelStyle(p) ||
                !wheels.mix ||
                wheels[f.axle] === p.id),
          )
          .map((f, i) => {
            const base = productImages[p.id];
            if (!base) return null;
            const variant =
              base.variants?.[
                state.decisions[p.id]?.previewVariant ||
                  base.defaultVariant ||
                  ''
              ];
            const photo = variant ? { ...base, ...variant } : base;
            const pixels = (points: XY[]) =>
              points.map(
                ([x, y]) =>
                  [(x * photo.width) / 100, (y * photo.height) / 100] as XY,
              );
            const source = pixels(f.source),
              target = f.target.map(([x, y]) => [x * 16.72, y * 9.41] as XY),
              clip = pixels(f.clip || f.source);
            let polygon = clip.map(([x, y]) => `${x}px ${y}px`).join(',');
            // Rim protectors replace only the outer ring, preserving the selected wheel underneath.
            if (p.category === 'RIM PROTECTORS') {
              const xs = clip.map((v) => v[0]),
                ys = clip.map((v) => v[1]);
              const cx = (Math.min(...xs) + Math.max(...xs)) / 2,
                cy = (Math.min(...ys) + Math.max(...ys)) / 2;
              const inner = [...clip]
                .reverse()
                .map(
                  ([x, y]) => [cx + (x - cx) * 0.9, cy + (y - cy) * 0.9] as XY,
                );
              polygon = clip
                .concat([clip[0]], inner, [inner[0]])
                .map(([x, y]) => `${x}px ${y}px`)
                .join(',');
            }
            const clipId = p.id + '-' + scene + '-' + i;
            return (
              <g
                key={clipId}
                clipPath={f.targetClip ? 'url(#' + clipId + ')' : undefined}
              >
                {f.targetClip && (
                  <defs>
                    <clipPath id={clipId}>
                      <polygon
                        points={f.targetClip
                          .map(([x, y]) => [x * 16.72, y * 9.41].join(','))
                          .join(' ')}
                      />
                    </clipPath>
                  </defs>
                )}
                <foreignObject
                  x="0"
                  y="0"
                  width="1672"
                  height="941"
                  data-fitted-product={p.id}
                  data-axle={f.axle}
                >
                  <div
                    style={{
                      position: 'relative',
                      width: 1672,
                      height: 941,
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      alt=""
                      src={photo.src}
                      draggable={false}
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        width: photo.width,
                        height: photo.height,
                        maxWidth: 'none',
                        transformOrigin: '0 0',
                        transform: projectiveTransform(source, target),
                        clipPath: `polygon(${p.category === 'RIM PROTECTORS' ? 'evenodd, ' : ''}${polygon})`,
                      }}
                    />
                  </div>
                </foreignObject>
              </g>
            );
          }),
      )}
    </>
  );
}
