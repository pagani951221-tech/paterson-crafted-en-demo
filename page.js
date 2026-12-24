// header ground, and the wall planner. The kitchen itself is kitchen.js
(()=>{const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],nav=q('.nav'),st=q('.story');
const solid=()=>nav.classList.toggle('solid',st.getBoundingClientRect().bottom<innerHeight-6);addEventListener('scroll',solid,{passive:true});addEventListener('resize',solid);solid();
const TYPES={tall:'Tall pantry',drawers:'Drawers',doors:'Cupboard',shelves:'Open shelves',oven:'Oven',gap:'Left open'},NAME={oak:'oak',walnut:'walnut',paint:'painted'},pw=q('#pw'),pan=q('.pan'),W=q('#w'),types=q('.types');
let plan=['tall','drawers','oven','doors','shelves','drawers'],sel=2,mm=3600,wood='walnut',k=.3;
types.innerHTML=Object.entries(TYPES).map(([t,n])=>`<button type="button" data-t="${t}">${n}</button>`).join('');
// fronts: every piece looks up its own place on one sheet, so the figure runs on. Heights in mm from the floor
const F={tall:[[104,851],[851,2250]],drawers:[[104,387],[387,672],[672,850]],doors:[[104,850]],oven:[[104,248]],shelves:[],gap:[]};
const draw=()=>{const n=Math.round(mm/600),pad=innerWidth<760?110:260;while(plan.length<n)plan.splice(-1,0,['drawers','doors','shelves'][plan.length%3]);while(plan.length>n)plan.splice(-2,1);sel=Math.min(sel,n-1);
  const vw=document.documentElement.clientWidth,bw=mm/n;k=Math.max(46/bw,Math.min(vw/(mm+pad*2),Math.min(innerHeight*.54,600)/2400));const X=Math.max(pad,(vw/k-mm)/2),full=Math.max(vw,(mm+2*X)*k),P=v=>(v*k).toFixed(2)+'px',at=(x,w,a,b)=>`left:${P(x)};width:${P(w)};bottom:${P(a)};height:${P(b-a)}`;
  pw.style.cssText=`width:${full}px;height:calc(${P(2400)} + 34px);--fl:${P(150)}`;pw.dataset.w=wood;const had=document.activeElement?.classList?.contains('bay');let h='',run=[];
  plan.forEach((t,i)=>{const x=i*bw,g=1.5;h+=`<button type="button" class="bay ${t}" data-i="${i}" aria-pressed="${i==sel}" aria-label="Bay ${i+1}: ${TYPES[t]}" style="${at(X+x,bw,150,150+(t=='tall'?2250:902))}">`+(t=='gap'?'':`<i class="box" style="${at(0,bw,100,t=='tall'?2250:858)}"></i>`)+F[t].map(([a,b])=>`<i class="fr" style="${at(g,bw-2*g,a+g,b-g)};background-size:${P(6000)} ${P(2180)};background-position:${P(-x-g)} ${P(-(2270-b+g))}"></i>`).join('')+(t=='oven'?`<i class="ov" style="${at(g,bw-2*g,250,850)}"></i>`:t=='shelves'?`<i class="sh" style="${at(0,bw,104,858)}"></i>`:'')+(t=='gap'?'':`<i class="pl" style="${at(0,bw,0,100)}"></i>`)+'</button>';
    if(t!='tall'){const l=run.at(-1);l&&l[1]==x?l[1]=x+bw:run.push([x,x+bw])}});
  h+=run.map(([a,b])=>`<i class="top" style="${at(X+a,b-a,150+872,150+902)}"></i>`).join('')+`<i class="sun"></i><span class="mm" style="left:${P(X)};width:${P(mm)}" aria-hidden="true"><b>${mm} mm</b></span>`;pw.innerHTML=h;if(had)qa('.bay')[sel].focus();mark()};
const mark=()=>{qa('.bay').forEach((b,i)=>b.setAttribute('aria-pressed',i==sel));qa('.types button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==plan[sel]));qa('.sw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w==wood));const n=plan.length;
  q('#sum').textContent=`${n} bays, each about ${Math.round(mm/n)} mm wide, ${wood=='paint'?'with painted':'in '+NAME[wood]} fronts.`;
  q('#mail').href=`mailto:tony@patersoncrafted.co.nz?subject=${encodeURIComponent(`Cabinets for a ${mm} mm wall`)}&body=${encodeURIComponent(`Hi Tony,\n\nI have a wall about ${mm} mm wide. From left to right I'm thinking of:\n\n${plan.map((t,i)=>`${i+1}. ${TYPES[t]}`).join('\n')}\n\nFronts: ${NAME[wood]}\n\nCould we talk it through?\n\nThank you`)}`};
const see=()=>{const b=qa('.bay')[sel];if(pan.scrollWidth>pan.clientWidth+2)pan.scrollTo({left:b.offsetLeft+b.offsetWidth/2-pan.clientWidth/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
pw.addEventListener('click',e=>{const b=e.target.closest('.bay');if(b){sel=+b.dataset.i;mark();see()}});
types.addEventListener('click',e=>{const t=e.target.closest('[data-t]')?.dataset.t;if(t&&t!=plan[sel]){plan[sel]=t;draw()}});
q('.sw').addEventListener('click',e=>{const w=e.target.closest('[data-w]')?.dataset.w;if(w){wood=w;draw()}});
const width=v=>{mm=Math.min(6000,Math.max(1800,Math.round(v/10)*10));draw()};
W.addEventListener('input',()=>{const v=+W.value;if(v>=1800&&v<=6000)width(v)});W.addEventListener('change',()=>{width(+W.value||mm);W.value=mm});
qa('.num button').forEach(b=>b.addEventListener('click',()=>{width(mm+ +b.dataset.d);W.value=mm}));
let vw=0;addEventListener('resize',()=>{if(innerWidth!=vw){vw=innerWidth;draw()}});vw=innerWidth;draw()})();
