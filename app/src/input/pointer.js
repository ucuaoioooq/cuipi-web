'use strict';

// 鼠标、触摸和键盘都向玩具提供同一种按压数据。
function createPressContact(THREE) {
  return {
    r:0.2, p:0, depth:0, excess:0, integrity:1, squish:0,
    c:new THREE.Vector3(), cp:new THREE.Vector3(), contact:new THREE.Vector3(),
    dir:new THREE.Vector3(0,0,-1), vel:new THREE.Vector3()
  };
}

function createPointerInput({THREE, camera, canvas, fingers, getModel, soft, feedback, nextId}) {
  const {clamp}=THREE.MathUtils;
  const ringsEl=document.querySelector('#rings');
  const ray=new THREE.Raycaster(), ndc=new THREE.Vector2(), tmpV=new THREE.Vector3();
  const leftPoint=new THREE.Vector3(), rightPoint=new THREE.Vector3();
  let stretchPair = null;
  let tool='hand';
  const cursor=document.querySelector('#toolCursor'),groups=new Map();
  // Offsets are fractions of the shorter side of the playing area. Each pad is raycast separately.
  const pads={
    hand:[[0,0]],
    roller:[[-.146,0],[-.073,0],[0,0],[.073,0],[.146,0]],
    mallet:[[0,0]],
    star:Array.from({length:5},(_,i)=>[.078*Math.sin(i*2*Math.PI/5),-.078*Math.cos(i*2*Math.PI/5)])
  };
  function selectTool(name){
    clear();tool=name;canvas.dataset.tool=tool;
    cursor.hidden=true;cursor.dataset.tool=tool;
    cursor.querySelector('use').setAttribute('href','#art-'+tool);
  }
  function locate(e){
    if(tool==='hand'||(e.pointerType==='touch'&&!e.buttons))return;
    const r=canvas.getBoundingClientRect(),side=Math.min(r.width,r.height);
    cursor.style.left=(e.clientX-r.left)+'px';cursor.style.top=(e.clientY-r.top)+'px';
    cursor.style.width=side*({roller:.53,mallet:.32,star:.32}[tool])+'px';
    cursor.hidden=false;
  }
  function strike(group){
    feedback.tool(group.name);
    if(group.name==='mallet'||group.name==='star'){
      cursor.classList.remove('hit');void cursor.offsetWidth;cursor.classList.add('hit');
    }
  }
  function addGroup(id,e,forced){
    if(groups.get(id)?.released)finish(id);
    if(groups.has(id)||fingers.size>=6)return;
    const g={id,name:tool,time:0,beat:0,released:false,keys:[],touch:e?.pointerType==='touch'};
    for(const [x,y] of pads[tool]){
      if(fingers.size>=6)break;
      const f=makeFinger(e,forced,x,y);if(!f)continue;
      f.group=g;f.touch=g.touch&&tool==='hand';
      const key=g.keys.length?id+'-'+g.keys.length:id;g.keys.push(key);fingers.set(key,f);
    }
    if(!g.keys.length)return;
    groups.set(id,g);strike(g);cursor.classList.add('held');
    return fingers.get(id);
  }
  function finish(id){
    const g=groups.get(id);if(!g)return;
    for(const key of g.keys)dropFinger(key);
    groups.delete(id);
    if(!groups.size){
      cursor.classList.remove('held');
      if(g.touch)cursor.hidden=true;
    }
  }
  function lift(id){
    const g=groups.get(id);if(!g)return;
    // A short tap must survive until the next simulation step.
    g.released=true;
    if(g.time>=({hand:0,mallet:.175,roller:.105,star:.22}[g.name]))finish(id);
  }

  function pointOnContactPlane(f, point) {
    const rr=rayFor(f);
    return rr.at((f.sqTop-rr.origin.z)/rr.direction.z,point);
  }
  function trackMouseStretch(f) {
    const {model,fixed,onLeft}=f.mousePull;
    const moving=pointOnContactPlane(f,leftPoint);
    model.trackStretch('mouse',onLeft?moving:fixed,onLeft?fixed:moving);
  }
  function trackTouchStretch() {
    if (!stretchPair) return;
    const {left,right,model}=stretchPair;
    if (right.sx-left.sx <= 4) {
      model.endStretch('touch');
      stretchPair = null;
      return;
    }
    // Use the contact plane at pickup so the finger staying still anchors that side.
    pointOnContactPlane(left,leftPoint); pointOnContactPlane(right,rightPoint);
    model.trackStretch('touch',leftPoint,rightPoint);
    if(model.stretching && model.stretchSource==='touch')left.pullGrip=right.pullGrip=true;
  }
  function pairTouches() {
    stretchPair?.model.endStretch('touch');
    stretchPair = null;
    const model=getModel();
    if (!model.trackStretch) return;
    const touches = [...fingers.values()].filter(f => f.touch).sort((a,b) => a.sx - b.sx);
    if (touches.length !== 2) return;
    const [left, right] = touches;
    if (!left.tableBody || !right.tableBody) return;
    stretchPair = {left,right,model};
    trackTouchStretch();
  }
  function setNDC(f,e){
    const r=canvas.getBoundingClientRect();
    const scale=Math.min(r.width,r.height);
    f.sx=e.clientX-r.left+f.ox*scale;f.sy=e.clientY-r.top+f.oy*scale;
    f.nx=(f.sx/r.width)*2-1;f.ny=-(f.sy/r.height)*2+1;
    const w=e.width||0,h=e.height||0;f.area=w*h;
    f.penPressure=e.pointerType==='pen'?e.pressure:0;
  }
  function rayFor(f){ndc.set(f.nx,f.ny);ray.setFromCamera(ndc,camera);return ray.ray;}

  function makeFinger(e,forced,ox=0,oy=0) {
    const f=Object.assign(createPressContact(THREE), {pid:nextId(),sx:0,sy:0,area:0,hold:0,boost:0});
    f.ox=ox;f.oy=oy;
    f.r={hand:.2,roller:.165,mallet:.34,star:.114}[tool];
    f.patch={hand:1,roller:.156,mallet:.80,star:.088}[tool];
    f.spread={hand:1,roller:.58,mallet:2.4,star:.37}[tool];
    f.strike=tool==='mallet'||tool==='star';
    if(forced){
      const r=canvas.getBoundingClientRect(),scale=Math.min(r.width,r.height);
      f.sx=(forced[0]+1)*.5*r.width+ox*scale;f.sy=(1-forced[1])*.5*r.height+oy*scale;
      f.nx=2*f.sx/r.width-1;f.ny=1-2*f.sy/r.height;
    }else setNDC(f,e);
    const rr=rayFor(f),model=getModel();
    if (model===soft) {
      if (!soft.beginPointer(f,ray)) return null;
    } else {
      const hit=model.hit(ray);
      if (!hit) return null;
      f.tableBody=hit.body;
      f.sqx=hit.point.x; f.sqy=hit.point.y; f.sqTop=hit.point.z;
      f.c.copy(hit.point); f.dir.copy(rr.direction);
    }
    f.cp.copy(f.c); f.area0=f.area;
    f.ring=document.createElement('div'); f.ring.className='ring '+tool; ringsEl.appendChild(f.ring);
    return f;
  }
  function dropFinger(id) {
    const f=fingers.get(id);
    if (!f) return;
    if (f.touch) feedback.touchEnded();
    if (f.mousePull) f.mousePull.model.endStretch('mouse');
    f.ring?.remove();
    fingers.delete(id);
    if (f.touch) pairTouches();
  }
  function update(dt) {
    trackTouchStretch();
    for(const g of groups.values()){
      if(g.released){lift(g.id);if(!groups.has(g.id))continue;}
      g.time+=dt;
      if(g.name==='mallet'&&Math.floor(g.time/.43)>g.beat){g.beat++;strike(g);}
    }
    for(const f of fingers.values()){
      if(f.virt)continue;
      if(f.mousePull)trackMouseStretch(f);
      const g=f.group;
      if(g?.name==='mallet'){
        const t=g.time% .43;
        f.toolForce=t<.145?1:Math.max(0,1-(t-.145)/.129);
      }else if(g?.name==='roller')f.toolForce=Math.min(.84,.39+g.time*2.7);
      else if(g?.name==='star')f.toolForce=Math.min(.98,.32+g.time*3.9);
      f.cp.copy(f.c);
      const rr=rayFor(f);
      if(f.tableBody){
        f.hold+=dt;
        const ramp=clamp(f.hold/0.88,0,1);
        f.p=f.toolForce??Math.max(ramp*ramp*(3-2*ramp),f.penPressure||0);
        const t=(f.sqTop-rr.origin.z)/rr.direction.z;
        f.sqx=rr.origin.x+rr.direction.x*t;f.sqy=rr.origin.y+rr.direction.y*t;
        f.depth=f.p*0.16;f.c.set(f.sqx,f.sqy,f.sqTop-f.depth);
      } else {
        soft.advancePointer(f,rr,dt);
      }
      f.vel.copy(f.c).sub(f.cp).divideScalar(Math.max(dt,1e-3));
      const scale=0.75+f.p*0.55;
      f.ring.style.transform='translate('+f.sx.toFixed(1)+'px,'+f.sy.toFixed(1)+'px) scale('+scale.toFixed(3)+')';
      f.ring.style.opacity=(0.25+0.45*f.p).toFixed(2);
    }
  }
  canvas.addEventListener('pointerdown',e=>{
    feedback.unlock();
    if(fingers.size>=6)return;
    if(e.pointerType==='mouse'&&e.button!==0)return;
    locate(e);
    const f=addGroup(e.pointerId,e);if(!f)return;
    const model=getModel();
    if(tool==='hand'&&e.pointerType==='mouse'&&e.shiftKey&&model.trackStretch&&!model.stretchSource){
      const bounds=model.gripBounds(),cx=(bounds.min.x+bounds.max.x)/2;
      if(Math.abs(f.sqx-cx)>(bounds.max.x-bounds.min.x)*0.12){
        f.mousePull={model,onLeft:f.sqx<cx,fixed:{x:2*cx-f.sqx,y:f.sqy}};
        f.pullGrip=true;trackMouseStretch(f);
      }
    }
    try{canvas.setPointerCapture(e.pointerId);}catch(err){}
    if (f.touch) pairTouches();
  });
  canvas.addEventListener('pointermove',e=>{
    locate(e);
    const g=groups.get(e.pointerId);
    if(g&&!g.released)for(const id of g.keys)setNDC(fingers.get(id),e);
  });
  canvas.addEventListener('pointerleave',()=>{if(!groups.size)cursor.hidden=true;});
  canvas.addEventListener('pointerup',e=>lift(e.pointerId));
  canvas.addEventListener('pointercancel',e=>finish(e.pointerId));
  canvas.addEventListener('lostpointercapture',e=>{if(!groups.get(e.pointerId)?.released)finish(e.pointerId);});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  const KEYID=-99;
  canvas.addEventListener('keydown',e=>{
    if((e.key===' '||e.key==='Enter')&&!e.repeat){
      e.preventDefault();feedback.unlock();if(fingers.has(KEYID))return;
      const model=getModel();
      if (model===soft) soft.keyboardPoint(tmpV);
      else tmpV.set(0,0,model.surfaceZ(0,0));
      tmpV.project(camera);const nx=tmpV.x,ny=tmpV.y;
      addGroup(KEYID,null,[nx,ny]);
    }
  });
  canvas.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')lift(KEYID);});
  canvas.addEventListener('blur',()=>finish(KEYID));
  function clear() {
    for(const id of groups.keys())finish(id);
    cursor.hidden=true;
  }
  window.addEventListener('blur',clear);
  return {update,clear,selectTool};
}
