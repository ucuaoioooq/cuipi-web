'use strict';

// Each mould has its own recipe. Only expose settings its solver can apply.
function readFeel() {
  return typeof window!=='undefined' && window.CUIPI_TUNE || {viscosity:1,fill:1,crisp:1,hard:1,depth:1,shatter:1};
}
const FeelBook=(()=>{
  const controls={
    viscosity:['液体稠度',.45,2.5,.05,'清爽易流动','黏稠慢流动'],
    fill:['填充量',.65,1.35,.05,'少 · 薄','多 · 鼓起'],
    crisp:['脆度',.2,4,.05,'耐揉','容易裂'],
    hard:['硬度',.2,4,.05,'柔软','坚硬'],
    shatter:['破碎范围',.3,3,.05,'局部','大片'],
    depth:['按压深度',.3,1.8,.05,'轻浅','深压'],
    plastic:['塑性',0,3,.05,'回弹','保留形状'],
    volume:['体积保持',0,1.6,.05,'压扁','向外鼓起'],
    pieces:['壳片数量',8,300,1,'大块','细碎'],
    gap:['断面缝隙',.002,.03,.001,'紧密','分明']
  };
  const basic={viscosity:1,fill:1,crisp:1,hard:1,shatter:1,depth:1,plastic:1,volume:1,pieces:100,gap:.011};
  const recipes={
    tomato:{viscosity:.8},chocolate:{viscosity:1.7,crisp:1.1,hard:1.1,pieces:84},
    apple:{viscosity:1.15},egg:{viscosity:.85,crisp:1.05},
    seal:{viscosity:1.55,hard:.95,plastic:1.15},
    osmanthus:{viscosity:1.2,fill:1.05},
    sakura:{viscosity:1.4,fill:1.1,hard:.85,crisp:1.1,pieces:128,plastic:1.1},
    pudding:{viscosity:1.85,fill:1.15,crisp:1.25,pieces:76,volume:1.05},
    melon:{viscosity:.6,fill:.95,hard:1.15,crisp:1.25,shatter:1.25,pieces:145}
  };
  const memory=new Map();
  let current='tomato';
  function load(id){
    current=id;
    const defaults={...basic,...recipes[id]};
    let saved=memory.get(id);
    if(!saved)try{saved=JSON.parse(localStorage.getItem('cuipi-feel-2-'+id));}catch{}
    const tune={...defaults};
    for(const k of Object.keys(controls)){
      const v=saved?.[k], [,lo,hi]=controls[k];
      if(Number.isFinite(v)&&v>=lo&&v<=hi)tune[k]=v;
    }
    memory.set(id,tune);window.CUIPI_TUNE=tune;window.CUIPI_TUNE_DEFAULTS=defaults;
  }
  function save(){try{localStorage.setItem('cuipi-feel-2-'+current,JSON.stringify(readFeel()));}catch{}}
  function reset(){Object.assign(readFeel(),window.CUIPI_TUNE_DEFAULTS);save();}
  function keys(){
    const all=Object.keys(controls);
    if(['osmanthus','egg','apple'].includes(current))return all.slice(0,6);
    return all;
  }
  if(typeof window!=='undefined'){
    window.cuipiTune=readFeel;window.cuipiResetTune=reset;
    window.CUIPI_STATS={cracked:0,total:0,crushed:0,pieces:0};
    load(current);
  }
  return {load,save,reset,keys,controls};
})();
