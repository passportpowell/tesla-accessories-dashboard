import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { consoleBody, walnut } from './cabinGeometry';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {attachDoorTrims} from './vehicleDoors';
import {meshIslands} from './meshIslands';
import {cutBox} from './geometryCut';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {InteriorColour} from './interiorColour';

export type Vec3 = [number, number, number];
export type CameraPose = { position: Vec3; target: Vec3 };
export type ModelPart = { name: string; vertices: number; centre: Vec3; size: Vec3 };

// All accessories live in the vehicle's coordinate system, never screen space.
// Keeping this separate from React prevents selections from resetting the camera.
export class VehicleStudio {
  readonly scene = new THREE.Scene();
  readonly vehicle = new THREE.Group();
  readonly accessories = new THREE.Group();
  readonly camera = new THREE.PerspectiveCamera(36, 1, 0.015, 100);
  readonly renderer: THREE.WebGLRenderer;
  readonly controls: OrbitControls;
  private observer: ResizeObserver;
  private environment: THREE.WebGLRenderTarget;
  private disposed = false;
  private pose?: { from: CameraPose; to: CameraPose; started: number };
  private animations = new Map<string, (seconds: number) => void>();
  private onFrame?: () => void;
  private base: THREE.Object3D | null = null;
  private draco = new DRACOLoader();
  private originalVisibility = new Map<THREE.Object3D, boolean>();
  private composer:EffectComposer;
  private ao:GTAOPass;
  private effectTime=0;
  paused = false;
  private interiorColour = new InteriorColour();
  private bodyMaterial: THREE.MeshPhysicalMaterial | null = null;
  bindBodyMaterial(material: THREE.MeshPhysicalMaterial) {
    this.bodyMaterial = material;
  }
  setExteriorColour(hex: string, roughness = 0.24, metalness = 0.35) {
    if (!this.bodyMaterial) return;
    this.bodyMaterial.color.set(hex);
    this.bodyMaterial.roughness = roughness;
    this.bodyMaterial.metalness = metalness;
    this.bodyMaterial.needsUpdate = true;
  }
  setInteriorColour(value:string) {this.interiorColour.set(value);this.host.dataset.interiorColour=this.interiorColour.value;}
  compartments:{doors:boolean|null;subtrunk:boolean;seats:boolean;armrest:boolean}={doors:null,subtrunk:false,seats:false,armrest:false};
  onPick?: (object:THREE.Object3D)=>void;

  constructor(readonly host: HTMLElement) {
    host.dataset.equipped='';
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor('#171e22');
    this.scene.fog = new THREE.Fog('#171e22', 12, 35);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = .85;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    const renderTarget=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4});
    this.composer=new EffectComposer(this.renderer,renderTarget);
    this.composer.addPass(new RenderPass(this.scene,this.camera));
    this.ao=new GTAOPass(this.scene,this.camera,1,1);
    this.ao.updateGtaoMaterial({radius:.16,thickness:.3,distanceFallOff:1,scale:1,samples:8,screenSpaceRadius:false});
    this.ao.blendIntensity=.55;
    this.composer.addPass(this.ao);this.composer.addPass(new OutputPass());
    this.renderer.domElement.setAttribute('aria-label', '3D vehicle. Drag to orbit, scroll to zoom, shift-drag to pan.');
    this.renderer.domElement.tabIndex = 0;
    this.host.append(this.renderer.domElement);
    let pointerStart:[number,number]|undefined;
    this.renderer.domElement.addEventListener('pointerdown',event=>{pointerStart=[event.clientX,event.clientY];});
    this.renderer.domElement.addEventListener('pointerup',event=>{
      if(!pointerStart||Math.hypot(event.clientX-pointerStart[0],event.clientY-pointerStart[1])>5)return;
      pointerStart=undefined;if(event.button!==0)return;
      const b=this.renderer.domElement.getBoundingClientRect(),ray=new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2((event.clientX-b.left)/b.width*2-1,1-(event.clientY-b.top)/b.height*2),this.camera);
      const hit=ray.intersectObject(this.vehicle,true).find(h=>{
        for(let o:THREE.Object3D|null=h.object;o;o=o.parent)if(!o.visible)return false;
        const material=(h.object as THREE.Mesh).material as THREE.Material;
        return !material?.transparent||material.opacity>.9;
      });if(hit)this.onPick?.(hit.object);
    });
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.09;
    this.controls.minDistance = 0.15;
    this.controls.maxDistance = 14;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.zoomToCursor = true;
    this.controls.addEventListener('start', () => { this.pose = undefined; });
    this.controls.listenToKeyEvents(this.renderer.domElement);
    this.controls.addEventListener('change', () => {
      const p = this.camera.position;
      this.host.dataset.camera = [p.x, p.y, p.z].map(n => n.toFixed(3)).join(',');
    });
    this.draco.setDecoderPath('/draco/');
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.environment = pmrem.fromScene(room, 0.04);
    this.scene.environment = this.environment.texture;
    this.scene.environmentIntensity = .85;
    room.dispose();
    pmrem.dispose();
    this.scene.add(new THREE.HemisphereLight(0xdce7f1, 0x15191d, .45));
    const key = new THREE.DirectionalLight(0xfff5e5, 2.5);
    key.position.set(-3, 7, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.1, far: 20 });
    key.shadow.normalBias = 0.015;
    key.shadow.bias = -0.0002;
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xc3dcff, 1.8);
    rim.position.set(3, 4, -5);
    this.scene.add(rim);
    const fill=new THREE.DirectionalLight(0xdce9ff,1.15);fill.position.set(5,3,5);this.scene.add(fill);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x080b0d, roughness: 0.92, metalness: 0 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.005;
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.vehicle.name = 'Model Y';
    this.accessories.name = 'Equipped accessories';
    this.vehicle.add(this.accessories);
    this.scene.add(this.vehicle);
    this.setCamera({ position: [5.5, 2.7, 6], target: [0, 0.8, 0] }, false);
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
    this.resize();
    this.renderer.setAnimationLoop(this.frame);
  }

  private resize() {
    const { width, height } = this.host.getBoundingClientRect();
    if (width < 2 || height < 2) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
  }

  async load(url: string, rotation: Vec3 = [0, 0, 0], length = 4.75): Promise<ModelPart[]> {
    const loader = new GLTFLoader().setDRACOLoader(this.draco);
    const gltf = await loader.loadAsync(url);
    if (this.disposed) { disposeObject(gltf.scene); return []; }
    if (this.base) { this.vehicle.remove(this.base); disposeObject(this.base); }
    const root = gltf.scene;
    root.rotation.set(...rotation);
    root.updateMatrixWorld(true);
    let box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    root.scale.multiplyScalar(length / Math.max(size.x, size.z));
    root.updateMatrixWorld(true);
    box = new THREE.Box3().setFromObject(root);
    const centre = box.getCenter(new THREE.Vector3());
    root.position.sub(new THREE.Vector3(centre.x, box.min.y, centre.z));
    root.traverse(o => {
      if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = false; }
    });
    this.base = root;
    this.vehicle.add(root);
    this.vehicle.updateMatrixWorld(true);
    this.host.dataset.modelLoaded = 'true';
    return this.inspect();
  }

  async loadCabin() {
    const gltf=await new GLTFLoader().setDRACOLoader(this.draco).loadAsync('/vehicle/3d/rhd-cabin-study.glb');
    if(this.disposed){disposeObject(gltf.scene);return;}
    const cabin=gltf.scene;cabin.name='adapted-cabin';
    const screen=new THREE.Group();screen.name='stock-centre-screen';screen.position.set(0,.948,.414);cabin.add(screen);cabin.updateMatrixWorld(true);
    const screenParts:THREE.Object3D[]=[];
    const rearBacks=new THREE.Group();rearBacks.name='rear-seat-backrests';rearBacks.position.set(0,.64,-1.055);
    const rearParts:THREE.Mesh[]=[];
    const gloveParts:THREE.Mesh[]=[];
    const pedals=new THREE.Group();pedals.name='stock-pedals';
    const pedalRubber:THREE.Mesh[]=[];
    const woodParts:THREE.Mesh[]=[];
    cabin.traverse(o=>{
      if(!(o instanceof THREE.Mesh))return;
      o.castShadow=true;
      if(/^(LCDs_|paint_black_|hitam005_)/.test(o.name))screenParts.push(o);
      const m=o.material as THREE.MeshStandardMaterial;
      if(o.name.startsWith('LCDs_')){const uv=o.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));uv.needsUpdate=true;}
      if(/Seat_Leather|Leather_white/i.test(o.name)){m.color.set('#24282c');m.metalness=0;m.roughness=.82;}
      if(/Putih/.test(o.name)){m.color.set('#25282b');m.metalness=0;m.roughness=.9;}
      if(o.name.startsWith('hitam002_')){m.color.set('#15191c');m.metalness=0;m.roughness=.93;pedalRubber.push(o);}
      if(/Carpet/.test(o.name)){m.color.set('#191b1d');m.roughness=1;}
      // The donor sedan's parcel shelf is one connected shell. Remove the
      // entire shell so it cannot form a wall across the Model Y camping bed.
      if(o.name.startsWith('Leather_white_')){
        const retained=meshIslands(o.geometry).filter(part=>part.bounds.max.z>=-1.0).flatMap(part=>part.indices);
        o.geometry.setIndex(retained);
      }
      if(o.name.startsWith('texture_Leather001_')){
        const wood:number[]=[],rest:number[]=[];
        for(const island of meshIslands(o.geometry))(island.bounds.min.y>.95&&island.bounds.max.x>.65?wood:rest).push(...island.indices);
        if(wood.length){const part=o.clone();part.name='walnut-dashboard-trim';part.geometry=o.geometry.clone();part.geometry.setIndex(wood);part.material=walnut();const p=part.geometry.attributes.position,uv:number[]=[];for(let i=0;i<p.count;i++)uv.push((p.getX(i)+.7)/1.4,p.getY(i)*8);part.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));woodParts.push(part);o.geometry.setIndex(rest);}
      }
      // Preserve the detailed seats and dashboard; remove only the old 2018
      // centre console volume, which is replaced by the later two-pad console.
      if(!/^(LCDs_|paint_black_|hitam005_)/.test(o.name)){
        const geometry=o.geometry.clone(),p=geometry.attributes.position,idx=geometry.index,keep:number[]=[];
        for(let i=0;i<(idx?.count??p.count);i+=3){const a=idx?idx.getX(i):i,b=idx?idx.getX(i+1):i+1,c=idx?idx.getX(i+2):i+2;
          const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,y=(p.getY(a)+p.getY(b)+p.getY(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
          const oldConsole=!/^Seat_Leather|^texture_Leather_/.test(o.name)&&Math.abs(x)<.195&&y>.39&&y<.86&&z>-.88&&z<1.0;
          const sedanRearTrim=y>.70&&(z<-1.47||(!/Seat_Leather|Leather_white|texture_Leather_/.test(o.name)&&z<-1.20));
          if(!oldConsole&&!sedanRearTrim)keep.push(a,b,c);
        }
        geometry.setIndex(keep);o.geometry.dispose();o.geometry=geometry;
      }
      if(/^(Seat_Leather|texture_Leather_)/.test(o.name)){
        const geometry=o.geometry,seat:number[]=[],fixed:number[]=[];
        for(const island of meshIslands(geometry)){const target=island.bounds.max.z<-.99&&island.bounds.max.y>.75?seat:fixed;target.push(...island.indices);}
        if(seat.length){const part=o.clone();part.name=o.name+'-rear-backrest';part.geometry=geometry.clone();part.geometry.setIndex(seat);rearParts.push(part);geometry.setIndex(fixed);}
      }
      if(/^(Plastic_Plastic|Leather_white|texture_Leather001)/.test(o.name)){
        const cut=cutBox(o.geometry,new THREE.Box3(new THREE.Vector3(.12,.765,.51),new THREE.Vector3(.65,.914,.72)));
        if(cut.inside.attributes.position.count){const lid=o.clone();lid.geometry=cut.inside;gloveParts.push(lid);o.geometry.dispose();o.geometry=cut.outside;}else{cut.inside.dispose();cut.outside.dispose();}
      }
      if(o.name.startsWith('aluminium2_')){
        const islands=meshIslands(o.geometry),frame:number[]=[],fixed:number[]=[];
        for(const island of islands)(island.bounds.min.y>.80&&island.bounds.max.x<.18&&island.bounds.min.x>-.18?frame:fixed).push(...island.indices);
        if(frame.length){const bezel=o.clone();bezel.geometry=o.geometry.clone();bezel.geometry.setIndex(frame);screenParts.push(bezel);o.geometry.setIndex(fixed);}
        const cut=cutBox(o.geometry,new THREE.Box3(new THREE.Vector3(-.6,.54,.66),new THREE.Vector3(-.18,.80,.98)));const rubber=new THREE.Mesh(cut.inside,new THREE.MeshStandardMaterial({color:'#14181b',roughness:.94}));rubber.position.set(0,-.14,-.06);pedals.add(rubber);o.geometry.dispose();o.geometry=cut.outside;
      }
    });
    for(const part of screenParts){if(!part.parent)cabin.add(part);cabin.updateMatrixWorld(true);screen.attach(part);}screen.scale.y=.78;
    for(const part of pedalRubber){part.position.set(0,-.14,-.06);pedals.add(part);}
    cabin.add(...woodParts);
    cabin.add(pedals);
    cabin.add(rearBacks);cabin.updateMatrixWorld(true);for(const part of rearParts){cabin.add(part);cabin.updateMatrixWorld(true);rearBacks.attach(part);}
    const glove=new THREE.Group();glove.name='glovebox-hinge';glove.position.set(.385,.765,.53);cabin.add(glove);cabin.updateMatrixWorld(true);for(const part of gloveParts){cabin.add(part);cabin.updateMatrixWorld(true);glove.attach(part);}
    const linerMaterial=new THREE.MeshStandardMaterial({color:'#0e1215',roughness:.95,side:THREE.DoubleSide});
    for(const [w,h,d,x,y,z]of [[.52,.012,.25,.385,.759,.72],[.012,.155,.25,.125,.84,.72],[.012,.155,.25,.645,.84,.72],[.52,.155,.012,.385,.84,.848]]){const part=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,.004),linerMaterial);part.position.set(x,y,z);part.name='glovebox-lining';cabin.add(part);}
    const console=consoleBody();console.position.y=.04;cabin.add(console);
    const armrest=console.getObjectByName('stock-armrest');
    if(armrest){const hinge=new THREE.Group();hinge.name='armrest-hinge';hinge.position.set(0,.622,-.802);console.add(hinge);cabin.updateMatrixWorld(true);hinge.attach(armrest);}
    this.base?.traverse(o=>{if(o instanceof THREE.Mesh){const mats=Array.isArray(o.material)?o.material:[o.material];if(mats.some(m=>m.name==='interior')&&o.name!=='37_interior_0')o.visible=false;}});
    this.interiorColour.bind(cabin);
    this.vehicle.add(cabin);this.vehicle.updateMatrixWorld(true);
    attachDoorTrims(this,cabin);
    this.host.dataset.cabinLoaded='true';
  }

  inspect(): ModelPart[] {
    const parts: ModelPart[] = [];
    this.base?.traverse(o => {
      if (!(o instanceof THREE.Mesh)) return;
      const b = new THREE.Box3().setFromObject(o);
      parts.push({ name: o.name, vertices: o.geometry.attributes.position.count, centre: b.getCenter(new THREE.Vector3()).toArray() as Vec3, size: b.getSize(new THREE.Vector3()).toArray() as Vec3 });
    });
    return parts;
  }

  get model() { return this.base; }

  setCamera(to: CameraPose, animate = true) {
    if (animate) {
      this.pose = { from: { position: this.camera.position.toArray() as Vec3, target: this.controls.target.toArray() as Vec3 }, to, started: performance.now() };
    } else {
      this.camera.position.set(...to.position);
      this.controls.target.set(...to.target);
      this.controls.update();
    }
  }

  equip(id: string, object: THREE.Object3D, animate?: (seconds: number) => void) {
    this.remove(id);
    object.name = id;
    object.userData.productId = id;
    object.traverse(o => { if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = false; } });
    this.accessories.add(object);
    if (animate) {this.animations.set(id, animate);animate(performance.now()/1000);}
    this.host.dataset.equipped = this.accessories.children.map(o => o.name).join('|');
  }

  remove(id: string) {
    const o = this.accessories.getObjectByName(id);
    if (o) { this.accessories.remove(o); disposeObject(o); }
    this.animations.delete(id);
    this.host.dataset.equipped = this.accessories.children.map(o => o.name).join('|');
  }

  hideOriginal(object: THREE.Object3D) {
    if (!this.originalVisibility.has(object)) this.originalVisibility.set(object, object.visible);
    object.visible = false;
  }

  restoreOriginals() {
    this.originalVisibility.forEach((v, o) => { o.visible = v; });
    this.originalVisibility.clear();
  }

  afterFrame(callback: () => void) { this.onFrame = callback; }

  private frame = (time: number) => {
    if (this.disposed) return;
    if (this.pose) {
      const { from, to, started } = this.pose;
      const t = Math.min((performance.now() - started) / 600, 1);
      const eased = t * t * (3 - 2 * t);
      this.camera.position.lerpVectors(new THREE.Vector3(...from.position), new THREE.Vector3(...to.position), eased);
      this.controls.target.lerpVectors(new THREE.Vector3(...from.target), new THREE.Vector3(...to.target), eased);
      if (t === 1) this.pose = undefined;
    }
    if(!this.paused)this.effectTime=time/1000;
    this.animations.forEach(fn=>fn(this.effectTime));
    this.controls.update();
    this.composer.render();
    this.onFrame?.();
  };

  dispose() {
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    this.observer.disconnect();
    this.controls.dispose();
    this.draco.dispose();
    this.environment.dispose();
    this.composer.passes.forEach(pass=>pass.dispose());this.composer.dispose();
    disposeObject(this.scene);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

export function disposeObject(root: THREE.Object3D) {
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  root.traverse(o => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    for (const material of Array.isArray(o.material) ? o.material : [o.material]) materials.add(material);
  });
  for (const material of materials) {
    for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value);
    material.dispose();
  }
  for (const texture of textures) texture.dispose();
}
