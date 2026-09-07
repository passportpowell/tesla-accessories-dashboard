import fs from 'node:fs';
const file = 'src/data/accessories.json';
const products = JSON.parse(fs.readFileSync(file, 'utf8'));
const find = (name) => products.find((p) => p.name === name)?.id;
for (const p of products) {
  if (p.category === 'MUD FLAPS') p.carArea = 'Wheels';
  if (
    p.category === 'MIRROR CAPS' ||
    p.name === 'BSM replacement mirrors' ||
    p.name === 'VION phone door mount' ||
    p.category === 'GARAGE'
  )
    p.carArea = 'Doors';
  if (/WINDSHIELD/.test(p.category))
    p.carArea = /side-window|Rear passenger/.test(p.name) ? 'Doors' : 'Front';
  if (/REAR-PASSENGER|CABIN POWER/.test(p.category)) p.carArea = 'Cabin';
  if (/VACUUMS|CLEANING|5-IN-1|EMERGENCY/.test(p.category)) p.carArea = 'Boot';
  if (p.name === 'Temai cabin-camera privacy cover') p.carArea = 'Cabin';
  if (p.name === 'EVBase side-camera covers') p.carArea = 'Doors';
  if (p.name === 'T-Launch A-pillar carbon-fibre trims') p.carArea = 'Doors';
  if (p.name === 'T-Launch charge-port carbon-fibre trim')
    p.carArea = 'Charging';
  p.installationLocation = p.carArea;
  p.installGroup = /SENTRY \/ USB/.test(p.category)
    ? 'Glovebox / USB'
    : /SCREEN|DRIVER DISPLAY|PHONE MOUNTS|INFOTAINMENT/.test(p.category)
      ? 'Dashboard / centre screen'
      : p.carArea === 'Front' && /RADIATOR|HVAC/.test(p.category)
        ? 'Front / radiator & HVAC'
        : p.carArea === 'Doors'
          ? 'Doors / lighting & trim'
          : p.carArea === 'Frunk'
            ? 'Frunk / lighting & mechanisms'
            : p.carArea === 'Boot'
              ? 'Boot / storage & equipment'
              : p.carArea;
  if (p.name === 'S3XY Strip' || p.name === 'S3XY Strip + Controller')
    p.purchaseKey = 's3xy-strip';
  const cross = [];
  if (/S3XY Dash|Carlinkit T2C|Screenmate One/.test(p.name))
    cross.push(
      ...products
        .filter((q) => /S3XY Dash|Carlinkit T2C|Screenmate One/.test(q.name))
        .map((q) => q.id),
    );
  if (/BLIND-SPOT/.test(p.category) || p.name === 'S3XY Strip + Controller')
    cross.push(
      ...products
        .filter(
          (q) =>
            q.category === 'BLIND-SPOT MONITORING' ||
            q.name === 'S3XY Strip + Controller',
        )
        .map((q) => q.id),
    );
  if (/PHONE MOUNTS/.test(p.category))
    cross.push(
      find('Powermate wireless charger/dashboard mount'),
      find('Screenmate wireless charger'),
    );
  p.overlapsWith = [
    ...new Set([...p.overlapsWith, ...cross].filter((id) => id && id !== p.id)),
  ];
  if (p.name === 'S3XY Dash standalone')
    p.replaces = [find('S3XY Dash + Commander')];
}
fs.writeFileSync(file, JSON.stringify(products, null, 2) + '\n');
