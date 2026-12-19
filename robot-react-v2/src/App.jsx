import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const keysMap={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'};
function makeRobot() {
  const root=new THREE.Group();
  const material=(color,metalness=0,roughness=.4,extra={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,...extra});
  const enamel=material('#e7ecea',.24,.33);
  const cream=material('#f5f5f0',.1,.31);
  const dark=material('#12202b',.46,.4);
  const rubber=material('#11161b',.02,.88);
  const tread=material('#202930',.03,.74);
  const graphite=material('#394b57',.55,.42);
  const aluminium=material('#9aaab2',.68,.3);
  const glass=material('#071d28',.4,.18);
  const cyan=material('#6afbe8',.15,.24,{emissive:'#24fce1',emissiveIntensity:1.65});
  const cyanDim=material('#286c70',.36,.32,{emissive:'#1a8178',emissiveIntensity:.52});
  const white=material('#d4e3ed',.15,.52);
  const orange=material('#f3a75a',.15,.4,{emissive:'#df7224',emissiveIntensity:.35});
  const mesh=(parent,geo,mat,pos=[0,0,0],rot=[0,0,0],shadow=true)=>{
    const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.rotation.set(...rot);m.castShadow=shadow;m.receiveShadow=shadow;parent.add(m);return m;
  };
  const box=(p,size,r,mat,pos,rot,shadow=true)=>mesh(p,new RoundedBoxGeometry(...size,4,r),mat,pos,rot,shadow);
  const cyl=(p,rt,rb,h,mat,pos,rot,segments=48)=>mesh(p,new THREE.CylinderGeometry(rt,rb,h,segments),mat,pos,rot);
  const sphere=(p,r,mat,pos,scale=[1,1,1])=>{const m=mesh(p,new THREE.SphereGeometry(r,32,20),mat,pos);m.scale.set(...scale);return m;};
  const wheels=[];
  const ax=Math.PI/2;
  // Chassis and suspension
  box(root,[1.48,.31,1.97],.13,dark,[0,.48,-.04]);
  box(root,[1.33,.10,1.82],.04,graphite,[0,.3,-.04]);
  for(const z of [-.69,.69]) {
    cyl(root,.075,.075,1.95,aluminium,[0,.45,z],[0,0,ax]);
    for(const side of [-1,1]) {
      const wheel=new THREE.Group();wheel.position.set(side*.89,.43,z);root.add(wheel);wheels.push(wheel);
      cyl(wheel,.43,.43,.32,rubber,[0,0,0],[0,0,ax],64);
      const rim=new THREE.Group();rim.position.x=side*.173;wheel.add(rim);
      cyl(rim,.314,.314,.035,graphite,[0,0,0],[0,0,ax]);
      cyl(rim,.277,.277,.045,aluminium,[side*.018,0,0],[0,0,ax]);
      cyl(rim,.231,.231,.047,dark,[side*.044,0,0],[0,0,ax]);
      for(let i=0;i<6;i++) {
        const a=i*Math.PI/3;
        const spoke=box(rim,[.045,.154,.063],.016,aluminium,[side*.078,Math.cos(a)*.16,Math.sin(a)*.16],[a,0,0]);
      }
      cyl(rim,.104,.104,.055,aluminium,[side*.081,0,0],[0,0,ax]);
      cyl(rim,.067,.067,.06,cyanDim,[side*.112,0,0],[0,0,ax]);
      for(let i=0;i<20;i++){
        const a=i*2*Math.PI/20;
        box(wheel,[.294,.035,.082],.01,tread,[0,Math.cos(a)*.425,Math.sin(a)*.425],[a,0,0]);
      }
    }
  }
  // Rounded shell and fenders
  box(root,[1.55,.67,1.82],.18,enamel,[0,.88,-.04]);
  box(root,[1.40,.14,1.64],.065,cream,[0,1.235,-.04]);
  for(const side of [-1,1]){
    box(root,[.086,.40,1.29],.035,graphite,[side*.779,.88,-.04]);
    box(root,[.09,.078,.65],.035,cyanDim,[side*.82,.99,.1]);
    for (let i=0;i<4;i++) box(root,[.093,.035,.12],.01,dark,[side*.826,.79,-.34-i*.145]);
    for(const z of [-.69,.69]) box(root,[.42,.16,.97],.08,enamel,[side*.83,.88,z]);
  }
  // Front bumper and sensor assembly
  box(root,[1.48,.24,.22],.10,dark,[0,.58,.99]);
  box(root,[1.10,.11,.085],.042,graphite,[0,.58,1.112]);
  box(root,[.90,.21,.065],.085,dark,[0,.94,.891]);
  box(root,[.78,.145,.033],.06,glass,[0,.94,.936]);
  for(const x of [-.28,.28])box(root,[.14,.055,.02],.018,cyan,[x,.94,.96]);
  cyl(root,.07,.07,.026,aluminium,[0,.94,.961],[ax,0,0]);
  cyl(root,.046,.046,.028,glass,[0,.94,.98],[ax,0,0]);
  for(const s of [-1,1])box(root,[.20,.09,.03],.035,white,[s*.58,.77,.917]);
  // Back lights and cooling panel
  box(root,[1.22,.24,.09],.07,graphite,[0,.79,-.96]);
  for(const s of [-1,1])box(root,[.18,.07,.03],.027,orange,[s*.44,.81,-1.016]);
  for(let i=0;i<5;i++) box(root,[.11,.04,.03],.01,dark,[-.28+i*.14,.76,-1.017]);
  // Pivoting camera head
  cyl(root,.25,.29,.14,graphite,[0,1.35,.12],[0,0,0]);
  cyl(root,.20,.20,.14,aluminium,[0,1.47,.12],[0,0,0]);
  const head=new THREE.Group();head.position.set(0,1.69,.18);root.add(head);
  box(head,[1.22,.52,.62],.16,enamel,[0,0,0]);
  box(head,[1.055,.369,.08],.12,graphite,[0,.015,.318]);
  box(head,[.965,.292,.06],.10,glass,[0,.015,.367]);
  const eyes=[];
  for(const x of [-.255,.255]){
    eyes.push(box(head,[.235,.094,.03],.043,cyan,[x,.025,.406]));
    box(head,[.145,.025,.012],.012,white,[x,.044,.424]);
  }
  const mouth=box(head,[.18,.027,.022],.011,cyanDim.clone(),[0,-.09,.407]);
  cyl(head,.072,.072,.055,aluminium,[0,.005,.395],[ax,0,0]);
  cyl(head,.047,.047,.061,glass,[0,.005,.43],[ax,0,0]);
  sphere(head,.018,cyanDim,[.012,.017,.468]);
  for(const side of [-1,1]) {
    cyl(head,.105,.105,.07,graphite,[side*.62,-.02,0],[0,0,ax]);
    cyl(head,.063,.063,.08,aluminium,[side*.662,-.02,0],[0,0,ax]);
  }
  box(head,[.33,.049,.17],.022,cyanDim,[0,.278,-.08]);
  // Small vents, panel seams, and fasteners
  for(let i=0;i<4;i++)box(root,[.12,.025,.026],.009,graphite,[-.24+i*.16,1.308,-.55]);
  for(const x of [-.52,.52])for(const z of [-.64,.61])cyl(root,.027,.027,.018,aluminium,[x,1.315,z],[0,0,0],20);
  // Merge static shapes by material; wheel and head groups remain independently animated.
  function compact(group,deep=false,exclude=[]) {
    group.updateWorldMatrix(true,true);
    const inv=group.matrixWorld.clone().invert(), sets=new Map();
    const collect=o=>{
      if(!o.isMesh||exclude.includes(o))return;
      const id=o.material.uuid;
      if(!sets.has(id))sets.set(id,[]);
      sets.get(id).push(o);
    };
    if(deep)group.traverse(collect);else group.children.forEach(collect);
    for(const items of sets.values()){
      if(items.length<2)continue;
      const copies=items.map(o=>{
        const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
        g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
        return g;
      });
      const combined=mergeGeometries(copies,false);
      copies.forEach(g=>g.dispose());
      if(!combined)continue;
      const m=new THREE.Mesh(combined,items[0].material);m.castShadow=true;m.receiveShadow=true;
      items.forEach(o=>{o.removeFromParent();o.geometry.dispose();});
      group.add(m);
    }
  }
  compact(root);wheels.forEach(w=>compact(w,true));compact(head,false,[...eyes,mouth]);
  return {root,wheels,head,eyes,mouth};
}

export default function App() {
  const host=useRef(null),bubbleRef=useRef(null);
  const [failed,setFailed]=useState(false),[speech,setSpeech]=useState('');
  useEffect(()=>{
    const element=host.current; if(!element)return;
    let renderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch(_){setFailed(true);return;}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));renderer.setClearColor(0x000000,0);
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.17;
    element.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('role','img');renderer.domElement.setAttribute('aria-label','3D 로봇. WASD 또는 방향키로 주행, 마우스로 회전 및 확대. 로봇을 클릭하거나 T를 누르면 말합니다.');
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(34,1,.05,100);
    camera.position.set(4.85,3.47,7.25);
    const controls=new OrbitControls(camera,renderer.domElement);
    controls.target.set(0,.90,0);controls.enableDamping=true;controls.dampingFactor=.085;controls.enablePan=false;
    controls.minDistance=3.6;controls.maxDistance=16;controls.minPolarAngle=.32;controls.maxPolarAngle=Math.PI*.475;controls.update();
    const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();const env=pmrem.fromScene(room,.04);scene.environment=env.texture;scene.environmentIntensity=.82;room.dispose();pmrem.dispose();
    scene.add(new THREE.HemisphereLight(0xe6f5ff,0x253746,2.2));
    const keyLight=new THREE.DirectionalLight(0xfff5df,3.7);keyLight.position.set(-3.8,6.5,4.7);keyLight.castShadow=true;
    keyLight.shadow.mapSize.set(1024,1024);keyLight.shadow.camera.left=-11;keyLight.shadow.camera.right=11;keyLight.shadow.camera.top=11;keyLight.shadow.camera.bottom=-11;keyLight.shadow.camera.near=.5;keyLight.shadow.camera.far=30;keyLight.shadow.normalBias=.035;keyLight.shadow.bias=-.0002;scene.add(keyLight,keyLight.target);
    const fill=new THREE.DirectionalLight(0x7bd8ff,2.2);fill.position.set(4,3.1,-3);scene.add(fill);
    const front=new THREE.DirectionalLight(0xb1d5f8,.82);front.position.set(1,2,6);scene.add(front);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(180,180),new THREE.ShadowMaterial({color:0x030813,opacity:.29}));
    floor.rotation.x=-Math.PI/2;floor.position.y=-.012;floor.receiveShadow=true;scene.add(floor);
    // Contact shadow, soft at the perimeter, without adding any visible scene objects.
    const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;
    const sctx=shadowCanvas.getContext('2d');const grad=sctx.createRadialGradient(64,64,0,64,64,64);
    grad.addColorStop(0,'rgba(0,0,0,0.53)');grad.addColorStop(.43,'rgba(0,0,0,0.33)');grad.addColorStop(1,'rgba(0,0,0,0)');
    sctx.fillStyle=grad;sctx.fillRect(0,0,128,128);
    const shadowTexture=new THREE.CanvasTexture(shadowCanvas);
    const contact=new THREE.Mesh(new THREE.PlaneGeometry(3.9,4.3),new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false}));contact.rotation.x=-Math.PI/2;contact.position.y=-.004;scene.add(contact);
    const {root,wheels,head,eyes,mouth}=makeRobot();scene.add(root);
    const pressed=new Set();let heading=0,speed=0,headYaw=0,request=0,last=performance.now(),blinkingUntil=0,nextBlink=last+4600;
    const phrases=['안녕! 오늘도 잘 부탁해.','나는 움직이는 작은 로봇이야!','준비 완료! 같이 달려 보자.','좋아! 어디로 갈까?','여기 있어. 언제든 불러 줘!'];
    let phraseIndex=0,speechUntil=0,speechStart=0,activeUtterance=null;
    const projected=new THREE.Vector3(),raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
    let clickStart=null;
    const say=()=>{
      const phrase=phrases[phraseIndex++%phrases.length];speechStart=performance.now();speechUntil=speechStart+Math.max(4200,phrase.length*100);setSpeech(phrase);
      if('speechSynthesis' in window&&'SpeechSynthesisUtterance' in window){
        try{
          window.speechSynthesis.cancel();
          const utterance=new SpeechSynthesisUtterance(phrase);utterance.lang='ko-KR';utterance.rate=.96;utterance.pitch=1.12;utterance.volume=.9;
          const voice=window.speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('ko'));
          if(voice)utterance.voice=voice;
          activeUtterance=utterance;utterance.onend=()=>{if(activeUtterance===utterance)activeUtterance=null;};
          utterance.onerror=()=>{if(activeUtterance===utterance)activeUtterance=null;};
          window.speechSynthesis.speak(utterance);
        }catch(_){activeUtterance=null;}
      }
    };
    const down=e=>{if(e.button===0)clickStart={x:e.clientX,y:e.clientY,id:e.pointerId};};
    const up=e=>{
      const start=clickStart;clickStart=null;
      if(!start||start.id!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)>6)return;
      const rect=renderer.domElement.getBoundingClientRect();
      pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);
      raycaster.setFromCamera(pointer,camera);
      if(raycaster.intersectObject(root,true).length)say();
    };
    const cancelClick=()=>{clickStart=null;};
    renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',cancelClick);
    const command=(raw,down)=>{
      const k=keysMap[raw]??raw.toLowerCase();
      if(k===' '){if(down){pressed.clear();speed=0;}return true;}
      if(k==='t'){if(down)say();return true;}
      if(k==='r'){if(down){pressed.clear();root.position.set(0,0,0);heading=0;speed=0;renderer.shadowMap.needsUpdate=true;const diff=new THREE.Vector3().subVectors(new THREE.Vector3(0,.9,0),controls.target);camera.position.add(diff);controls.target.set(0,.9,0);}return true;}
      if(!['w','a','s','d'].includes(k))return false;
      if(down)pressed.add(k);else pressed.delete(k);return true;
    };
    const keydown=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.repeat){if(keysMap[e.key]||['w','a','s','d',' ','r','t'].includes(e.key.toLowerCase()))e.preventDefault();return;}if(command(e.key,true))e.preventDefault();};
    const keyup=e=>{if(command(e.key,false))e.preventDefault();};
    const stop=()=>{pressed.clear();speed=0;};
    const hidden=()=>{if(document.hidden)stop();};
    window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',stop);document.addEventListener('visibilitychange',hidden);
    const size=()=>{const w=element.clientWidth,h=element.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};
    const observer=new ResizeObserver(size);observer.observe(element);size();
    const state=()=>{element.dataset.x=root.position.x.toFixed(3);element.dataset.z=root.position.z.toFixed(3);element.dataset.heading=heading.toFixed(3);element.dataset.speed=speed.toFixed(3);element.dataset.targetX=controls.target.x.toFixed(3);element.dataset.targetZ=controls.target.z.toFixed(3);};
    const tick=now=>{
      const dt=Math.min((now-last)/1000,.12);last=now;
      const move=Number(pressed.has('w'))-Number(pressed.has('s'));
      const turn=Number(pressed.has('a'))-Number(pressed.has('d'));
      heading+=turn*dt*1.72;root.rotation.y=heading;
      const desired=move*2.7;speed=THREE.MathUtils.lerp(speed,desired,1-Math.exp(-dt*11));if(!move&&Math.abs(speed)<.015)speed=0;
      const dx=Math.sin(heading)*speed*dt,dz=Math.cos(heading)*speed*dt;root.position.x+=dx;root.position.z+=dz;
      for(let i=0;i<wheels.length;i++){const side=i%2===0?-1:1;wheels[i].rotation.x+=(speed-side*turn*.67)*dt/.43;}
      headYaw=THREE.MathUtils.lerp(headYaw,turn*.18,1-Math.exp(-dt*4.5));head.rotation.y=headYaw;
      const talking=now<speechUntil;
      head.rotation.x=THREE.MathUtils.lerp(head.rotation.x,talking?Math.sin((now-speechStart)*.009)*.055:0,1-Math.exp(-dt*9));
      mouth.scale.y=talking?1.3+.6*Math.sin((now-speechStart)*.026):.75;mouth.material.emissiveIntensity=talking?1.8:.45;
      if(speechUntil&&!talking){speechUntil=0;setSpeech('');}
      if(now>nextBlink){blinkingUntil=now+130;nextBlink=now+4600;}
      for(const eye of eyes)eye.scale.y=now<blinkingUntil?.12:1;
      contact.position.x=root.position.x;contact.position.z=root.position.z;
      floor.position.x=root.position.x;floor.position.z=root.position.z;
      keyLight.position.set(root.position.x-3.8,6.5,root.position.z+4.7);keyLight.target.position.set(root.position.x,0,root.position.z);
      // A wide camera dead zone keeps the robot's actual on-screen travel visible.
      // Smoothly follow only as it approaches the edge; the world itself has no artificial boundary.
      const delta=new THREE.Vector3(root.position.x-controls.target.x,0,root.position.z-controls.target.z);
      const radius=THREE.MathUtils.clamp(camera.position.distanceTo(controls.target)*.31,.8,3.0);
      const len=delta.length();
      if(len>radius){const shift=delta.multiplyScalar((len-radius)/len*(1-Math.exp(-dt*5.5)));camera.position.add(shift);controls.target.add(shift);}
      if(Math.abs(speed)>.015||turn)renderer.shadowMap.needsUpdate=true;controls.update();renderer.render(scene,camera);
      if(talking&&bubbleRef.current){
        projected.set(0,2.18,.17).applyMatrix4(root.matrixWorld).project(camera);
        const w=element.clientWidth,h=element.clientHeight,half=bubbleRef.current.offsetWidth/2+12;
        const x=THREE.MathUtils.clamp((projected.x*.5+.5)*w,half,Math.max(half,w-half));
        const y=THREE.MathUtils.clamp((-projected.y*.5+.5)*h,74,h-18);
        bubbleRef.current.style.left=x+'px';bubbleRef.current.style.top=y+'px';
      }
      state();request=requestAnimationFrame(tick);
    };
    request=requestAnimationFrame(tick);
    return()=>{cancelAnimationFrame(request);observer.disconnect();window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',hidden);renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',cancelClick);if(activeUtterance&&'speechSynthesis' in window)window.speechSynthesis.cancel();controls.dispose();scene.traverse(obj=>{obj.geometry?.dispose();if(obj.material){const m=Array.isArray(obj.material)?obj.material:[obj.material];m.forEach(v=>v.dispose());}});env.dispose();shadowTexture.dispose();renderer.dispose();renderer.domElement.remove();};
  },[]);
  return <main ref={host} className="stage" aria-label="3D 로봇 화면">{speech&&<div ref={bubbleRef} className="speech-bubble" role="status" aria-live="polite">{speech}</div>}{failed&&<div className="fallback"><p>이 브라우저에서 3D 그래픽을 실행할 수 없습니다. Chrome 또는 Edge에서 하드웨어 가속을 켜고 다시 열어 주세요.</p></div>}</main>;
}
