import { ProductFittings, productFittings } from './ProductFittings';
import type { Product } from '../lib/model';
import { productImages } from './ProductPhoto';
import { projectiveTransform, type XY } from '../lib/projective';
import type { VehicleScene } from '../lib/vehiclePlacement';
const patchIds = new Set([
  'physical-controls-s3xy-ecosystem--1',
  'physical-controls-s3xy-ecosystem--2',
  'driver-display-instrument-cluster--1',
  'physical-controls-s3xy-ecosystem--6',
  'physical-controls-s3xy-ecosystem--7',
  'infotainment-carplay-data--9',
]);
export function isLightProduct(p: Product) {
  return (
    /^(FRUNK LIGHTING|TRUNK LIGHTING|DOOR WARNING LIGHTS|PERSONALISED PUDDLE LIGHTS)$/.test(
      p.category,
    ) ||
    p.id === 'door-sill-protection-lighting--3' ||
    p.id === 'physical-controls-s3xy-ecosystem--5'
  );
}
export function hasAnimatedPreview(p: Product) {
  return (
    p.category === 'MAIN SCREEN SWIVEL' ||
    p.category === 'BLIND-SPOT MONITORING' ||
    isLightProduct(p) ||
    p.id === 'infotainment-carplay-data--9'
  );
}
export function hasOperatingPreview(p: Product) {
  return patchIds.has(p.id) || hasAnimatedPreview(p);
}
export function hasFittedPreview(p: Product, scene: VehicleScene) {
  return (
    productFittings[p.id]?.some((f) => f.scene === scene) ||
    (hasOperatingPreview(p) &&
      (scene === 'interior' ||
        (isLightProduct(p) && ['trunk', 'frunk', 'doors'].includes(scene)) ||
        (p.category === 'BLIND-SPOT MONITORING' && scene === 'interior-door')))
  );
}
export function FittedAccessories({
  items,
  scene,
  paused = false,
}: {
  items: Product[];
  scene: VehicleScene;
  paused?: boolean;
}) {
  const ids = new Set(items.map((p) => p.id));
  const swivel = items.some((p) => p.category === 'MAIN SCREEN SWIVEL');
  const bsm = items.filter((p) => p.category === 'BLIND-SPOT MONITORING');
  const light = items.filter(isLightProduct);
  function patch(id: string, source: XY[], target: XY[], clip?: XY[]) {
    const photo = productImages[id];
    if (!ids.has(id) || !photo) return null;
    return (
      <foreignObject
        key={id}
        x="0"
        y="0"
        width="1672"
        height="941"
        data-fitted-product={id}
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
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: photo.width,
              height: photo.height,
              maxWidth: 'none',
              transformOrigin: '0 0',
              transform: projectiveTransform(source, target),
              clipPath: `polygon(${(clip || source).map(([x, y]) => `${x}px ${y}px`).join(',')})`,
            }}
          />
        </div>
      </foreignObject>
    );
  }
  const glow = (id: string, path: string, color: string) => (
    <path
      key={id}
      data-operating-product={id}
      className="accessory-light-loop"
      d={path}
      fill="none"
      stroke={color}
      strokeWidth="5"
      strokeLinecap="round"
      style={{ filter: `drop-shadow(0 0 9px ${color})` }}
    />
  );
  return (
    <svg
      className={`fitted-accessories ${paused ? 'motion-paused' : ''}`}
      viewBox="0 0 1672 941"
      aria-label="Selected accessory fitting and motion preview"
    >
      <ProductFittings items={items} scene={scene} />
      {scene === 'interior' && (
        <>
          {swivel && (
            <>
              <defs>
                <linearGradient id="screen-background-blend">
                  <stop offset="0" stopColor="white" stopOpacity="0" />
                  <stop offset=".05" stopColor="white" />
                  <stop offset=".95" stopColor="white" />
                  <stop offset="1" stopColor="white" stopOpacity="0" />
                </linearGradient>
                <mask id="screen-background-mask">
                  <rect
                    x="645"
                    y="272"
                    width="370"
                    height="209"
                    fill="url(#screen-background-blend)"
                  />
                </mask>
              </defs>
              <g mask="url(#screen-background-mask)">
                <svg
                  x="645"
                  y="272"
                  width="370"
                  height="209"
                  viewBox="627 272 33 209"
                  preserveAspectRatio="none"
                >
                  <image
                    href="/vehicle/interior-base.webp"
                    width="1672"
                    height="941"
                  />
                </svg>
              </g>
            </>
          )}
          <g
            className={swivel ? 'swivel-loop' : ''}
            data-animation={swivel ? 'swivel' : undefined}
          >
            {swivel && (
              <svg
                x="667"
                y="274"
                width="327"
                height="205"
                viewBox="667 274 327 205"
              >
                <image
                  href="/vehicle/interior-base.webp"
                  width="1672"
                  height="941"
                />
              </svg>
            )}
            {patch(
              'physical-controls-s3xy-ecosystem--6',
              [
                [425, 337],
                [1490, 696],
                [1436, 788],
                [420, 414],
              ],
              [
                [669, 478],
                [993, 478],
                [993, 516],
                [669, 516],
              ],
            )}
            {patch(
              'physical-controls-s3xy-ecosystem--7',
              [
                [80, 439],
                [660, 509],
                [650, 571],
                [73, 485],
              ],
              [
                [665, 477],
                [997, 477],
                [997, 522],
                [665, 522],
              ],
              [
                [80, 439],
                [660, 509],
                [650, 571],
                [370, 546],
                [344, 554],
                [312, 547],
                [285, 528],
                [73, 485],
              ],
            )}
          </g>
          {patch(
            'physical-controls-s3xy-ecosystem--1',
            [
              [273, 350],
              [963, 584],
              [858, 789],
              [141, 559],
            ],
            [
              [744, 636],
              [910, 636],
              [927, 713],
              [724, 713],
            ],
          )}
          {patch(
            'physical-controls-s3xy-ecosystem--2',
            [
              [935, 1080],
              [1255, 940],
              [1390, 1085],
              [1070, 1225],
            ],
            [
              [766, 590],
              [908, 590],
              [908, 636],
              [766, 636],
            ],
          )}
          {patch(
            'driver-display-instrument-cluster--1',
            [
              [70, 515],
              [940, 515],
              [940, 759],
              [70, 759],
            ],
            [
              [1140, 321],
              [1320, 321],
              [1320, 372],
              [1140, 372],
            ],
          )}
          {patch(
            'infotainment-carplay-data--9',
            [
              [357, 603],
              [862, 587],
              [863, 1480],
              [272, 1471],
            ],
            [
              [877, 60],
              [940, 60],
              [941, 157],
              [876, 157],
            ],
            [
              [357, 603],
              [822, 584],
              [855, 619],
              [873, 1250],
              [864, 1448],
              [825, 1481],
              [334, 1475],
              [288, 1442],
              [263, 1355],
            ],
          )}
          {ids.has('infotainment-carplay-data--9') && (
            <circle
              className="recording-loop"
              cx="892"
              cy="111"
              r="2.8"
              fill="#ff394c"
            />
          )}
          {patch(
            'blind-spot-monitoring--1',
            [
              [110, 296],
              [533, 275],
              [580, 474],
              [100, 574],
            ],
            [
              [1140, 321],
              [1320, 321],
              [1320, 382],
              [1140, 382],
            ],
          )}
          {bsm
            .filter((p) => ![2, 6].includes(Number(p.id.split('--')[1])))
            .map((p, i) => (
              <g
                key={p.id}
                data-operating-product={p.id}
                className="bsm-loop"
                style={{ animationDelay: `${i * 0.3}s` }}
              >
                <path
                  d={
                    p.id === 'blind-spot-monitoring--1'
                      ? 'M1155 338l8 14h-16z'
                      : 'M80 288l11 20H69z'
                  }
                  fill="#ffbb42"
                />
                <path
                  d={
                    p.id === 'blind-spot-monitoring--1'
                      ? 'M1303 338l8 14h-16z'
                      : 'M1570 288l11 20h-22z'
                  }
                  fill="#ff6b36"
                />
              </g>
            ))}
          {bsm
            .filter((p) => [2, 6].includes(Number(p.id.split('--')[1])))
            .map((p) =>
              glow(
                p.id + '-strip',
                'M280 343H665 M997 343H1040 M1397 343H1425',
                '#ff9b36',
              ),
            )}
          {light.map((p) =>
            glow(p.id, 'M280 345H665 M997 345H1040 M1397 345H1425', '#7cddff'),
          )}
        </>
      )}
      {scene === 'trunk' &&
        light.map((p) =>
          glow(
            p.id,
            'M394 765Q358 743 359 680L357 430Q366 306 410 197Q440 106 516 90Q834 60 1150 90Q1235 106 1260 197Q1305 306 1318 430L1316 680Q1321 741 1281 763',
            '#ffe0a5',
          ),
        )}
      {scene === 'frunk' &&
        light.map((p) =>
          glow(
            p.id,
            'M618 446Q551 457 548 503Q542 565 582 606Q610 630 672 633H1000Q1067 630 1095 605Q1129 565 1123 503Q1120 457 1050 446Q832 424 618 446',
            '#ffe3b1',
          ),
        )}
      {scene === 'doors' &&
        light.map((p) =>
          glow(
            p.id,
            p.category === 'PERSONALISED PUDDLE LIGHTS'
              ? 'M1155 828Q1210 860 1280 830'
              : 'M1245 527L1242 547',
            '#ff634e',
          ),
        )}
      {scene === 'interior-door' &&
        bsm.map((p) => (
          <circle
            key={p.id}
            data-operating-product={p.id}
            className="bsm-loop"
            cx="725"
            cy="238"
            r="9"
            fill="#ffbd43"
          />
        ))}
    </svg>
  );
}
