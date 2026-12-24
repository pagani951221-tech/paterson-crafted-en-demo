// header ground, and the wall planner. The kitchen itself is kitchen.js
(()=>{const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],nav=q('.nav'),st=q('.pv');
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

// The change: drawers seen from above. They slide in from the left and the right in turn, and the next picture lies in them.
const PV = {
  d: 1700, w: .5,
  swap({ box, a, b, W, H, P, mv, el, copy }) {
    const n = P ? 6 : 4, h = H / n, f = Math.max(24, Math.min(W, H) * .045), k = f * .86;
    const wood = v => `linear-gradient(${v ? 90 : 0}deg,rgba(255,240,224,.5),rgba(255,240,224,0) 22%,rgba(60,28,10,0) 72%,rgba(60,28,10,.5)),repeating-linear-gradient(${v ? 91.5 : 1.5}deg,#b9835a 0 3px,#a87047 3px 5px,#c18d63 5px 9px,#b27a50 9px 11px)`;
    for (let i = 0; i < n; i++) {
      const y = Math.round(i * h), y1 = Math.round((i + 1) * h), s = i % 2 ? 1 : -1, t = .03 + .3 * ((i * (P ? 5 : 3)) % n) / n, X = W + f + k + 40;
      const d = el('fxl', box, `left:0;top:${y}px;width:${W}px;height:${y1 - y}px;overflow:visible`);
      // its shade on the drawers next to it
      mv(el('fxh', d, 'box-shadow:0 0 34px 6px rgba(24,10,2,.62)'), { opacity: 1 }, { opacity: 0 }, t + .5, t + .62, 'linear');
      const c = el('fxl', d, `left:0;top:0;width:${W}px;height:${y1 - y}px`); copy(b, c, 0, -y);
      // side boards, gone once the drawer is shut
      for (const e of [0, 1]) mv(el('fxl', d, `left:0;${e ? 'bottom' : 'top'}:0;width:100%;height:${f * .36}px;background:${wood(0)};box-shadow:0 0 12px rgba(24,10,2,.6)`), { opacity: 1 }, { opacity: 0 }, t + .44, t + .62, 'ease-in');
      // the front with its knob goes on past the edge of the screen
      el('fxl', d, `${s < 0 ? 'left' : 'right'}:100%;top:0;width:${f}px;height:100%;background:${wood(1)};box-shadow:0 0 22px rgba(24,10,2,.6)`);
      el('fxl', d, `${s < 0 ? 'left' : 'right'}:calc(100% + ${f}px);top:calc(50% - ${k / 2}px);width:${k * .8}px;height:${k}px;border-radius:${s < 0 ? '0 50% 50% 0' : '50% 0 0 50%'}/50%;background:radial-gradient(circle at 40% 30%,#dfe5ff,#5168d0 30%,#1F41C4 62%,#0f1f66)`);
      mv(d, { transform: `translateX(${s * X}px)` }, { transform: 'none' }, t, t + .62, 'cubic-bezier(.45,.05,.15,1)');
    }
    return a;
  }
};

// Photo version: one full-screen photograph per stop. Scrolling, the buttons, a sideways swipe or a tap on the picture bring the next one.
// How it changes is the site's own PV.swap: it puts the moving pieces into box and returns the scene that lies underneath; going back plays the same thing backwards.
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], { min, max, abs, round } = Math;
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, show = $('.pv'), wall = $('.pw', show), SC = $$('.ps', wall), SAY = $$('.py>*', show), TB = $$('[data-go]', show);
  const N = SC.length - 1, D = PV.d || 1100, EZ = 'cubic-bezier(.66,0,.2,1)';
  let cur = 0, want = 0, busy = false, hold = null, ht = 0, drift = [];
  const el = (c, p, css = '', html = '') => { const e = document.createElement('div'); e.className = c; e.style.cssText = css; e.innerHTML = html; p?.append(e); return e; };
  const poly = P => `polygon(${P.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',')})`;

  function prep(a, b, back) {
    const W = wall.clientWidth, H = wall.clientHeight, A = [], box = el('fx');
    box.setAttribute('aria-hidden', 'true');
    // a second copy of a whole scene, in the state it is in now
    const copy = (s, p, x = 0, y = 0) => {
      const c = s.cloneNode(true), t = getComputedStyle($('img', s)).transform;
      c.classList.add('on'); c.style.cssText += `;inset:auto;left:${x}px;top:${y}px;width:${W}px;height:${H}px`;
      $$('img', c).forEach(i => { i.style.transform = t; }); p?.append(c); return c;
    };
    // mv(piece, from, to, start 0..1, end 0..1, easing) or mv(piece, whole list of keyframes)
    const mv = (e, f, to, t0 = 0, t1 = 1, ez = EZ) => {
      let K = f;
      if (!Array.isArray(f)) { K = [{ ...f, offset: 0 }]; if (t0) K.push({ ...f, offset: t0 }); K.at(-1).easing = ez; K.push({ ...to, offset: t1 }); if (t1 < 1) K.push({ ...to, offset: 1 }); }
      A.push(e.animate(K, { duration: D, fill: 'both', direction: back ? 'reverse' : 'normal' })); return e;
    };
    // a window of radius R (css gives its shape) that moves and grows over the picture while scene b stands still behind it; f(0..1) gives x, y from the middle and the scale
    const iris = (R, css, f, t0 = 0, t1 = 1) => {
      const k0 = 2 * R / min(W, H), w = el('fxl', box, `left:${W / 2 - R}px;top:${H / 2 - R}px;width:${2 * R}px;height:${2 * R}px;${css}`), i = el('fxh', w), n = 44, K = [], L = [];
      copy(b, i, W / 2 * -1 + R, H / 2 * -1 + R);
      for (let j = 0; j <= n; j++) {
        const { x = 0, y = 0, s } = f(j / n), g = min(1, s * k0), o = t0 + (t1 - t0) * j / n;
        K.push({ transform: `translate(${x}px,${y}px) scale(${s})`, offset: o }); L.push({ transform: `scale(${min(k0, 1 / s)}) translate(${-x * g}px,${-y * g}px)`, offset: o });
      }
      [K, L].forEach(q => { if (t0) q.unshift({ ...q[0], offset: 0 }); if (t1 < 1) q.push({ ...q.at(-1), offset: 1 }); });
      mv(w, K); mv(i, L); return w;
    };
    // for coverings: scene a is there until the middle, then it is gone
    const till = (t = .5) => mv(copy(a, box), [{ opacity: 1, offset: 0 }, { opacity: 1, offset: t }, { opacity: 0, offset: t }, { opacity: 0, offset: 1 }]);
    const under = PV.swap({ box, a, b, W, H, P: W < H, copy, mv, el, poly, till, iris });
    if (!back && under == b) {
      $$('img', b).forEach(i => mv(i, { transform: 'scale(1.12)' }, { transform: 'none' }, .1, 1, 'cubic-bezier(.2,.6,.2,1)'));
      $$('.pt', b).forEach((e, i) => mv(e, { translate: '0 .4em', opacity: 0 }, { translate: '0 0', opacity: 1 }, min(.6, (PV.w ?? .4) + .08 * i), 1, 'cubic-bezier(.2,.7,.2,1)'));
    }
    return { box, A, under };
  }
  async function swing(a, b, back) {
    const { box, A, under } = prep(a, b, back);
    under.classList.add('on'); wall.append(box); (under == b ? a : b).classList.remove('on');
    await Promise.all(A.map(x => x.finished));
    (back ? a : b).classList.add('on'); (back ? b : a).classList.remove('on'); A.forEach(x => x.cancel()); box.remove();
  }
  const ready = s => Promise.race([Promise.all($$('img', s).map(m => { m.loading = 'eager'; return m.decode().catch(() => { }); })), new Promise(r => setTimeout(r, 900))]);
  const ui = i => {
    show.dataset.i = i;
    const s = SC[i].style;
    document.documentElement.style.setProperty('--hk', s.getPropertyValue('--h') || s.getPropertyValue('--k'));
    SAY.forEach((e, k) => e.classList.toggle('on', k == i));
    TB.forEach(e => e.setAttribute('aria-pressed', e.dataset.go == i));
    dispatchEvent(new CustomEvent('stop', { detail: i }));
  };
  // while a picture stands still the camera moves in a little
  const live = () => { drift.forEach(d => d.cancel()); if (!RM) drift = $$('img', SC[cur]).map(i => i.animate([{ transform: 'none' }, { transform: 'scale(1.05)' }], { duration: 9000, easing: 'cubic-bezier(.35,0,.65,1)', fill: 'forwards' })); };
  async function go(i) {
    want = i; ui(i); if (busy) return; busy = true;
    while (cur != want) {
      const a = cur, b = want;
      await ready(SC[b]);
      if (!RM) await swing(SC[min(a, b)], SC[max(a, b)], b < a);
      cur = b; SC.forEach((s, k) => s.classList.toggle('on', k == b)); live();
    }
    busy = false;
  }
  const span = () => show.offsetHeight - innerHeight, at = () => round(min(1, max(0, (scrollY - show.offsetTop) / span())) * N);
  // a button goes straight to its picture; the scroll position follows without playing the ones in between
  const jump = i => {
    hold = show.offsetTop + span() * i / N; clearTimeout(ht); ht = setTimeout(() => { hold = null; }, 1800);
    scrollTo({ top: hold, behavior: RM ? 'instant' : 'smooth' }); go(i);
  };
  addEventListener('scroll', () => {
    if (hold != null) { if (abs(scrollY - hold) < 3) hold = null; return; }
    const i = at(); if (i != want) go(i);
  }, { passive: true });
  ['wheel', 'touchstart'].forEach(e => addEventListener(e, () => { hold = null; }, { passive: true }));
  TB.forEach(b => b.addEventListener('click', () => jump(+b.dataset.go)));
  let x0 = 0, y0 = 0;
  wall.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  wall.addEventListener('pointerup', e => {
    if (e.button || e.target.closest('a,button,label')) return;
    const x = e.clientX - x0, y = e.clientY - y0, i = abs(x) > 44 && abs(x) > 1.4 * abs(y) ? want - Math.sign(x) : abs(x) + abs(y) < 9 ? want + 1 : want;
    if (i != want && i >= 0 && i <= N) jump(i);
  });
  // the first time such layers are drawn costs a hitch: draw the middle of one change once, almost transparent, right after loading
  addEventListener('load', async () => {
    for (const s of SC) await ready(s);
    if (RM || busy || cur) return;
    const { box, A } = prep(SC[0], SC[1]);
    box.style.opacity = .004;
    A.forEach(x => { if (box.contains(x.effect.target)) { x.pause(); x.currentTime = D * .45; } else x.cancel(); });
    wall.append(box); setTimeout(() => { A.forEach(x => x.cancel()); box.remove(); }, 250);
  });
  ui(0); live(); if (at()) go(at());
})();
