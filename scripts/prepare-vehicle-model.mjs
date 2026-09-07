import fs from 'node:fs/promises';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, draco } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import draco3d from 'draco3dgltf';

const input = process.argv[2];
if (!input) throw new Error('Pass the downloaded Tesla Model Y GLB path.');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
});
const doc = await io.read(input);
const triangleCount = () => doc.getRoot().listMeshes().reduce((sum,m) => sum + m.listPrimitives().reduce((n,p) => n + (p.getIndices()?.getCount() || p.getAttribute('POSITION').getCount()) / 3,0),0);
const original = triangleCount();
await MeshoptSimplifier.ready;
await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: .22, error: .00002, lockBorder: true }));
const optimized = triangleCount();
await doc.transform(draco({ encodeSpeed: 5, decodeSpeed: 5, quantizePosition: 18, quantizeNormal: 12 }));
await fs.mkdir('public/vehicle/3d', {recursive:true});
await io.write('public/vehicle/3d/model-y-2021.glb',doc);
console.log(JSON.stringify({originalTriangles:original,optimizedTriangles:optimized,bytes:(await fs.stat('public/vehicle/3d/model-y-2021.glb')).size}));
