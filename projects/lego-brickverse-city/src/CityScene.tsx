import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { moduleInfo, type Placement, type ModuleKind } from './cityTypes'
import { playBrickSnap } from './utils/brickSound'

type Part={shape:'box'|'cylinder'|'cone';p:[number,number,number];s:[number,number,number];color:string;glow?:boolean}
const geometry={box:new THREE.BoxGeometry(1,1,1),cylinder:new THREE.CylinderGeometry(.5,.5,1,12),cone:new THREE.ConeGeometry(.5,1,4)}
function buildParts(kind:ModuleKind,color:string):Part[]{
 const a:Part[]=[]
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,c:string,glow=false)=>a.push({shape:'box',p:[x,y,z],s:[w,h,d],color:c,glow})
 const cyl=(x:number,y:number,z:number,w:number,h:number,c:string,glow=false)=>a.push({shape:'cylinder',p:[x,y,z],s:[w,h,w],color:c,glow})
 const stud=(x:number,y:number,z:number,c:string)=>cyl(x,y,z,.21,.10,c)
 const brick=(x:number,y:number,z:number,w:number,h:number,d:number,c:string)=>{box(x,y,z,w,h,d,c);for(let i=0;i<Math.round(w/.4);i++)for(let j=0;j<Math.round(d/.4);j++)stud(x-w/2+.2+i*.4,y+h/2+.045,z-d/2+.2+j*.4,c)}
 const window=(x:number,y:number,z:number,w=.3,h=.36)=>{box(x,y,z,w+.1,h+.1,.08,'#f0e3b4');box(x,y,z+.05,w,h,.04,'#ffce75',true);box(x,y,z+.08,.035,h,.03,'#6b5844')}
 const roof=(y:number,w:number,d:number,c:string)=>{for(let i=0;i<4;i++)box(0,y+i*.12,0,w-i*.18,.14,d-i*.18,c);for(const x of [-1,1])box(x*(w/2-.10),y+.12,0,.16,.22,d,c)}
 const building=(levels:number,wall:string)=>{for(let l=0;l<levels;l++){brick(0,.48+l*.72,0,1.65,.65,1.45,wall);box(0,.84+l*.72,0,1.8,.10,1.6,'#e6d4b0');for(const x of [-.48,.48])window(x,.5+l*.72,.75);for(const z of [-.43,.43]){box(.85,.5+l*.72,z,.04,.35,.3,'#f4ce7e',true)}}box(0,.37,.79,.32,.58,.07,'#45382d')}
 brick(0,.04,0,1.9,.12,1.9,'#d5d5c8')
 if(kind==='brick'){a.length=0;brick(0,.24,0,1.8,.46,1.8,color);return a}
 if(kind==='tea'){building(3,'#c92e31');for(const x of [-.78,.78])box(x,1.2,.8,.09,2.3,.09,'#643729');roof(2.53,2,1.9,'#184e43');roof(1.71,1.95,1.8,'#225c48');for(const x of [-.8,.8]){box(x,1.3,1.02,.035,.4,.035,'#4b392f');cyl(x,1.05,1.02,.28,.35,'#ffc959',true);cyl(x,.84,1.02,.12,.06,'#b52e27')}}
 if(kind==='cafe'){building(2,'#e6a36b');roof(1.85,1.95,1.7,'#c7543e');for(let i=0;i<8;i++)box(-.8+i*.23,.97,1,.22,.12,.6,i%2?'#fff4d8':'#d64236');box(-.8,.42,1.2,.08,.7,.08,'#382c29');cyl(-.5,.3,1.23,.30,.05,'#f5dcad');cyl(-.5,.16,1.23,.06,.3,'#4a4a42');box(.82,.5,.96,.28,.42,.1,'#253e36')}
 if(kind==='museum'){building(2,'#8b9658');for(const x of [-.66,-.22,.22,.66]){cyl(x,.72,.91,.12,1.2,'#eee1c3');box(x,.15,.91,.23,.16,.25,'#eee1c3');box(x,1.34,.91,.23,.12,.25,'#eee1c3')}box(0,1.53,.92,1.85,.18,.38,'#e6d1a9');a.push({shape:'cone',p:[0,1.8,.92],s:[1.85,.42,.6],color:'#e6d1a9'});roof(2.05,2,1.9,'#5f705e');for(const x of [-.48,.48])cyl(x,2.35,-.13,.55,.24,'#aed8dd')}
 if(kind==='pagoda'){for(let l=0;l<4;l++){brick(0,.45+l*.78,0,1.3-l*.14,.53,1.3-l*.14,'#c74930');for(const x of [-.34,.34])window(x,.43+l*.78,.68-l*.07,.21,.25);roof(.78+l*.78,1.95-l*.22,1.95-l*.22,'#d6a93f')}cyl(0,3.76,0,.12,.35,'#d7a639')}
 if(kind==='workshop'){building(1,'#83abca');box(-.25,.55,.78,.9,.8,.08,'#293f54');for(let i=0;i<4;i++)box(-.25,.3+i*.18,.84,.88,.04,.03,'#698a9e');brick(.5,1.27,-.3,.6,.8,.7,'#f4e9cf');box(-.7,1.18,-.45,.14,2,.14,'#e8b837');box(.08,2.16,-.45,1.8,.15,.15,'#f1c63e');box(.8,1.78,-.45,.035,.65,.035,'#373c40');box(.8,1.45,-.45,.19,.12,.1,'#373c40');brick(.2,.8,.9,.5,.5,.4,'#2573ab');box(.2,1.22,.9,.35,.3,.3,'#e7e8d6');for(const x of [-.12,.52])box(x,.79,.9,.12,.6,.14,'#f0c34c')}
 if(kind==='tree'){cyl(0,.8,0,.22,1.6,'#77513b');for(let i=0;i<12;i++){const angle=i*2.4, radius=.5+Math.sin(i)*.25;brick(Math.cos(angle)*radius,1.4+Math.sin(i*2)*.3,Math.sin(angle)*radius,.65,.35,.65,i%3===0?'#f5c7d2':'#e6a0b9')}box(.6,.3,.65,.5,.08,.3,'#a77043');box(.6,.18,.65,.05,.3,.2,'#565b49');cyl(-.65,.6,.65,.08,1,'#344e43');cyl(-.65,1.12,.65,.25,.2,'#ffcc7d',true)}
 if(kind==='bridge'){brick(0,.12,0,1.85,.15,1.85,'#64b5d8');for(let i=0;i<5;i++){const h=.35+Math.sin(i/4*Math.PI)*.35;brick(-.72+i*.36,h,0,.36,.15,1.1,'#c9c0ac');for(const z of [-.58,.58])box(-.72+i*.36,h+.2,z,.09,.4,.09,'#a69a87')}for(const z of [-.6,.6])box(0,.77,z,1.8,.09,.09,'#e7dfc8')}
 return a
}
type Packed=Part&{owner:Placement}
function CityBatch({items,night,onHover,onPlace}:{items:Placement[];night:boolean;onHover:(x:number,z:number)=>void;onPlace:(x:number,z:number)=>void}){
 const boxes=useRef<THREE.InstancedMesh>(null),cylinders=useRef<THREE.InstancedMesh>(null),cones=useRef<THREE.InstancedMesh>(null),glows=useRef<THREE.InstancedMesh>(null)
 const invalidate=useThree(state=>state.invalidate)
 const played=useRef(new Set<string>()),dummy=useMemo(()=>new THREE.Object3D(),[])
 const groups=useMemo(()=>{const g:{box:Packed[];cylinder:Packed[];cone:Packed[];glow:Packed[]}={box:[],cylinder:[],cone:[],glow:[]};items.forEach(owner=>buildParts(owner.kind,owner.color).forEach(p=>g[p.glow?'glow':p.shape].push({...p,owner})));return g},[items])
 const refs={box:boxes,cylinder:cylinders,cone:cones,glow:glows}
 useLayoutEffect(()=>{for(const type of ['box','cylinder','cone','glow'] as const){const mesh=refs[type].current!;groups[type].forEach((p,i)=>mesh.setColorAt(i,new THREE.Color(p.color)));if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}},[groups])
 useFrame(()=>{const now=performance.now();let animating=false;for(const type of ['box','cylinder','cone','glow'] as const){const mesh=refs[type].current!;groups[type].forEach((p,i)=>{const age=(now-p.owner.placedAt)/1000;const t=Math.max(0,Math.min(1,age/.52));if(t<1)animating=true;const fall=t<.75?7*Math.pow(1-t/.75,2):-.1*Math.sin((t-.75)/.25*Math.PI);if(t>=.75&&!played.current.has(p.owner.id)){played.current.add(p.owner.id);if(age<1)playBrickSnap((p.owner.x+p.owner.z)%5)}dummy.position.set(p.owner.x+p.p[0],p.owner.y+p.p[1]+fall,p.owner.z+p.p[2]);dummy.scale.set(...p.s);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});mesh.instanceMatrix.needsUpdate=true}if(animating)invalidate()})
 const event=(e:ThreeEvent<PointerEvent|MouseEvent>,place=false)=>{if(e.instanceId===undefined)return;const type=e.object.userData.batch as keyof typeof groups;const p=groups[type][e.instanceId];if(!p)return;e.stopPropagation();if(place&&'delta'in e&&Number(e.delta)<5)onPlace(p.owner.x,p.owner.z);else if(!place)onHover(p.owner.x,p.owner.z)}
 return <>{(['box','cylinder','cone','glow'] as const).map(type=><instancedMesh key={`${type}-${groups[type].length}`} ref={refs[type]} args={[geometry[type==='glow'?'box':type],undefined,Math.max(1,groups[type].length)]} count={groups[type].length} castShadow receiveShadow frustumCulled={false} userData={{batch:type}} onPointerMove={e=>event(e)} onClick={e=>event(e,true)}>{type==='glow'?<meshStandardMaterial roughness={.25} emissive={night?'#ffc45d':'#493a16'} emissiveIntensity={night?1.8:.12}/>:<meshStandardMaterial roughness={.25} metalness={.05}/>}</instancedMesh>)}</>
}
function Studs(){const ref=useRef<THREE.InstancedMesh>(null);useLayoutEffect(()=>{const d=new THREE.Object3D();for(let x=0;x<12;x++)for(let z=0;z<12;z++){const i=x*12+z;d.position.set(x-5.5,.04,z-5.5);d.scale.set(.33,.10,.33);d.updateMatrix();ref.current!.setMatrixAt(i,d.matrix);ref.current!.setColorAt(i,new THREE.Color(z===5||z===6?'#91d0de':'#a9ca98'))}ref.current!.instanceMatrix.needsUpdate=true;ref.current!.instanceColor!.needsUpdate=true},[]);return <instancedMesh ref={ref} args={[geometry.cylinder,undefined,144]} receiveShadow><meshStandardMaterial roughness={.25} metalness={.05}/></instancedMesh>}
export default function CityScene({items,night,selected,color,onPlace}:{items:Placement[];night:boolean;selected:ModuleKind;color:string;onPlace:(x:number,z:number)=>void}){
 const [hover,setHover]=useState<{x:number;z:number}|null>(null)
 const top=hover?items.filter(i=>i.x===hover.x&&i.z===hover.z).reduce((a,b)=>Math.max(a,b.y+moduleInfo(b.kind).height),.13):.13
 const height=moduleInfo(selected).height
 const snap=(v:number)=>Math.max(-5,Math.min(5,Math.floor((v+6)/2)*2-5))
 return <Canvas shadows frameloop="demand" dpr={[1,1.25]} camera={{position:[15,12,17],fov:37}} gl={{antialias:true,powerPreference:'high-performance'}} onCreated={({gl})=>{gl.setClearColor(night?'#152744':'#dbeaf2');gl.domElement.setAttribute('aria-label','可旋转缩放的3D积木城市；点选底板放置组件')}}>
  <color attach="background" args={[night?'#152744':'#dbeaf2']}/><fog attach="fog" args={[night?'#152744':'#dbeaf2',30,65]}/>
  <ambientLight intensity={night?.55:1.5}/><hemisphereLight args={[night?'#91b2ed':'#f8f5dc','#859f83',night?.6:1]}/><directionalLight castShadow position={[-8,14,8]} intensity={night?.6:3.2} shadow-mapSize={[512,512]} shadow-camera-left={-13} shadow-camera-right={13} shadow-camera-top={13} shadow-camera-bottom={-13} shadow-normalBias={.04}/><directionalLight position={[10,6,-5]} intensity={night?.9:1.2} color={night?'#a8c3ff':'#e7f2ff'}/>
  <mesh position={[0,-.28,0]} receiveShadow><boxGeometry args={[12.5,.5,12.5]}/><meshStandardMaterial color="#8aad7e" roughness={.25} metalness={.05}/></mesh><Studs/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.13,0]} onPointerMove={e=>{e.stopPropagation();setHover({x:snap(e.point.x),z:snap(e.point.z)})}} onPointerOut={()=>setHover(null)} onClick={e=>{e.stopPropagation();if(e.delta<5)onPlace(snap(e.point.x),snap(e.point.z))}}><planeGeometry args={[12,12]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
  <CityBatch items={items} night={night} onHover={(x,z)=>setHover({x,z})} onPlace={onPlace}/>
  {hover&&<mesh position={[hover.x,top+height/2,hover.z]} raycast={()=>null}><boxGeometry args={[1.85,height,1.85]}/><meshStandardMaterial color="#35b77d" transparent opacity={.25} depthWrite={false}/></mesh>}
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.55,0]} receiveShadow><planeGeometry args={[200,200]}/><meshStandardMaterial color={night?'#182a44':'#dbeaf2'} roughness={1}/></mesh>
  <OrbitControls makeDefault target={[0,.7,0]} minDistance={10} maxDistance={32} maxPolarAngle={Math.PI/2.1} enableDamping dampingFactor={.08} minPolarAngle={.15}/>
 </Canvas>
}
