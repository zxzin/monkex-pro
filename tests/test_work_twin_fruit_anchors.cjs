// Exercise the same two groups and update order used by the desktop launcher.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {render,renderGrowth}=require('../shell/banana-tree.js');
const css=fs.readFileSync(path.join(__dirname,'../shell/styles.css'),'utf8');
const tree=fs.readFileSync(path.join(__dirname,'../shell/orchard.js'),'utf8');
const context={};
vm.runInNewContext(tree.slice(tree.indexOf('const fanAngles='),tree.indexOf('const upperScale=')),context);
const node=()=>({style:{setProperty(k,v){this[k]=v;}},setAttribute(k,v){this[k]=v;}});
const group=n=>({dataset:{},children:Array.from({length:n},node)});
const green=group(3),ripe=group(5);
const arrange=context.hangFruit({querySelectorAll:q=>({'.tree-fruit':ripe.children,'.tree-green-fruit':green.children})[q]});
assert.ok(tree.includes('translate(${48*stem.x} ${48*stem.y})'));
assert.doesNotMatch(tree,/mx-(bud|stalk|bunch)/);
assert.ok(css.includes('transform:scaleX(var(--side)) rotate(calc(var(--fruit-angle) + var(--sway,0deg)))'));
assert.ok(css.includes('transform-origin:calc(100% * var(--stem-x)) calc(100% * var(--stem-y))'));
assert.ok(!tree.slice(tree.indexOf('function leafSeat'),tree.indexOf('function climber')).includes('banana('),'fruit belongs to tasks only');
for(let a=5;a>=0;a--)for(let b=3;b>=0;b--){
  render(ripe,a,true);renderGrowth(green,b,true);
  const count=a+b;
  arrange();
  const axis=75;
  const fruit=[...green.children,...ripe.children].filter(el=>!el.hidden);
  assert.equal(fruit.length,count);
  if(!count)continue;
  const tips=[],sizes=[];
  for(const {style} of fruit){
    const x=2*parseFloat(style['--branch-x']),y=2*parseFloat(style['--branch-y']);
    const side=Number(style['--side']),size=parseFloat(style['--fruit-size']);
    const rad=(parseFloat(style['--fruit-angle'])-30)*Math.PI/180;
    // Project the original tip (-21,-3) relative to its stem (21,-13).
    const dx=side*(-42*Math.cos(rad)-10*Math.sin(rad))*size*.96/24;
    const dy=(-42*Math.sin(rad)+10*Math.cos(rad))*size*.96/24;
    assert.ok(side===1?x>=49&&x<=52&&y>=45&&y<47:x>=98&&x<=101&&y>=43&&y<45,'stem touches its leaf');
    assert.ok(dy>0&&y+dy<72,'tips hang under the leaf, clear of the resting monkey');
    assert.ok((axis-x-dx)*side>10,'leave the trunk clear');
    assert.ok(tips.every(pt=>Math.hypot(pt.x-x-dx,pt.y-y-dy)>4),'distinct fingers');
    tips.push({x:x+dx,y:y+dy});sizes.push(size);
  }
  assert.ok(Math.max(...sizes)/Math.min(...sizes)<1.3,'limited perspective taper');
  const left=tips.filter(p=>p.x<axis).length;
  assert.ok(Math.abs(2*left-count)<=1);
  if(count>=2)assert.ok(left>0&&left<count,'both sides occupied even with only one status');
  for(let i=1;i<count;i+=2){
    assert.ok(Math.abs(tips[i-1].x+tips[i].x-2*axis)<.01,'paired fruit mirror across the crown');
  }
}
assert.match(css,/--banana-ripe-size:16px; --banana-unripe-size:12px/);
console.log('PASS: all 24 mixes, mirrored leaf anchors, clear trunk, no decorative fruit after harvest');
