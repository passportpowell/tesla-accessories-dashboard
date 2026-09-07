import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Maximize2, Pause, Play, MousePointer2 } from 'lucide-react';
import { VehicleStudio as Studio, type CameraPose, type ModelPart, type Vec3 } from '../lib/vehicle3d';
import {setCompartmentView} from '../lib/vehicleCompartments';
import {defaultInteriorColour,interiorColourKey,validInteriorColour} from '../lib/interiorColour';

export type StudioModel = { url: string; rotation: Vec3; credit: string; source: string };
export type StudioProps = {
  model: StudioModel;
  view: string;
  onReady?: (studio: Studio, parts: ModelPart[]) => void;
};

// Camera bookmarks are starting points; OrbitControls remains free between them.
export const studioCameras: Record<string, CameraPose> = {
  'Exterior side': { position: [4.3, 2.15, 4.8], target: [0, .85, 0] },
  Front: { position: [0, 1.65, 5.5], target: [0, .85, .3] },
  Rear: { position: [0, 1.7, -5.5], target: [0, .85, -.3] },
  Wheels: { position: [2.8, .8, 1.5], target: [.85, .36, 1.4] },
  'Roof rack': { position: [3.5, 3.4, 3.8], target: [0, 1.5, 0] },
  Frunk: { position: [1.8, 2.5, 4], target: [0, .9, 1.7] },
  'Boot and sub-trunk': { position: [0, 1.85, -4.1], target: [0, .8, -1.4] },
  'Cabin/interior': { position: [0, 1.22, -.36], target: [0, .94, .64] },
  'Dashboard/centre screen': { position: [0, 1.17, -.3], target: [0, .94, .74] },
  'Interior door': { position: [-.1,1.15,-.1], target: [-.72,.83,.2] },
  'Rear seats': { position: [0,1.15,.42], target: [0,.85,-.72] },
  'Open storage': { position: [.38,1.00,.01], target: [.385,.82,.72] },
  Roof: { position: [0,1.05,-.32], target: [0,1.56,-.33] },
  Doors: { position: [4.5,2.1,-3.5], target: [0,.8,0] },
  Camping: { position: [0,1.7,-3.8], target: [0,.75,-.5] },
};

export function VehicleStudio({ model, view, onReady }: StudioProps) {
  const host = useRef<HTMLDivElement>(null);
  const studio = useRef<Studio | null>(null);
  const ready = useRef(onReady);
  ready.current = onReady;
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [paused, setPaused] = useState(false);
  const [error, setError] = useState('');
  const [interiorColour,setInteriorColour]=useState(()=>{try{const saved=localStorage.getItem(interiorColourKey);return saved&&validInteriorColour(saved)?saved:defaultInteriorColour;}catch{return defaultInteriorColour;}});
  const colourRef=useRef(interiorColour);colourRef.current=interiorColour;
  const changeInteriorColour=(value:string)=>{setInteriorColour(value);studio.current?.setInteriorColour(value);try{localStorage.setItem(interiorColourKey,value);}catch{/* Keep the preview usable when storage is unavailable. */}};
  const [compartments,setCompartments]=useState<Studio['compartments']>({doors:null,subtrunk:false,seats:false,armrest:false});
  const toggleCompartment=(key:keyof typeof compartments)=>{const active=compartments[key]??view==='Doors';const next={...compartments,[key]:!active};setCompartments(next);if(studio.current){studio.current.compartments=next;setCompartmentView(studio.current,view);}};
  const detailCamera=(pose:CameraPose)=>{if(studio.current){studio.current.camera.fov=62;studio.current.camera.updateProjectionMatrix();studio.current.setCamera(pose);}};
  useEffect(() => {
    if (!host.current) return;
    let alive = true;
    let instance: Studio;
    try {
      instance = new Studio(host.current);
      instance.setInteriorColour(colourRef.current);
      studio.current = instance;
    } catch {
      setStatus('failed');
      setError('The 3D renderer could not start. Enable hardware acceleration in your browser and reload.');
      return;
    }
    setStatus('loading');
    instance.load(model.url, model.rotation).then(parts => {
      if (!alive) return;
      setStatus('ready');
      ready.current?.(instance, parts);
    }).catch(() => {
      if (!alive) return;
      setStatus('failed');
      setError('The vehicle model could not load. Your accessory selections are still saved.');
    });
    return () => { alive = false; instance.dispose(); studio.current = null; };
  }, [model.url, model.rotation]);
  useEffect(() => {
    if (status === 'ready'&&studio.current){
      studio.current.camera.fov=['Cabin/interior','Dashboard/centre screen','Interior door','Rear seats','Open storage','Roof'].includes(view)?68:36;
      studio.current.camera.updateProjectionMatrix();
      studio.current.setCamera(studioCameras[view] || studioCameras['Exterior side']);
    }
  }, [view, status]);
  const reset = () => {if(studio.current){studio.current.camera.fov=36;studio.current.camera.updateProjectionMatrix();studio.current.setCamera(studioCameras['Exterior side']);}};
  return <div className="vehicle-studio">
    <div className="studio-canvas" ref={host} data-testid="vehicle-3d" data-state={status}>
      {status !== 'ready' && <div className="studio-loading" role="status">
        <strong>{status === 'loading' ? 'Preparing your Model Y…' : '3D view unavailable'}</strong>
        <span>{status === 'loading' ? 'Loading the vehicle geometry and materials' : error}</span>
      </div>}
      {status === 'ready' && <span className="studio-gesture-hint"><MousePointer2 size={14} /> Drag to rotate · Scroll to zoom · Shift-drag to pan · Click a part to focus</span>}
    </div>
    <div className="studio-colours" role="group" aria-label="Vehicle colours">
      <span className="exterior-paint"><i style={{background:'#f5f5f2'}}/> White exterior</span>
      <span>Interior upholstery</span>
      {([['Black',defaultInteriorColour],['White','#eeeae2'],['Cream','#cdbb9f'],['Tan','#9b6344']] as const).map(([name,colour])=><button key={name} aria-label={`${name} interior`} aria-pressed={interiorColour===colour} onClick={()=>changeInteriorColour(colour)}><i style={{background:colour}}/>{name}</button>)}
      <label className="custom-interior-colour">Custom <input type="color" aria-label="Custom interior colour" value={interiorColour} onChange={event=>changeInteriorColour(event.target.value)}/></label>
    </div>
    <div className="studio-controls">
      <button onClick={reset}><RotateCcw size={15} /> Full vehicle</button>
      {['Exterior side','Doors','Interior door'].includes(view)&&<button aria-pressed={compartments.doors??view==='Doors'} onClick={()=>toggleCompartment('doors')}>{(compartments.doors??view==='Doors')?'Close doors':'Open doors'}</button>}
      {view==='Boot and sub-trunk'&&<button aria-pressed={compartments.subtrunk} onClick={()=>toggleCompartment('subtrunk')}>{compartments.subtrunk?'Close sub-trunk':'Open sub-trunk'}</button>}
      {['Rear seats','Boot and sub-trunk'].includes(view)&&<button aria-pressed={compartments.seats} onClick={()=>toggleCompartment('seats')}>{compartments.seats?'Raise rear seats':'Fold rear seats'}</button>}
      {['Cabin/interior','Dashboard/centre screen','Open storage'].includes(view)&&<><button onClick={()=>detailCamera({position:[0,1.30,-.60],target:[0,.65,-.07]})}>Centre console</button><button onClick={()=>detailCamera({position:[-.38,.70,.39],target:[-.40,.46,.84]})}>Footwells</button></>}
      {['Cabin/interior','Dashboard/centre screen','Open storage'].includes(view)&&<button aria-pressed={compartments.armrest} onClick={()=>{toggleCompartment('armrest');detailCamera({position:[0,1.22,.23],target:[0,.66,-.63]});}}>{compartments.armrest?'Close armrest':'Open armrest'}</button>}
      <button onClick={() => { const value = !paused; setPaused(value); if (studio.current) studio.current.paused = value; }}>
        {paused ? <Play size={15} /> : <Pause size={15} />}{paused ? 'Resume effects' : 'Pause effects'}
      </button>
      <button onClick={() => { const el = host.current; if (document.fullscreenElement) void document.exitFullscreen(); else if (el?.requestFullscreen) void el.requestFullscreen(); }}><Maximize2 size={15} /> Fullscreen</button>
      <a href={model.source} target="_blank" rel="noreferrer">{model.credit}</a>
    </div>
  </div>;
}
