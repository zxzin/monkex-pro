// Monkee Club's round, mouthless member in its original avatar units.
// The canopy, wardrobe and header share the same face, fur and hat layers.
(() => {
  "use strict";
  const svg=(size,name,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" class="${name}" shape-rendering="geometricPrecision" aria-hidden="true" focusable="false">${body}</svg>`;
  const colors={
    grape:["葡萄紫","Grape","#ad7af8"],
    mint:["薄荷绿","Mint","#39d4bc"],
    apricot:["杏子橙","Apricot","#ff9c55"],
    rose:["蜜桃粉","Peach","#ff8fb2"],
    sky:["晴空蓝","Sky","#63baff"]
  };
  // Hats share a 100-unit head block with the brim at y=46.
  const hats={
    beret:["贝雷帽","Beret",`
      <path fill="#ff756b" d="M21 43C5 40 4 25 24 18C45 11 81 13 87 27C93 40 75 43 58 45Z"/>
      <path fill="#e25758" d="M25 39Q47 45 74 38L73 46Q48 51 27 46Z"/>`],
    straw:["农场草帽","Straw hat",`
      <path fill="#ffce59" d="M22 38L27 17Q29 10 39 10H61Q71 10 73 17L78 38Z"/>
      <path fill="#ed7852" d="M24 28H76L78 38H22Z"/>
      <ellipse fill="#d58b24" cx="50" cy="41" rx="48" ry="8"/>
      <ellipse fill="#ffdf74" cx="50" cy="38" rx="48" ry="7"/>`],
    sport:["棒球帽","Baseball cap",`
      <path fill="#2754ca" d="M17 42Q16 11 47 11Q77 11 80 41L77 46H20Z"/>
      <path fill="#428afa" d="M44 12Q70 4 80 40H34Q34 21 44 12Z"/>
      <circle cx="49" cy="11" r="4" fill="#203eac"/>
      <path fill="#172f88" d="M36 39Q95 34 99 44Q99 51 34 46Z"/>
      <circle cx="60" cy="25" r="6.5" fill="#ffe265"/>`],
    bucket:["渔夫帽","Bucket hat",`
      <path fill="#147c71" d="M19 36L25 14Q28 9 52 10Q76 10 77 16L81 36Z"/>
      <path fill="#38b694" d="M20 32Q54 28 81 32L94 46Q53 42 6 47Z"/>
      <path fill="#095763" d="M6 47Q43 39 94 46Q88 51 51 48Q13 52 6 47Z"/>
      <rect x="42" y="19" width="16" height="9" rx="3" fill="#ffefa4"/>`],
    knit:["毛线帽","Beanie",`
      <circle cx="54" cy="10" r="9" fill="#ffb929"/>
      <path fill="#394572" d="M19 39Q20 13 51 13Q82 13 82 39Z"/>
      <rect x="15" y="32" width="71" height="16" rx="7" fill="#515d96"/>
      <path d="M24 37V43M34 37V43M44 37V43M54 37V43" stroke="#303d6b" stroke-width="4" stroke-linecap="round"/>
      <rect x="62" y="34" width="13" height="12" rx="3" fill="#ffe07e"/>`]
  };
  const hatArt=key=>`<g transform="translate(-1.3 -1.99123) scale(.026)">${hats[key][2]}</g>`;
  const fur="var(--monkee-fur)";
  function monkee(){
    return `<g fill="${fur}">
      <g fill="none" stroke="${fur}" stroke-width=".155">
        <circle cx="-1.01" cy="-.27" r=".3425"/><circle cx="1.01" cy="-.27" r=".3425"/>
      </g>
      <ellipse rx=".98" ry="1.02"/>
      <g fill="#000">
        <rect class="mx-eye-left" x="-.415" y="-.46" width=".25" height=".60" rx=".125"/>
        <rect class="mx-eye-right" x=".165" y="-.46" width=".25" height=".60" rx=".125"/>
      </g>
      <g class="mx-cap">${hatArt(outfit.hat)}</g>
    </g>`;
  }

  function portrait(){
    return svg(128,"orchard-monkey",`
      <g class="mx-head"><g transform="translate(63 67) rotate(-8) scale(38)">
        <path class="mx-tail" d="M-.56 .7C-.48 1.05 -.79 1.35 -1.1 1.23C-1.34 1.14 -1.38 .94 -1.28 .79" fill="none" stroke="${fur}" stroke-width=".19" stroke-linecap="round"/>
        ${monkee()}
      </g></g>`);
  }

  // A single master, drawn horizontally with the load-bearing point at (0,0)
  // and the stem at (21,-13). Icons and bunches only reposition it.
  const ripe={rim:"#e18a16",skin:"#ffb425",flesh:"#ffdf43",glint:"#fff59b",tip:"#935122"};
  const green={rim:"#348751",skin:"#65bc49",flesh:"#b3e951",glint:"#edff9e",tip:"#286547"};
  function banana({rim,skin,flesh,glint,tip}=ripe){
    return `<g class="banana-body" stroke-linecap="round" stroke-linejoin="round">
      <path fill="${skin}" stroke="${rim}" stroke-width="1.9" d="M-22 -4Q-21 -7 -17 -5C-12 -2 -6 0 0 0C7 0 12 -3 15 -8Q16 -10 18 -10L19 -13Q21 -15 23 -12L22 -7C24 5 12 16 0 16C-14 16 -24 5 -22 -4Z"/>
      <path fill="${flesh}" d="M-21 -3Q-21 -5 -18 -4C-12 0 -6 1 0 1C8 1 13 -3 16 -7Q20 -12 20 -6C19 4 9 10 -2 10Q-17 10 -21 -3Z"/>
      <path stroke="${glint}" stroke-width="3.2" fill="none" d="M-13 2Q-9 4.5 -4 4.5"/>
      <path stroke="${tip}" stroke-width="4.5" d="M-21 -3L-20.5 -1.5M19.5 -13.6L22.5 -12.4"/>
    </g>`;
  }

  const stem={x:.75,y:.09};
  function fruit(palette){
    return svg(48,"banana",`<g transform="translate(${48*stem.x} ${48*stem.y}) rotate(-30) scale(.96) translate(-21 13)">${banana(palette)}</g>`);
  }

  function coin(){
    return svg(64,"banana-coin",`<circle cx="32" cy="33" r="30" fill="#e38b14"/>
      <circle cx="32" cy="30" r="29" fill="${ripe.flesh}" stroke="#dc901a" stroke-width="2"/>
      <circle cx="32" cy="30" r="22" fill="#fff2a2" stroke="#ffb525" stroke-width="3"/>
      <g transform="translate(34 31) rotate(-31) scale(.77)">${banana()}</g>`);
  }

  function peel(){
    return svg(48,"peel",`<g stroke="${ripe.rim}" stroke-width="2.2" stroke-linejoin="round">
      <path fill="${ripe.skin}" d="M17 21Q14 32 6 30Q1 28 3 33C8 42 22 35 24 25Q29 34 40 34Q46 34 46 29C37 31 33 23 28 19Z"/>
      <path fill="${ripe.flesh}" d="M19 19Q20 13 17 9L24 6Q28 9 27 18Q38 19 40 27Q32 25 28 24C29 35 26 42 16 43Q11 44 14 40Q21 33 19 25Q13 29 4 28Q9 20 19 19Z"/>
      <path d="M17 9L24 6" stroke="${ripe.tip}" stroke-width="5" stroke-linecap="round"/>
      <path fill="none" stroke="${ripe.glint}" stroke-linecap="round" d="M23 22Q25 29 22 34"/>
    </g>`);
  }

  // Narrow midribs carry the climber. Fruit only grows from the crown.
  function leafSeat(name,tip=54){
    return `<g class="mx-${name}">
      <path fill="#178453" d="M0 11Q26 -13 ${tip} 14Q42 10 34 13L30 7L31 13Q17 7 0 14Z"/>
      <path fill="#58c85f" d="M0 12Q17 -5 34 0Q44 2 ${tip} 14Q27 -1 0 12Z"/>
      <path fill="none" stroke="#ace04f" stroke-width="2" d="M0 12Q19 1 39 6"/>
    </g>`;
  }

  function palm(){
    return svg(144,"tree-illustration",`
      <g class="tree-trunk">
        <path fill="#efab49" d="M56 144Q92 90 70 36L79 38Q96 84 84 144Z"/>
        <path fill="#ffd477" d="M56 144Q92 90 70 36L75 38Q95 96 71 144Z"/>
        <path fill="#21995b" d="M68 144Q39 147 22 117Q52 115 66 139Q85 117 119 132Q114 144 82 144Z"/>
        <path fill="#72cd55" d="M48 144Q27 146 12 133Q36 126 55 141Q53 119 42 111Q64 115 68 142Q82 127 103 136L96 144Z"/>
      </g>
      <g class="tree-foliage">
        <g class="leaf-crown">
          <path fill="#148456" d="M75 40Q45 11 14 17Q53 -8 75 40Z"/>
          <path fill="#48bc61" d="M75 40Q65 11 90 0Q81 10 81 23Q80 32 75 40Z"/>
        </g>
        <g class="leaf-left">
          <path fill="#67cb50" d="M1 44C16 9 55 4 75 40Q52 29 37 32L34 23L32 32Q17 36 1 44Z"/>
          <path fill="#40b45b" d="M1 44Q42 6 75 40Q44 25 1 44Z"/>
          <path fill="#168956" d="M75 40C51 23 25 37 12 61L30 52L38 43L37 51Q54 48 75 40Z"/>
        </g>
        <g class="leaf-right">
          <path fill="#188754" d="M75 40Q102 -16 143 27Q100 17 75 40Z"/>
          <path fill="#4fc65b" d="M75 40C92 10 116 4 143 27L121 20L114 14L116 21Q91 22 75 40Z"/>
          <path fill="#188754" d="M75 40Q123 10 141 63Q125 48 109 46L106 38L102 44Z"/>
          <path fill="#71d359" d="M75 40C103 15 136 26 141 63Q132 46 120 42L115 34L116 40Q96 32 75 40Z"/>
        </g>
      </g>
      <g transform="translate(82 103) scale(-${upperScale} 1)">${leafSeat("upper",47)}</g>
      <g transform="translate(79 114)">${leafSeat("lower")}</g>`);
  }
  function climber(){
    return svg(144,"orchard-monkey",`
      <g class="mx-climber">
        <path class="mx-tail" fill="none" stroke="${fur}" stroke-width="3.8" stroke-linecap="round"/>
        <g class="mx-head">${monkee()}</g>
      </g>`);
  }

  // Even and odd slots hang from opposing leaves. New fruit fills the
  // next mirrored pair without moving an existing stem to a new angle.
  const fanAngles=[15,-15,-45,-72];
  function fruitSlot(index){
    const side=index%2===0?1:-1;
    const slot=Math.floor(index/2);
    return {
      x:75-side*(26-slot),
      y:(side===1?45:43)+slot*.35,
      side, angle:fanAngles[slot], size:slot===3?12.5:13
    };
  }

  function hangFruit(tree){
    const nodes=[...tree.querySelectorAll(".tree-green-fruit"),...tree.querySelectorAll(".tree-fruit")];
    const slots=new Map();
    return ()=>{
      let next=0;
      for(const el of nodes){
        if(el.hidden)continue;
        const index=next++;
        if(slots.get(el)===index)continue;
        slots.set(el,index);
        const {x,y,side,angle,size}=fruitSlot(index);
        // The 144-unit drawing fits a 72px stage.
        el.style.setProperty("--branch-x",x/2+"px");
        el.style.setProperty("--branch-y",y/2+"px");
        el.style.setProperty("--side",side);
        el.style.setProperty("--fruit-angle",angle+"deg");
        el.style.setProperty("--fruit-size",size+"px");
      }
    };
  }

  // The tail grips first. The round body rides the supporting leaf or fruit.
  const radius=12.5;
  const upperScale=1.66;
  const lower=[113,114], upper=[82-34*upperScale,103], crown=[70,40];
  // Beat, lateral position, resting surface height, tilt, vertical squash,
  // grip height, free curl, lower/upper leaf load, crown load.
  const route=[
    [ 0,...lower,  9,1,   93,1,1,0,0],
    [ 5,...lower,  6,1,   89,1,1,0,0],
    [10,...lower, -8,1,   73,0,1,0,0],
    [13,...lower,-14,.83, 73,0,6,0,0],
    [16, 84,119, -24,1.1, 73,0,-3,0,0],
    [19, 58,110,   2,1,   73,0,1,0,0],
    [22, 32, 94,  18,1,   73,0,0,0,0],
    [25,...upper,  7,1,   73,0,0,0,0],
    [27,...upper, -6,.8,  73,0,0,6,0],
    [30,...upper, -9,1.04,73,0,0,.4,0],
    [34,...upper, -7,1,   65,1,0,1,0],
    [39,...upper, 12,1,   40,0,0,1,0],
    [42,...upper, 18,.85, 40,0,0,5,0],
    [46, 27, 62,   8,1.1, 40,0,0,-3,0],
    [48, 41, 46,  11,1,   40,0,0,0,0],
    [49, 46, 48,   5,.87, 40,0,0,0,3],
    [50, 46, 48,  -8,.92, 40,0,0,0,1],
    [52, 62, 39, -14,.96, 40,0,0,0,-1],
    [53,...crown, -6,.86, 40,0,0,0,4],
    [56,...crown,  7,1,   40,1,0,0,0],
    [61,...crown, 10,1,   40,1,0,0,1],
    [66,...crown, -9,.95, 40,0,0,0,2],
    [70, 41, 43, -24,1,   40,0,0,0,-2],
    [74, 25, 80, -10,1.06,40,0,0,0,0],
    [76,...upper,  0,1,   40,0,0,0,0],
    [78,...upper,  8,.84, 40,0,0,6,0],
    [81,...upper, 16,1.03,65,0,0,1,0],
    [85, 50,100,  24,1,   65,0,0,-2,0],
    [89, 84,119,  18,1.04,65,0,0,0,0],
    [92,...lower, -7,1,   65,0,0,0,0],
    [94,...lower,-12,.8,  73,0,6,0,0],
    [97,...lower,  7,1.03,90,1,.4,0,0],
    [100,...lower, 9,1,   93,1,1,0,0],
  ];

  // Each excursion leaves and returns to the same loaded leaf. Times are
  // local beats so a short swing and a long climb keep their own cadence.
  const takeoff=route.slice(0,4);
  function land(t,grip){
    return [[t,...lower,-7,1,grip,0,0,0,0],
      [t+2,...lower,-12,.8,grip,0,6,0,0],
      [t+5,...lower,7,1.03,90,1,.4,0,0],
      [t+8,...route[0].slice(1)]];
  }
  const trips=[
    {frames:route,blinks:[12,28,58,94],look:60},
    // Swing past the trunk twice, losing height on the return.
    {frames:[...takeoff,
      [17,78,123,-24,1.04,73,0,-2,0,0],
      [22,32,93,-38,1,73,0,0,0,0],
      [25,26,82,-12,.98,73,0,0,0,0],
      [31,78,123,23,1.06,73,0,0,0,0],
      [37,119,88,35,1,73,0,0,0,0],
      [40,121,85,11,1,73,0,0,0,0],
      [45,79,122,-19,1.05,73,0,0,0,0],
      [50,42,101,-25,1,73,0,0,0,0],
      [56,79,121,12,1,73,0,0,0,0],
      ...land(61,73)],blinks:[13,32,46,63],look:39},
    // Hook the tail over the crown, tip upside down and peek sideways.
    {frames:[route[0],
      [ 6,...lower,-18,.96,68,0,2,0,0],
      [12,...lower,-26,.91,40,0,3,0,0],
      [18,113,85,-41,1.02,40,0,-2,0,0],
      [23,98,93,-85,1,40,0,0,0,1],
      [28,65,93,-160,1,40,0,0,0,3],
      [34,49,86,-198,1,40,0,0,0,1],
      [42,85,95,-172,1,40,0,0,0,2],
      [49,76,95,-181,1,40,0,0,0,2],
      [54,63,91,-145,.98,40,0,0,0,1],
      [60,87,98,-52,1.04,40,0,0,0,2],
      ...land(65,40)],blinks:[12,26,41,59,67],look:46},
    // Scale the right fork, check the bananas, then slide down the trunk.
    {frames:[route[0],
      [ 4,...lower,13,1,65,0,1,0,0],
      [ 8,...lower,7,.8,40,0,6,0,0],
      [13,108,92,-6,1.07,40,0,0,0,0],
      [18,115,83,-9,1.05,40,0,-3,0,0],
      [22,103,46,6,1,40,0,0,0,0],
      [24,103,46,10,.84,40,0,0,0,4],
      [28,103,46,-12,1,40,0,0,0,1],
      [35,103,46,-17,.94,40,0,0,0,2],
      [40,...crown,4,.93,40,0,0,0,1],
      [44,...crown,8,.98,40,1,0,0,2],
      [50,...crown,-8,.91,40,0,0,0,3],
      [55,62,72,-16,1.06,40,0,0,0,0],
      [59,64,77,5,.96,49,0,0,0,0],
      [67,70,114,12,1.09,73,0,0,0,0],
      [70,84,117,19,.96,73,0,0,0,0],
      ...land(75,73)],blinks:[12,24,43,58,77],look:32},
    // A springboard jump with a smaller after-bounce on the same leaf.
    {frames:[route[0],
      [6,...lower,-11,.97,93,1,2,0,0],
      [10,...lower,-17,.77,90,1,7,0,0],
      [15,115,85,-4,1.08,81,1,-4,0,0],
      [19,121,77,15,1,81,1,1,0,0],
      [24,...lower,4,1.06,90,1,0,0,0],
      [26,...lower,-6,.8,93,1,6,0,0],
      [31,110,92,-14,1.04,91,1,-2,0,0],
      [36,...lower,1,1,93,1,0,0,0],
      [38,...lower,6,.91,93,1,3,0,0],
      [42,...route[0].slice(1)]],blinks:[10,26,38],look:18}
  ];

  function tripPicker(){
    let bag=[],previous;
    return ()=>{
      if(!bag.length)bag=trips.slice();
      const choices=bag.filter(trip=>trip!==previous);
      previous=choices[Math.floor(Math.random()*choices.length)];
      bag.splice(bag.indexOf(previous),1);
      return previous;
    };
  }

  // Monotone Hermite keeps speed through intermediate points but comes to
  // rest at changes of direction, with no overshoot past the fruit or hat.
  function sample(t,frames){
    const i=frames.findIndex(row=>row[0]>=t);
    if(i<0)return frames[frames.length-1];
    if(i===0)return frames[0];
    const a=frames[i-1],b=frames[i],span=b[0]-a[0],u=(t-a[0])/span;
    return a.map((v,j)=>{
      const slope=(p,q)=>(q[j]-p[j])/(q[0]-p[0]);
      const tangent=(p,q,r)=>{
        if(!p||!r)return 0;
        const l=slope(p,q),h=slope(q,r);
        return l*h>0?2*l*h/(l+h):0;
      };
      return v+(b[j]-v)*u*u*(3-2*u)+span*u*(1-u)*
        ((1-u)*tangent(frames[i-2],a,b)-u*tangent(a,b,frames[i+1]));
    });
  }

  function animateTree(launcher){
    const shell=launcher.closest("#petShell");
    const tree=launcher.querySelector(".banana-tree-art");
    const parts={};
    for(const el of tree.querySelectorAll('[class^="mx-"]'))parts[el.getAttribute("class").slice(3)]=el;
    const foliage=tree.querySelector(".tree-foliage");
    const fruitGroups=tree.querySelectorAll(".tree-growth,.tree-harvest");
    const arrange=hangFruit(tree);
    arrange();
    const growth=new MutationObserver(arrange);
    for(const group of fruitGroups)growth.observe(group,{attributes:true,attributeFilter:["data-count"]});
    const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
    const move=(name,value)=>parts[name].setAttribute("transform",value);
    const arch=(t,mid,width)=>Math.max(0,1-Math.abs(t-mid)/width)**2;
    const pick=tripPicker();
    let trip=pick(),beat=68;
    function paint(t){
      const {frames,blinks,look}=trip;
      const [,baseX,baseY,tilt,sy,grip,free,low,high,bend]=sample(t,frames);
      const nod=launcher.dataset.mood==="waiting"?Math.sin((t-look)*1.45)*arch(t,look,6)*14:0;
      const angle=tilt+nod;
      // Rotate each fork about its stem, and use the same displacement
      // for its rider, including the small horizontal travel of the saddle.
      const flex=(name,load,side)=>{
        const radians=Math.asin(load/34);
        move(name,`rotate(${radians*180/Math.PI})`);
        return side*34*(Math.cos(radians)-1);
      };
      const x=baseX+flex("lower",low,1)+flex("upper",high,-upperScale);
      const y=baseY-.6+low+high+bend-1.02*radius*sy;
      move("head",`translate(${x} ${y}) rotate(${angle}) scale(${radius/Math.sqrt(sy)} ${radius*sy})`);
      const blink=blinks.reduce((v,b)=>Math.max(v,arch(t,b,2)),0);
      const gaze=.18*(arch(t,look-3,4)-arch(t,look+2,4));
      for(const eye of ["eye-left","eye-right"]){
        move(eye,`translate(${gaze} -.16) scale(1 ${1-blink*.91}) translate(0 .16)`);
      }
      move("cap",`translate(0 ${-.09*Math.sin(t*.72)*arch(t,look,5)-.38*(1-sy)})`);

      // The tip stays on the trunk through a swing. Once the rider is
      // supported, uncoil into the compact resting curl of the logo.
      const side=Math.tanh((73-x)/10);
      const s=baseX>90?-1:1;
      const mix=(a,b)=>a+(b-a)*free;
      const anchor=70+Math.min(10,(grip-40)*.4);
      const tipX=mix(anchor,x+s*22), tipY=mix(grip+(grip===40?bend:0),y+9);
      const pull=Math.min(1,Math.abs(y-grip)/30);
      const sweep=15+6*(1-pull);
      parts.tail.setAttribute("d",`M${x+side*5} ${y+6}
        C${mix(x+side*sweep,x+s*9)} ${y+mix(12-3*pull,17)}
         ${mix(anchor+side*7,x+s*20)} ${mix(grip+21,y+17)}
         ${tipX} ${tipY}
        c${mix(-2,1.5*s)} -7 ${mix(13,-1*s)} ${mix(-7,-6)} ${mix(11,-1*s)} ${mix(-1,-6)}
        q${mix(-1,0)} ${mix(3,0)} ${mix(-4,0)} ${mix(3,0)}`);
      foliage.setAttribute("transform",`translate(0 ${bend})`);
      const lag=2*(sample(t-2,frames)[9]-bend);
      for(const group of fruitGroups){
        group.style.transform=`translateY(${bend/2}px)`;
        group.style.setProperty("--sway",`${lag}deg`);
      }
    }

    // Keep a single clock through task updates. Park it while the board is open.
    let frame=0,last=null,phase=0;
    function step(now){
      const elapsed=last===null?0:now-last;
      if(last===null||elapsed>=32){
        const wasMoving=phase>=0;
        phase+=Math.min(100,elapsed)/beat;
        if(phase>=trip.frames[trip.frames.length-1][0]){
          trip=pick();
          beat=60+Math.random()*18;
          phase=-(3+Math.random()*13);
        }
        if(wasMoving||phase>=0)paint(phase);
        last=now;
      }
      frame=requestAnimationFrame(step);
    }
    function sync(){
      // A completed result can coexist with running work. Only the live
      // running flag drives the climb, independently of the unread count.
      const stopped=tree.dataset.running!=="true"||reduce.matches||launcher.dataset.state==="offline";
      const visible=!shell?.hidden&&!document.hidden&&document.documentElement.dataset.pageHidden!=="true";
      if(stopped||!visible){
        if(frame)cancelAnimationFrame(frame);
        frame=0;
        last=null;
        if(stopped&&phase!==0){phase=0;trip=pick();paint(phase);}
      }else if(!frame)frame=requestAnimationFrame(step);
    }
    const observer=new MutationObserver(sync);
    if(shell)observer.observe(shell,{attributes:true,attributeFilter:["hidden"]});
    observer.observe(tree,{attributes:true,attributeFilter:["data-running"]});
    observer.observe(launcher,{attributes:true,attributeFilter:["data-state"]});
    observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-page-hidden"]});
    reduce.addEventListener("change",sync);
    document.addEventListener("visibilitychange",sync);
    paint(0);
    sync();
  }

  function illustration(markup){
    return document.importNode(new DOMParser().parseFromString(markup,"image/svg+xml").documentElement,true);
  }
  // Store only catalog IDs. A saved choice never supplies SVG or CSS.
  const outfitKey="monkex-outfit";
  const original={color:"grape",hat:"beret"};
  function readOutfit(){
    let saved;
    try{saved=JSON.parse(localStorage.getItem(outfitKey));}catch{}
    const valid=(options,key)=>typeof key==="string"&&Object.hasOwn(options,key);
    return {color:valid(colors,saved?.color)?saved.color:original.color,
      hat:valid(hats,saved?.hat)?saved.hat:original.hat};
  }

  function mountWardrobe(){
    const panel=document.querySelector("#monkeeWardrobe");
    if(!panel)return;
    const lang=document.documentElement.lang.startsWith("en")?1:0;
    panel.querySelector(".outfit-preview").append(illustration(portrait()));
    const buttons=[];
    function choose(next){
      if(next.hat&&next.hat!==outfit.hat){
        // Keep the animated parent and its current transform intact.
        const art=illustration(svg(100,"hat",hatArt(next.hat))).firstElementChild;
        for(const cap of document.querySelectorAll(".orchard-monkey .mx-cap")){
          cap.replaceChildren(art.cloneNode(true));
        }
      }
      Object.assign(outfit,next);
      document.documentElement.style.setProperty("--monkee-fur",colors[outfit.color][2]);
      for(const {button,type,id} of buttons)button.setAttribute("aria-pressed",String(outfit[type]===id));
    }
    function save(next){
      choose(next);
      try{localStorage.setItem(outfitKey,JSON.stringify(outfit));}catch{}
    }
    function options(group,type,entries){
      const container=panel.querySelector(group);
      for(const [id,item] of Object.entries(entries)){
        const button=document.createElement("button");
        button.type="button";
        button.dataset[type]=id;
        button.title=item[lang];
        button.setAttribute("aria-label",button.title);
        if(type==="color")button.style.setProperty("--swatch",item[2]);
        else button.append(illustration(svg(100,"hat-sample",`<g transform="translate(0 22)">${item[2]}</g>`)));
        button.onclick=()=>save({[type]:id});
        buttons.push({button,type,id});
        container.append(button);
      }
    }
    options("#furOptions","color",colors);
    options("#hatOptions","hat",hats);
    choose(outfit);
    panel.querySelector("#outfitReset").onclick=()=>save(original);
    window.addEventListener("storage",event=>{
      if(event.key===outfitKey||event.key===null)choose(readOutfit());
    });
  }

  const outfit=readOutfit();
  document.documentElement.style.setProperty("--monkee-fur",colors[outfit.color][2]);
  document.querySelector("#brandMonkey").replaceChildren(illustration(portrait()));
  document.querySelector(".tree-monkey-sprite").replaceChildren(illustration(climber()));
  document.querySelector(".tree-canopy").prepend(illustration(palm()));
  document.documentElement.style.setProperty("--stem-x",stem.x);
  document.documentElement.style.setProperty("--stem-y",stem.y);
  const sprites={"banana":fruit(ripe),"banana-green":fruit(green),"banana-peel":peel(),"banana-coin":coin()};
  for(const [name,art] of Object.entries(sprites)){
    document.documentElement.style.setProperty("--"+name+"-image",'url("data:image/svg+xml,'+encodeURIComponent(art)+'")');
  }
  mountWardrobe();
  animateTree(document.querySelector("#petLauncher"));
})();
