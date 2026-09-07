import { useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { VehicleStudio, type StudioModel } from './VehicleStudio';
import type { VehicleStudio as Studio } from '../lib/vehicle3d';
import { prepareModelY } from '../lib/modelY3d';
import { applyAccessories, geometryProducts } from '../lib/accessoryGeometry';
import { prepareCompartments, setCompartmentView } from '../lib/vehicleCompartments';
import { byId, clearSelections, type Product } from '../lib/model';
import { productsForView } from '../lib/vehiclePlacement';
import { useGarage } from '../lib/store';
import { ProductPhoto } from './ProductPhoto';
import '../vehicle-studio.css';

const model:StudioModel={url:'/vehicle/3d/model-y-2021.glb',rotation:[0,0,0],credit:'Model by 763468712 · CC BY 4.0',source:'https://sketchfab.com/3d-models/tesla-model-y-2021-c0a86cac582d4b33aba0fb1b1912d970'};
export function Car3D({view='Exterior side',selectedProducts=[],focusedProduct,openProduct,focusProduct,setArea}:{view?:string;selectedProducts?:Product[];focusedProduct?:string|null;openProduct?:(id:string)=>void;focusProduct?:(p:Product)=>void;setArea?:(area:string)=>void}) {
  const {state,update}=useGarage();
  const studio=useRef<Studio|null>(null);
  const [loaded,setLoaded]=useState(false);
  const [cabinError,setCabinError]=useState(false);
  const visible=productsForView(selectedProducts,view);
  const focus=focusedProduct?byId[focusedProduct]:undefined;
  useEffect(()=>{
    if(!studio.current)return;
    studio.current.onPick=object=>{
      const n=object.name.toLowerCase();
      if(/wheel|tire|brake|caliper/.test(n)){setArea?.('Wheels');return;}
      if(/bonnet|frunk/.test(n)){setArea?.('Frunk');return;}
      if(/tailgate|boot-|sub-trunk/.test(n)){setArea?.('Boot');return;}
      if(/door_/.test(n)||/door-/.test(n)){setArea?.('Interior door');return;}
      if(/lcds|steer|screen/.test(n)){setArea?.('Dashboard');return;}
      for(let part:typeof object|null=object;part;part=part.parent){const id=part.userData.productId;if(id&&byId[id]){if(byId[id].carArea==='Wheels')setArea?.('Wheels');else focusProduct?.(byId[id]);return;}}
    };
  },[loaded,setArea,focusProduct]);
  useEffect(()=>{
    if(!loaded||!studio.current)return;
    setCompartmentView(studio.current,'Exterior side');
    applyAccessories(studio.current,selectedProducts,state);
    setCompartmentView(studio.current,view);
  },[loaded,selectedProducts,state,view]);
  return <div className="vehicle-explorer vehicle-v5" data-testid="vehicle-stage" data-mode="vehicle" data-scene="3d">
    <div className="scene-toolbar"><span>360° studio <small> / {view}</small></span><span className="badge">Drag to explore</span></div>
    <VehicleStudio model={model} view={view} onReady={s=>{studio.current=s;prepareModelY(s);prepareCompartments(s);void s.loadCabin().then(()=>setLoaded(true)).catch(()=>{setCabinError(true);setLoaded(true);});}} />
    <small className="studio-asset-note">RHD cabin study adapted from <a href="https://sketchfab.com/3d-models/tesla-2018-model-3-5ef9b845aaf44203b6d04e2c677e444f" target="_blank" rel="noreferrer">Ameer Studio’s Model 3 · CC BY 4.0</a>. Vehicle and accessory fitment are illustrative.</small>
    {cabinError&&<p role="alert">The cabin asset could not load. Reload to retry; your selections are saved.</p>}
    <div className="selection-dock" data-testid="selected-vehicle-products">
      <div className="selection-dock-heading"><strong>{focus?.name||'Selected in this view'}</strong><span aria-live="polite">{visible.length} selected</span></div>
      <div className="selection-strip">{visible.map(p=><div className={`selection-chip ${p.id===focusedProduct?'focused':''}`} key={p.id} data-product-id={p.id}>
        <ProductPhoto product={p} variant="thumb" onOpen={()=>openProduct?.(p.id)}/>
        <button onClick={()=>focusProduct?.(p)}>{p.name}<small>{geometryProducts.has(p.id)?'3D design preview':'3D asset pending'}</small></button>
        <button className="remove-chip" aria-label={`Remove ${p.name}`} onClick={()=>update(s=>clearSelections(s,[p.id]))}>×</button>
      </div>)}</div>
      {!visible.length&&<p className="empty-selection-hint">Start with a blank car. Choose an accessory beside it to build your version.</p>}
      <div className="clear-selection-actions">
        <button disabled={!visible.length} onClick={()=>update(s=>clearSelections(s,visible.map(p=>p.id)))}><Trash2 size={14}/> Remove all for this view</button>
        <button disabled={!selectedProducts.length} onClick={()=>update(s=>clearSelections(s,selectedProducts.map(p=>p.id)))}><Trash2 size={14}/> Remove all for entire vehicle</button>
      </div>
      {visible.some(p=>!geometryProducts.has(p.id))&&<p className="studio-asset-note">Some selected products still need a matching 3D asset. Their photos and selections remain available below; they are not fitted to the 3D car yet.</p>}
    </div>
  </div>;
}
