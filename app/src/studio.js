'use strict';

function createStudio({toys,pointer,feedback,selectToy,redraw}){
  const $=s=>document.querySelector(s),app=$('#app');
  const ids=['tomato','osmanthus','chocolate','sakura','pudding','melon','apple','egg','seal'];
  const tools={
    hand:'按住慢慢压，拖动揉捏',
    roller:'按住上下滚动，成排压开脆壳',
    mallet:'点一下敲一次，按住连续捶打',
    star:'按住盖下五点花印，再拖动碾碎'
  };
  const colors={
    cream:['奶油格布','#f8eedc','#bc5f44','#77402f'],
    pink:['樱花波点','#f7e1e3','#b64468','#70344d'],
    mint:['薄荷亚麻','#dfede0','#337663','#264d48'],
    sky:['晴空星砂','#ddeaf9','#456baf','#2e446a'],
    oak:['蜂蜜木纹','#f1d4ae','#964d2a','#643924'],
    dusk:['暮色星河','#343450','#825aaf','#fff4ff']
  };
  const gallery=$('#gallery'),swatches=$('#themes'),buttons=new Map();
  function remember(k,v){try{localStorage.setItem('cuipi-'+k,v);}catch{}}
  function recall(k){try{return localStorage.getItem('cuipi-'+k);}catch{return null;}}
  let index=0,tool='hand';
  for(const id of ids){
    const toy=toys[id],b=document.createElement('button');
    const svg=['pudding','melon','sakura'].includes(id);
    b.innerHTML=(svg?'<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#pic-'+id+'"/></svg>':
      '<img alt="" draggable="false" src="../assets/thumbnails/'+id+'.png">')+'<span>'+toy.name+'</span>';
    b.style.setProperty('--swatch',toy.background);b.title=toy.help;
    b.addEventListener('click',()=>{if(ids[index]!==id){feedback.unlock();selectToy(id);feedback.pick();}});
    gallery.append(b);buttons.set(id,b);
  }
  function pickTool(name){
    tool=name;pointer.selectTool(name);remember('tool',name);app.dataset.tool=name;
    for(const b of $('#tools').children)b.setAttribute('aria-pressed',String(b.dataset.tool===name));
    $('#toolHint').textContent=tools[name];
  }
  for(const b of $('#tools').children){
    b.title=tools[b.dataset.tool];
    b.addEventListener('click',()=>{feedback.unlock();pickTool(b.dataset.tool);feedback.pick();});
  }
  function desk(name,init=false){
    const [,bg,accent,ink]=colors[name];window.cuipiDesk=bg;
    app.dataset.desk=name;
    for(const [k,v] of Object.entries({bg,accent,ink}))app.style.setProperty('--'+k,v);
    for(const b of swatches.children)b.setAttribute('aria-pressed',String(b.dataset.desk===name));
    remember('desk',name);if(!init)redraw();
  }
  for(const [id,[title,bg]] of Object.entries(colors)){
    const b=document.createElement('button');b.dataset.desk=id;b.style.setProperty('--tile',bg);
    b.innerHTML='<i></i><span>'+title+'</span>';b.onclick=()=>desk(id);swatches.append(b);
  }
  const panels=[[$('#deskBtn'),$('#desks')],[$('#tuneBtn'),$('#tuner')]];
  let opener=null;
  function toggle(target=null){
    opener=null;
    for(const [b,p] of panels){
      p.hidden=p!==target;b.setAttribute('aria-expanded',String(!p.hidden));
      if(!p.hidden)opener=b;
    }
  }
  for(const [b,p] of panels){
    b.onclick=()=>toggle(p.hidden?p:null);
    p.querySelector('[data-close]').onclick=()=>{toggle();b.focus();};
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&opener){const b=opener;toggle();b.focus();}
  });
  document.addEventListener('pointerdown',e=>{
    if(opener&&!e.target.closest('.popover,#deskBtn,#tuneBtn'))toggle();
  },true);
  const step=n=>{feedback.unlock();selectToy(ids[(index+n+ids.length)%ids.length]);feedback.pick();};
  $('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
  const chosenDesk=recall('desk'),chosenTool=recall('tool');
  desk(Object.hasOwn(colors,chosenDesk)?chosenDesk:'cream',true);
  pickTool(Object.hasOwn(tools,chosenTool)?chosenTool:'hand');
  function show(id){
    index=ids.indexOf(id);feedback.material(id);
    for(const [key,b] of buttons)b.setAttribute('aria-pressed',String(key===id));
    const selected=buttons.get(id);
    if(gallery.scrollWidth>gallery.clientWidth)gallery.scrollLeft=selected.offsetLeft+(selected.offsetWidth-gallery.clientWidth)/2;
    if(gallery.scrollHeight>gallery.clientHeight)gallery.scrollTop=selected.offsetTop+(selected.offsetHeight-gallery.clientHeight)/2;
    $('#serial').textContent=String(index+1).padStart(2,'0')+'  /  '+String(ids.length).padStart(2,'0');
    $('#help').textContent=toys[id].help;
    $('#loadingToy').hidden=id!=='osmanthus';$('#loadingToy').textContent='正在装入桂花酿…';
  }
  return {show};
}
