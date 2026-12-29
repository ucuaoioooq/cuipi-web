'use strict';

function createTuner({rebuild,apply}){
  const $=s=>document.querySelector(s),list=$('#sliders'),status=$('#tuneStatus');
  let active='';
  function render(id,toy){
    active=id;
    $('#tuneName').textContent=toy.label||toy.name;
    const gel=id==='osmanthus', solid=['apple','chocolate','seal'].includes(id);
    status.textContent='本款单独保存到此浏览器。'+(gel?'调节时立即生效。':'标有「重塑」的项目松手后会重新生成。');
    list.replaceChildren();
    for(const key of FeelBook.keys()){
      let [name,min,max,step,low,high]=FeelBook.controls[key];
      if(key==='fill'){
        name=gel?'液体量 · 液面高度':id==='egg'?'蛋黄量 · 高度':id==='apple'?'果肉厚度':'填充量 · 厚度';
        if(solid){low='薄';high='厚';}
      }
      if(key==='viscosity'&&solid){
        name=id==='apple'?'果肉阻力':'夹心稠度';low='容易推开';high='黏厚迟缓';
      }
      const structural=key==='gap'||key==='pieces'||(key==='fill'&&!gel);
      const row=document.createElement('label');row.className='setting';
      row.innerHTML='<span>'+name+(structural?'<em>重塑</em>':'')+'</span><output></output>'+
        '<input type="range"><small>'+low+'</small><small>'+high+'</small>';
      const input=row.querySelector('input'),out=row.querySelector('output');
      input.min=min;input.max=max;input.step=step;input.value=readFeel()[key];input.name=key;
      input.setAttribute('aria-label',name);
      function paint(){
        const v=Number(input.value);
        out.textContent=key==='gap'?v.toFixed(3):key==='pieces'?v+' 块':Math.round(v*100)+'%';
        input.style.setProperty('--pct',100*(v-min)/(max-min)+'%');
        input.setAttribute('aria-valuetext',out.textContent);
      }
      function change(){
        if(active!==id)return;
        paint();readFeel()[key]=Number(input.value);FeelBook.save();
        if(structural)rebuild();else apply();
      }
      input.addEventListener('input',structural?paint:change);
      if(structural)input.addEventListener('change',change);
      paint();list.append(row);
    }
    $('#defaults').onclick=()=>{
      FeelBook.reset();
      if(gel)apply();else rebuild();
      render(id,toy);
    };
  }
  return {render};
}
