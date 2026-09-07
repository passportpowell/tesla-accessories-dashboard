import { useState } from 'react';
import { VehicleStudio, studioCameras, type StudioModel } from './components/VehicleStudio';
import { prepareModelY } from './lib/modelY3d';
import { prepareCompartments, setCompartmentView } from './lib/vehicleCompartments';
import { useRef, useEffect } from 'react';
import type { VehicleStudio as Studio } from './lib/vehicle3d';
import './vehicle-studio.css';
const reference=new URLSearchParams(location.search).has('reference');
const model: StudioModel = reference?{url:'/.logs/model-3-cabin-source.glb',rotation:[0,Math.PI,0],credit:'Model 3 reference by Ameer Studio · CC BY 4.0',source:'https://sketchfab.com/3d-models/tesla-2018-model-3-5ef9b845aaf44203b6d04e2c677e444f'}:{ url:'/vehicle/3d/model-y-2021.glb', rotation: [0, 0, 0], credit: 'Exterior by 763468712 · CC BY 4.0', source: 'https://sketchfab.com/3d-models/tesla-model-y-2021-c0a86cac582d4b33aba0fb1b1912d970' };
export default function StudioPreview() {
  const [view,setView]=useState('Exterior side');
  const studio=useRef<Studio|null>(null);
  useEffect(()=>{if(studio.current)setCompartmentView(studio.current,view);},[view]);
  return <main style={{maxWidth:1500,margin:'30px auto',padding:24}}>
    <p className="eyebrow">VESPER GARAGE / LOCAL 3D REVIEW</p>
    <h1 style={{fontSize:38,margin:'15px 0'}}>Your Model Y, in three dimensions.</h1>
    <p style={{color:'#aebabc'}}>Drag freely around the car. This local review is being prepared before publication.</p>
    <div style={{display:'flex',gap:8,margin:'20px 0'}}>{Object.keys(studioCameras).map(v=><button key={v} aria-pressed={view===v} onClick={()=>setView(v)}>{v}</button>)}</div>
    <VehicleStudio model={model} view={view} onReady={(s,parts)=>{if(!reference){prepareModelY(s);prepareCompartments(s);void s.loadCabin().then(()=>setCompartmentView(s,view));}studio.current=s;setCompartmentView(s,view);console.info('MODEL_PARTS',JSON.stringify(parts));}} />
  </main>;
}
