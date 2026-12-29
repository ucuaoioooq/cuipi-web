'use strict';

// Paint in longitude / latitude so the artwork stays attached to each piece of wax.
function dessertToys(){
  function glaze(g,w,h,stops){
    const bg=g.createLinearGradient(0,0,0,h);
    stops.forEach((c,i)=>bg.addColorStop(i/(stops.length-1),c));
    g.fillStyle=bg;g.fillRect(0,0,w,h);
    g.save();g.translate(w/2,h/2);g.scale(w/(2*Math.PI),h/Math.PI);
    return (x,y,rx,ry,color,angle=0)=>{
      g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);g.fill();
    };
  }
  const sugar={rough:.26,coat:.98,coatRough:.13,edgeAmt:.26,speck:.018,grain:.24,thickness:.03};
  return {
    sakura:{
      name:'樱花冻',background:'#f6e3eb',resetLabel:'换一朵',
      help:'顺着花瓣轻压，揉开桃粉脆壳下的白桃冻。',
      glazed:true,camTilt:14,displayScale:.88,hardness:1,flex:.048,
      shape(x,y,z){
        const a=Math.atan2(y,x)-Math.PI/2,r2=x*x+y*y;
        const r=1+(.139*Math.cos(5*a)-.036*Math.cos(10*a))*r2;
        return [x*r,y*r,.59*z*(1+.13*r2*Math.cos(5*a))-.10*Math.exp(-r2*13)];
      },
      draw(g,w,h){
        const oval=glaze(g,w,h,['#e95a85','#ffabc1','#ffcad7','#ffa1b9','#e65288']);
        const shine=g.createRadialGradient(0,0,.05,0,0,1.55);
        shine.addColorStop(0,'#fff0df');shine.addColorStop(.41,'#ffc2c9');shine.addColorStop(.78,'#fa82a7');shine.addColorStop(1,'#ed648c');
        oval(0,0,1.6,1.6,shine);
        for(let i=0;i<5;i++){
          const a=2*Math.PI*i/5-Math.PI/2;
          oval(Math.cos(a)*.67,Math.sin(a)*.67,.57,.32,'#ffedf23b',a);
          oval(Math.cos(a+.62)*.75,Math.sin(a+.62)*.75,.52,.033,'#d92d632b',a+.62);
          for(let j=-1;j<2;j++){
            const t=a+.29*j,d=.36-.072*Math.abs(j),x=Math.cos(t),y=Math.sin(t);
            oval(x*d*.51,y*d*.51,d*.52,.009,'#fff6dd',t);
            oval(x*d,y*d,.037,.031,'#e67a42',t);oval(x*d-.007,y*d-.007,.032,.024,'#ffdb75',t);
          }
        }
        oval(0,0,.139,.139,'#f28c40');oval(-.012,-.012,.121,.121,'#ffcc70');
        oval(-.054,-.062,.036,.022,'#fff4cf',-.45);g.restore();
      },
      shell:{...sugar,edge:[1,.69,.81]},core:'#ffefe4',coreSheen:'#fff8f4',
      chip:['#e85886','#ffc7d3'],crumb:['#ffa8c1','#ffe6d5']
    },
    pudding:{
      name:'焦糖布丁',background:'#f8e8cb',resetLabel:'换一份',
      help:'从焦糖顶开始敲，慢慢压开厚厚的香草奶芯。',
      glazed:true,camTilt:32,displayScale:.86,hardness:.91,flex:.047,coreSpeck:.043,
      shape(x,y,z){
        const h=Math.hypot(x,y),a=Math.atan2(y,x);
        const r=(1-.13*z)*(1+.036*Math.cos(12*a)*h*h)*(1+.38*z*z);
        return [x*r,y*r,.57*Math.tanh(z*1.9)];
      },
      draw(g,w,h){
        const oval=glaze(g,w,h,['#e68d3e','#ffe694','#ffda79','#ffbf55','#df782d']);
        const caramel=g.createRadialGradient(-.2,-.31,.04,0,0,1.48);
        caramel.addColorStop(0,'#e88037');caramel.addColorStop(.69,'#bf521d');caramel.addColorStop(.94,'#8f3012');caramel.addColorStop(1,'#eb8b36');
        g.fillStyle=caramel;g.beginPath();
        for(let i=0;i<=300;i++){
          const a=i*Math.PI/150,r=1.023+.033*Math.sin(8*a)+.22*Math.max(0,Math.sin(7*a+.2))**18+.095*Math.max(0,Math.sin(11*a))**14;
          g.lineTo(r*Math.cos(a),r*Math.sin(a));
        }
        g.fill();oval(-.4,-.61,.16,.038,'#ffe8b376',-.55);
        for(const side of [-1,1]){
          oval(.37*side,-.08,.059,.083,'#49211a');
          oval(.37*side-.014,-.108,.019,.024,'#fff6d6');
          oval(.49*side,.077,.084,.05,'#ffb293');
        }
        g.beginPath();g.strokeStyle='#5d2914';g.lineWidth=.036;g.lineCap='round';
        g.moveTo(-.12,.048);g.quadraticCurveTo(0,.202,.12,.048);g.stroke();
        g.restore();
      },
      shell:{...sugar,edge:[.98,.65,.23],rough:.31,thickness:.022},
      core:'#ffe69d',coreSheen:'#fff4c5',chip:['#ad4714','#fea644'],crumb:['#ffe584','#a04e22']
    },
    melon:{
      name:'西瓜冰',background:'#def1d8',resetLabel:'换一袋',
      help:'按裂薄冰瓜皮，用擀面杖推开红瓤和果汁。',
      bag:true,camTilt:9,ink:'#267e54',coreSpeck:.068,
      shape(x,y,z){return [.985*x,.887*y,.74*z];},
      draw(g,w,h){
        const oval=glaze(g,w,h,['#266545','#92c744','#9fce55','#7bb842','#236644']);
        for(let i=-6;i<6;i++){
          g.beginPath();g.fillStyle=i%2?'#297844':'#226941';
          for(let side of [1,-1])for(let k=0;k<=160;k++){
            const y=(k/160-.5)*Math.PI*side;
            const x=(i+.5)*Math.PI/6+.04*Math.sin(8*y+11*i)+.011*Math.cos(38*y+5*i);
            g.lineTo(x+side*(.089+.023*Math.sin(21*y+i)+.02*Math.cos(35*y)),y);
          }
          g.fill();
        }
        oval(0,0,.79,.79,'#347c46');oval(0,0,.758,.76,'#f4f0bc');
        oval(0,0,.684,.684,'#ff5a61');oval(0,0,.565,.565,'#f54850');
        for(let i=0;i<10;i++){
          const a=Math.PI*i/5+.15,r=i%2?.485:.409;
          oval(r*Math.cos(a),r*Math.sin(a),.063,.03,'#582529',a);
          oval(r*Math.cos(a)-.014,r*Math.sin(a)-.01,.021,.008,'#ffd3c1',a);
        }
        g.restore();
      },
      shell:{...sugar,edge:[.62,.82,.33],rough:.37,thickness:.035},
      core:'#fa565c',coreSheen:'#ffb3a4',chip:['#38804c','#b4dd75'],crumb:['#a3d545','#ff8a74'],
      juice:{word:'冰沙',color:'#f72b45',core:'#f4273e',size:[.022,.046],drip:[.35,.69]}
    }
  };
}
