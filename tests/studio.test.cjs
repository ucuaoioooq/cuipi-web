'use strict';

const assert=require('node:assert/strict');
const {test}=require('node:test');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const createGame=require('./fixtures/soft-game.cjs');

test('recipes are per toy, survive reload and reset independently',()=>{
  const source=readFileSync(join(__dirname,'../app/src/dev/tune.js'),'utf8');
  const cache=new Map(),localStorage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)};
  const fresh=()=>Function('window','localStorage',source+'\nreturn {FeelBook,readFeel}')({},localStorage);
  let {FeelBook,readFeel}=fresh();
  FeelBook.load('osmanthus');readFeel().viscosity=.55;readFeel().fill=1.3;FeelBook.save();
  FeelBook.load('pudding');assert.notEqual(readFeel().fill,1.3);readFeel().fill=.7;FeelBook.save();
  ({FeelBook,readFeel}=fresh());
  FeelBook.load('osmanthus');assert.equal(readFeel().viscosity,.55);assert.equal(readFeel().fill,1.3);
  FeelBook.reset();assert.equal(readFeel().fill,1.05);
  FeelBook.load('pudding');assert.equal(readFeel().fill,.7);
});

test('all dessert shells can be hit and crushed without invalid geometry',async()=>{
  const {THREE,model,fingers,scene,toys,createPressContact}=await createGame();
  assert.equal(Object.keys(toys).length,9);
  for(const id of ['sakura','pudding','melon']){
    model.select(toys[id]);model.reset();
    const core=scene.children.find(m=>m.geometry?.hasAttribute('juice')).geometry;
    const start=core.attributes.position.array.slice();
    const ray=new THREE.Raycaster(new THREE.Vector3(0,0,5),new THREE.Vector3(0,0,-1));
    const f=Object.assign(createPressContact(THREE),{pid:1,sx:0,sy:0,hold:0,boost:0,toolForce:1,strike:true});
    assert.ok(model.beginPointer(f,ray));
    fingers.set(1,f);
    for(let i=0;i<40;i++){model.advancePointer(f,ray.ray,1/60);model.advance(1/60);}
    fingers.clear();model.advance(1/60);
    assert.ok(core.attributes.position.array.every(Number.isFinite));
    assert.ok(start.some((v,i)=>Math.abs(v-core.attributes.position.array[i])>.05));
  }
});
