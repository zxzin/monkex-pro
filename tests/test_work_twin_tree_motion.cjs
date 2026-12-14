// Exercise the production timeline with a manual animation clock and a hidden board.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const art=read('shell/orchard.js'),css=read('shell/styles.css');
const shell={hidden:false},root={dataset:{}},launcher={dataset:{state:'running'},closest:()=>shell,querySelector:()=>tree};
const part=name=>({style:{},getAttribute:()=>'mx-'+name,setAttribute(k,v){this[k]=v;}});
const layers=Object.fromEntries(['head','tail','eye-left','eye-right','cap','upper','lower'].map(n=>[n,part(n)]));
const element=()=>({style:{setProperty(k,v){this[k]=v;}}});
const tip=element(),fruit=[element(),element()],leaves=part('leaves');
const tree={dataset:{running:'true'},querySelectorAll:q=>q.includes('mx-')?Object.values(layers):q===".tree-fruit"?[tip]:q===".tree-green-fruit"?[]:fruit,querySelector:()=>leaves};
let tick=null,sync,media,visibility;
const watched=new Set();
const reduce={matches:false,addEventListener(_,cb){media=cb;}};
const document={documentElement:root,hidden:false,addEventListener(_,cb){visibility=cb;}};
const context={document,window:{matchMedia:()=>reduce},launcher,Math:Object.assign(Object.create(Math),{random:()=>0}),
  MutationObserver:class{constructor(fn){sync=fn}observe(target,options){if(target===tree)for(const attr of options.attributeFilter)watched.add(attr)}},
  requestAnimationFrame(cb){assert.equal(tick,null,'single clock even after repeated snapshots');tick=cb;return 1;},
  cancelAnimationFrame(){tick=null;}};
vm.runInNewContext(art.slice(art.indexOf('const fanAngles='),art.indexOf('function illustration('))+'this.trips=trips;animateTree(launcher);',context);
const {trips,tripPicker}=context;
const sample=t=>context.sample(t,trips[0].frames);
const pick=tripPicker();
assert.ok(trips.length>=5);
let previous;
for(let i=0;i<6;i++){
  const cycle=new Set();
  for(const _ of trips){
    const next=pick();
    assert.notEqual(next,previous,'no repeats across shuffles');
    cycle.add(next);previous=next;
  }
  assert.equal(cycle.size,trips.length);
  context.Math.random=()=>i%2?.999:0;
}
context.Math.random=()=>0;
for(const {frames} of trips){
  const end=frames.at(-1)[0];
  for(const t of [-10,0,end,end+1])assert.deepEqual(context.sample(t,frames).slice(1),sample(0).slice(1));
  for(let t=0;t<=end;t+=.25){
    const pose=context.sample(t,frames);
    const [,x,y,,,grip,free]=pose;
    assert.ok(pose.every(Number.isFinite)&&x>=22&&x<=122&&y>=38&&y<=124);
    if(Math.abs(pose[3])>90)assert.ok(grip===40&&free===0,'tail supports the inverted pose');
  }
}
assert.deepEqual(sample(0).slice(1),sample(100).slice(1),'seamless cycle');
assert.doesNotMatch(art,/mx-(smile|shades|arm|leg|frown|chain)/);
assert.ok(css.includes('animation:fruit-set'),'new fruit sprouts on the tree');
for(const [start,end,anchor] of [[10,30,73],[39,53,40],[66,76,40],[81,92,65]]){
  for(let t=start;t<=end;t+=.25){
    const [,x,y,,,grip,free]=sample(t);
    assert.equal(grip,anchor,'tail tip stays anchored throughout a swing');
    assert.equal(free,0);
    assert.ok(x>=24&&x<=114&&y>=38&&y<=120);
  }
}
const step=now=>{const cb=tick;tick=null;cb(now);};
const height=()=>Number(layers.head.transform.split(' ')[1].split(')')[0]);
const resting=height();
for(let i=0;i<=100;i++){
  step(68*i);
  const [,x,y,,sy]=sample(i);
  if(x===113||x===82-34*1.66){
    const turn=Number((x===113?layers.lower:layers.upper).transform.slice(7,-1));
    const seat=y-.6+34*Math.sin(turn*Math.PI/180);
    assert.ok(Math.abs(height()+12.5*1.02*sy-seat)<.01,'contact follows the leaf on landing');
  }
  if(i===49||i===50){
    const bend=Number(leaves.transform.split(' ')[1].slice(0,-1));
    assert.ok(Math.abs(height()+12.5*1.02*sy-(48-.6+bend))<.01,'left leaf and rider share the load');
    assert.ok(fruit.every(group=>group.style.transform.startsWith('translateY('+bend/2+'px)')));
  }
  if(i===13||i===27||i===94)assert.ok(sy<.9,'compress before launch and on impact');
  if(i===16||i===46)assert.ok(sample(i)[i===16?7:8]<0,'unloaded leaf springs back');
  if(i===56)assert.ok(resting-height()>=60,'climb from the roots to the crown');
  if(i===55)assert.ok(parseFloat(fruit[0].style['--sway'])>4,'fruit settles after leaf contact');
  assert.equal(fruit[0].style.transform,fruit[1].style.transform);
  assert.ok(!JSON.stringify(layers).includes('NaN'));
  sync();
}
assert.equal(height(),resting);
assert.ok(watched.has('data-running'),'observe the live flag even when the unread state stays the same');
launcher.dataset.state='completed';
for(let i=1;i<=30;i++)step(6800+68*i);
assert.notEqual(height(),resting,'active work and unread results can coexist');
tree.dataset.running='false';sync();
assert.equal(height(),resting,'park on the right leaf when the last job ends mid-climb');
for(const state of ['completed','idle','offline']){
  launcher.dataset.state=state;sync();visibility();
  assert.equal(tick,null,'no animation clock while parked');
  assert.equal(height(),resting);
}
launcher.dataset.state='completed';tree.dataset.running='true';sync();
step(16000);assert.equal(height(),resting,'restart without a time jump');
for(let i=1;i<=20;i++)step(16000+68*i);
const mid=height();assert.notEqual(mid,resting);
shell.hidden=true;sync();assert.equal(tick,null);
shell.hidden=false;sync();step(25000);assert.equal(height(),mid,'restore the grip after expanding and collapsing');
document.hidden=true;visibility();assert.equal(tick,null);
document.hidden=false;visibility();assert.ok(tick);
reduce.matches=true;media();assert.equal(tick,null);assert.equal(height(),resting);
reduce.matches=false;media();assert.ok(tick);
launcher.dataset.state='offline';sync();assert.equal(tick,null);
assert.ok(css.includes('animation-play-state:paused!important'));
assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'));
assert.doesNotMatch(css,/branch-peek|branch-stride|branch-pose/);
console.log('PASS: tail swings, banana landings, foliage, stop and restart, pause and accessibility');
