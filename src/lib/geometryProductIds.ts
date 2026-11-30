/** Product IDs with 3D geometry. Kept free of Three.js so 2D views can import them without loading the 3D engine. */

export const cabinGeometryProducts = new Set([
  'physical-controls-s3xy-ecosystem--1', 'physical-controls-s3xy-ecosystem--2',
  'physical-controls-s3xy-ecosystem--4', 'physical-controls-s3xy-ecosystem--6',
  'physical-controls-s3xy-ecosystem--7', 'driver-display-instrument-cluster--1',
  'driver-display-instrument-cluster--2', 'main-screen-swivel--1',
  'blind-spot-monitoring--1',
]);

export const campingGeometryProducts=new Set(['camping-mattresses--1','camping-mattresses--2','panoramic-roof-sunshades--4']);

export const replacementGeometryProducts=new Set(['frunk-storage--1','interior-exterior-cosmetic-trim--9','hidden-cabin-storage--4','door-warning-lights--1','infotainment-carplay-data--9']);

export const catalogueGeometryProducts=new Set(['under-screen-storage--3','hidden-cabin-storage--3','hidden-cabin-storage--5','hidden-cabin-storage--7','hidden-cabin-storage--9','trunk-organisation--2','trunk-sill-rear-bumper-protection--2','main-screen-protection--4']);

export const geometryProducts = new Set([
  'wheel-covers--1','wheel-covers--2','wheel-covers--4',
  'rim-protectors--1','mud-flaps--1','mud-flaps--2','mud-flaps--5',
  'spoilers--1','spoilers--3','mirror-caps--1','mirror-caps--2','interior-exterior-cosmetic-trim--2','roof-rack--1',
  'frunk-lighting--1', ...cabinGeometryProducts, ...campingGeometryProducts, ...replacementGeometryProducts, ...catalogueGeometryProducts,
]);
