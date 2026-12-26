/* ===== Colour tab redesign (board ColourTab.dc.html, Rin 12-13 "update colour in the code"):
   Palette edits through the Hue Orbit, touch-to-show on canvas, Colourways. Plain words (Rin 12-12 9:52 PM). ===== */
const CT=(()=>{const TAU=Math.PI*2,CM=.2;
 const mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
 /* ---------- colour words (no jargon) ---------- */
 const lchOf=hx=>{const o=cmOk(cmRgbOf(hx));return[o[0],Math.hypot(o[1],o[2]),(Math.atan2(o[2],o[1])*180/Math.PI+360)%360]};
 const HUEN=[[20,'pink'],[45,'red'],[70,'orange'],[100,'yellow'],[150,'green'],[195,'teal'],[235,'blue'],[290,'purple'],[340,'violet'],[361,'pink']];
 function words(hx){const [L,C,h]=lchOf(hx);const hue=C<.025?'grey':HUEN.find(q=>h<q[0])[1];const st=C<.025?'':C<.06?'soft ':C<.12?'':'bold ';const lt=L<.38?'dark ':L<.55?'deep ':L<.75?'':L<.88?'light ':'pale ';if(hue==='grey'&&L>.9)return'off-white';if(hue==='grey'&&L<.2)return'near black';return(st+lt+hue).trim()}
 const inG=(L,C,h)=>{const r=h*Math.PI/180;return cmIn(cmRgbRaw(L,C*Math.cos(r),C*Math.sin(r)))};
 const maxC=(L,h)=>{let lo=0,hi=.4;for(let k=0;k<16;k++){const m=(lo+hi)/2;inG(L,m,h)?lo=m:hi=m}return lo};
 const hexL=(L,C,h)=>cmHex(cmLch(L,Math.min(C,maxC(L,h)),h));
 /* ---------- edited palette '__e' (kept in S.pEd, rebuilt on every sync) ---------- */
 function buildE(){const e=S.pEd;if(!e||!e.s)return null;PAL.__e={n:e.n||'Edited',bg:e.bg,s:e.s.slice(),a:e.a,cols:(e.cols||[]).slice(),edited:1};if(relL(hex(e.bg))>.35)PAL.__e.light=1;return PAL.__e}
 function init(){for(const k of['pEd'])if(!LOOKK.includes(k))LOOKK.push(k);for(const k of['pEd'])if(!KEEP.includes(k))KEEP.push(k);buildE();
  try{const _s=sync;sync=function(){buildE();return _s.apply(this,arguments)}}catch(_){}
  /* one open row at a time in Colour (board decision 3) */
  document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.panel[data-panel="colour"] .crHead');if(!h)return;const row=h.closest('.crow');setTimeout(()=>{if(!row.classList.contains('open'))return;row.parentNode.querySelectorAll('.crow.open').forEach(r=>{if(r!==row){const hh=r.querySelector('.crHead');hh&&hh.click()}})},0)},true)}
 const cur=()=>PAL[S.palette]||PAL.ember;
 const curCols=()=>palCols(cur());
 function ensureEd(){if(S.palette==='__e'&&S.pEd)return;const p=cur(),L=palCols(p);S.pEd={n:p.n||'Palette',bg:p.bg,s:p.s.slice(),a:p.a,cols:L.slice(),from:S.palette==='__w'?S.pwBase:S.palette,link:(S.pEd&&S.pEd.link)||'free'};buildE();try{pwReset()}catch(_){}S.pwBase='__e';S.palette='__e'}
 function setCol(i,nw){const e=S.pEd,old=e.cols[i];if(!old||old===nw)return;e.s=e.s.map(c=>c===old?nw:c);if(e.a===old)e.a=nw;e.cols=e.cols.map((c,j)=>j===i?nw:c);buildE()}
 /* ---------- show on canvas: everything that doesn't use the colour dims (real pixels) ---------- */
 let ov=null,cap=null,hideT=0;
 /* 12-17 fix (Rin: "the heck is this?"): the overlay was computed at <=700 px and drawn stretched over the art, and a pixel
    counted as "this colour" only within a hard distance of the exact swatch. Soft focus, Soft marks, blur and anti-aliasing
    mix the colour with the background, so only the solid cores matched: the rest of each mark was covered, the cores showed
    as jagged low-res blobs, and the whole piece looked washed out. Now: up to 1400 px, a pixel matches by how close it lies
    to the line from the background to the colour (any see-through amount of it counts), and the dimming fades with the match
    instead of switching on and off. After dragging the wheel or ladder only the caption shows, so the result stays visible. */
 function show(hx,caption,hold,capOnly){const cv=document.getElementById('cv');if(!cv||!cv.width)return;clearTimeout(hideT);
  const r=cv.getBoundingClientRect();if(r.width<4)return;const k=cv.width/Math.min(cv.width,1400),w=Math.max(1,Math.round(cv.width/k)),h=Math.max(1,Math.round(cv.height/k));
  if(!ov){ov=mk('canvas','ctOv');ov.setAttribute('aria-hidden','true');(cv.parentNode||document.body).insertBefore(ov,cv.nextSibling);cap=mk('div','ctCap');cap.setAttribute('role','status');document.body.appendChild(cap)}
  let hit=0;if(capOnly){if(ov)ov.classList.remove('on')}else{
  ov.width=w;ov.height=h;const x=ov.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(cv,0,0,w,h);const im=x.getImageData(0,0,w,h),d=im.data,t=cmOk(cmRgbOf(hx)),bg=cmRgbOf((PALE()||{bg:'#000'}).bg),b=cmOk(bg),v=[t[0]-b[0],t[1]-b[1],t[2]-b[2]],vv=v[0]*v[0]+v[1]*v[1]+v[2]*v[2];
  /* match 0..1: 1 = this colour at any strength over the background (on the bg->colour line, at least a quarter of the way), 0 = something else */
  const memo=new Map(),cl=q=>q<0?0:q>1?1:q;for(let i=0;i<d.length;i+=4){const key=(d[i]>>2)<<12|(d[i+1]>>2)<<6|(d[i+2]>>2);let m=memo.get(key);if(m===undefined){const o=cmOk([d[i],d[i+1],d[i+2]]),pb=[o[0]-b[0],o[1]-b[1],o[2]-b[2]];let u=vv>1e-6?(pb[0]*v[0]+pb[1]*v[1]+pb[2]*v[2])/vv:1;u=cl(u);const dl=Math.hypot(pb[0]-u*v[0],pb[1]-u*v[1],pb[2]-u*v[2]),dt=Math.hypot(o[0]-t[0],o[1]-t[1],o[2]-t[2]);
    m=Math.max(cl(1-(dt-.05)/.05),Math.min(cl(1-(dl-.025)/.04),cl((u-.12)/.16)));memo.set(key,m)}
   if(m>.5)hit++;d[i]=bg[0];d[i+1]=bg[1];d[i+2]=bg[2];d[i+3]=Math.round(255*.72*(1-m))}
  x.putImageData(im,0,0);const pr=ov.offsetParent?ov.offsetParent.getBoundingClientRect():{left:0,top:0},wl=(document.querySelector('.wall')||cv).getBoundingClientRect(),bn=document.querySelector('section.bench'),bt=bn&&bn.offsetParent&&!document.body.classList.contains('dfW')?bn.getBoundingClientRect().top:innerHeight,vt=Math.max(r.top,wl.top,0),vb=Math.min(r.bottom,wl.bottom,bt);
  Object.assign(ov.style,{left:(r.left-pr.left)+'px',top:(r.top-pr.top)+'px',width:r.width+'px',height:r.height+'px',clipPath:`inset(${Math.max(0,vt-r.top)}px ${Math.max(0,r.right-Math.min(r.right,wl.right))}px ${Math.max(0,r.bottom-vb)}px ${Math.max(0,Math.max(r.left,wl.left)-r.left)}px)`});ov.classList.add('on')}
  const rr=(document.querySelector('.wall')||cv).getBoundingClientRect();cap.textContent=caption+(capOnly||hit?'':' · not on the canvas right now');cap.style.top=(Math.max(rr.top,0)+12)+'px';cap.style.left=(rr.left+rr.width/2)+'px';cap.classList.add('on');
  if(!hold)hideT=setTimeout(hide,1400)}
 function hide(){clearTimeout(hideT);if(ov)ov.classList.remove('on');if(cap)cap.classList.remove('on')}
 /* ---------- Palette body: big swatch strip + Hue Orbit + ladder + "move together as" ---------- */
 const LINKS={even:['Even spread',[0,120,240]],opp:['Opposites',[0,180]],near:['Neighbours',[0,30,60]],free:['Free',[20,163,291]]};
 /* the wheel's own ring of hues, with the colours standing on it as they would */
 const linkIc=k=>{const at=(d,r)=>[24+r*Math.cos((d-90)*Math.PI/180),24+r*Math.sin((d-90)*Math.PI/180)].map(v=>v.toFixed(1)).join(' '),pts=LINKS[k][1];
  return`<svg width="48" height="48" viewBox="-.6 -.6 49.2 49.2" aria-hidden="true">${Array.from({length:24},(_,i)=>`<path d="M${at(i*15-.6,20)}A20 20 0 0 1 ${at(i*15+15.6,20)}" fill="none" stroke="${hexL(.72,.13,i*15+7)}" stroke-width="4"/>`).join('')}${k==='free'?'':`<path d="M${pts.map(d=>at(d,20)).join('L')}${pts.length>2&&k==='even'?'Z':''}" fill="none" stroke="currentColor" stroke-width="2"/>`}${pts.map(d=>`<circle cx="${at(d,20).split(' ')[0]}" cy="${at(d,20).split(' ')[1]}" r="4.6" fill="currentColor"/>`).join('')}</svg>`};
 function palette(b,commit){let act=0,DN=null;const box=mk('div','ctPal');b.appendChild(box);
  const strip=mk('div','ctStrip');box.appendChild(strip);const nm=mk('div','ctName');box.appendChild(nm);
  const wrap=mk('div','ctOrbWrap');box.appendChild(wrap);const oc=mk('canvas','ctOrb');oc.setAttribute('role','slider');oc.setAttribute('aria-label','Colour and boldness');oc.tabIndex=0;const lc=mk('canvas','ctLad');lc.setAttribute('role','slider');lc.setAttribute('aria-label','Dark to light');lc.tabIndex=0;wrap.appendChild(oc);wrap.appendChild(lc);
  const leg=mk('div','ctLeg','<span>Around: colour</span><span>In / out: grey ↔ bold</span><span>Ladder: dark ↔ light</span>');box.appendChild(leg);
  const lg=mk('div','grp ctLines','<div class="why" hidden></div>');box.appendChild(lg);const LN=[];
  /* the same three values as straight lines: what Compose shows in place of the wheel and the ladder */
  const line=(label,mn,mx,st,f,get,set)=>{const L=mk('label','lbl',`<span class="lt">${label}</span> <b></b>`),i=mk('input');i.type='range';i.min=mn;i.max=mx;i.step=st;i.value=get();lg.append(L,i);makeTuner(i,f);const b=L.querySelector('b');b.textContent=f(+i.value);let t=0;
   i.addEventListener('input',()=>{b.textContent=f(+i.value);lastH=lchOf(curCols()[act]||'#888')[2];t=1;set(+i.value);t=0;if(!window.UW_SCRUB)commit(400);else commit(700,true)});LN.push(()=>{if(t||window.UW_SCRUB)return;const v=Math.round(get()/st)*st;if(Math.abs(+i.value-v)>st/2)i.value=v;b.textContent=f(+i.value);if(i._tun)i._tun()})};
  const now=()=>lchOf(curCols()[act]||'#888'),lin=(k,v)=>{const [La,C,h]=now();if(k==='l'){ensureEd();setCol(act,hexL(v/100,C,h));S.preset='';req();drawOrb();drawStrip();nm.textContent=name()}else{const sc=window.UW_SCRUB;applyHC(k==='h'?v:h,k==='c'?v/100*CM:C);window.UW_SCRUB=sc}};
  const ll=mk('div','lbl ctLinkL','<span class="lt">Colours move together as</span> <b></b>');box.appendChild(ll);const lk=mk('div','chips ctLinks');box.appendChild(lk);
  for(const k in LINKS){const bt=mk('button','chip ctLink');bt.type='button';bt.dataset.k=k;bt.innerHTML=linkIc(k);bt.setAttribute('aria-label',LINKS[k][0]);bt.title=LINKS[k][0];bt.onclick=e=>{e.stopPropagation();relink(k)};lk.appendChild(bt)}
  const name=()=>`Colour ${act+1} · ${words(curCols()[act]||'#888')}`;
  function relink(k){ensureEd();S.pEd.link=k;if(k!=='free'){const L=S.pEd.cols,n=L.length,[La,Ca,ha]=lchOf(L[act]);L.forEach((c,j)=>{if(j===act)return;const q=(j-act+n)%n,[Lj,Cj]=lchOf(c);let h=ha;if(k==='even')h=ha+q*360/n;else if(k==='opp')h=ha+(q%2?180:0)+(q>1?(q%2?1:-1)*14*Math.floor(q/2):0);else h=ha+28*q*(q%2?1:-1)*.5+ (q%2?14:0);setCol(j,hexL(Lj,Math.max(Cj,.03),((h%360)+360)%360))})}commit(0);up()}
  /* geometry */
  const G=()=>{const W=oc.clientWidth||236,dpr=Math.min(3,Math.max(2,devicePixelRatio||1));return{W,dpr,c:W/2,R:W/2-28,rim:W/2-11}};
  const discC=new Map();function disc(L,n){const key=Math.round(L*100);let im=discC.get(key);if(im)return im;const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),D=x.createImageData(n,n),d=D.data;
   for(let y=0;y<n;y++)for(let X=0;X<n;X++){const dx=(X+.5)/n*2-1,dy=(y+.5)/n*2-1,r=Math.hypot(dx,dy);if(r>1)continue;const h=(Math.atan2(dy,dx)*180/Math.PI+90+360)%360,C=r*CM,rr=h*Math.PI/180,q=cmRgbRaw(key/100,C*Math.cos(rr),C*Math.sin(rr));if(!cmIn(q))continue;const i=(y*n+X)*4;d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255}
   x.putImageData(D,0,0);if(discC.size>24)discC.clear();discC.set(key,c);return c}
  const P=(g,h,C)=>[g.c+C/CM*g.R*Math.cos((h-90)*Math.PI/180),g.c+C/CM*g.R*Math.sin((h-90)*Math.PI/180)];
  /* what the wheel and the ladder stand at, for a screen reader */const say=()=>{const [l,C,h]=now(),b=Math.round(C/CM*100),v=Math.round(l*100);for(const [e,n,t,mx] of [[oc,Math.round(h)%360,'hue '+Math.round(h)%360+' degrees, boldness '+b+'%',359],[lc,v,v+'% light',100]]){if(e.getAttribute('aria-valuetext')===t)continue;e.setAttribute('aria-valuemin',0);e.setAttribute('aria-valuemax',mx);e.setAttribute('aria-valuenow',n);e.setAttribute('aria-valuetext',t)}};
  function drawOrb(){say();const g=G(),L=curCols(),x=oc.getContext('2d');oc.style.height=g.W+'px';if(oc.width!==Math.round(g.W*g.dpr)){oc.width=oc.height=Math.round(g.W*g.dpr)}x.setTransform(g.dpr,0,0,g.dpr,0,0);x.clearRect(0,0,g.W,g.W);
   const ink=getComputedStyle(document.documentElement).getPropertyValue('--df-pri').trim()||'#141414',line=getComputedStyle(document.documentElement).getPropertyValue('--df-line').trim()||'#ddd';
   const [La,Ca,ha]=lchOf(L[act]||'#888');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(disc(La,150),g.c-g.R,g.c-g.R,g.R*2,g.R*2);
   x.setLineDash([3,3]);x.strokeStyle=ink;x.globalAlpha=.5;x.beginPath();for(let h=0;h<=360;h+=4){const p=P(g,h,Math.min(maxC(La,h),CM));h?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])}x.stroke();x.setLineDash([]);x.globalAlpha=1;
   x.strokeStyle=line;x.beginPath();x.arc(g.c,g.c,g.rim,0,TAU);x.stroke();
   L.forEach((c,i)=>{const [Li,Ci,hi]=lchOf(c),rp=P(g,hi,g.rim/g.R*CM);if(i===act){const dp=P(g,hi,Math.min(Ci,CM));x.strokeStyle=ink;x.lineWidth=1;x.beginPath();x.moveTo(rp[0],rp[1]);x.lineTo(dp[0],dp[1]);x.stroke();x.fillStyle=c;x.beginPath();x.arc(dp[0],dp[1],14,0,TAU);x.fill();x.lineWidth=3.5;x.strokeStyle='#fff';x.stroke();x.lineWidth=1.5;x.strokeStyle=ink;x.beginPath();x.arc(dp[0],dp[1],16,0,TAU);x.stroke()}
    x.fillStyle=c;x.beginPath();x.roundRect(rp[0]-8,rp[1]-8,16,16,5);x.fill();x.lineWidth=i===act?2:1.5;x.strokeStyle=i===act?ink:'#fff';x.stroke()});
   /* ladder */
   const H=g.W,lw=58;lc.style.height=H+'px';lc.style.width=lw+'px';if(lc.width!==Math.round(lw*g.dpr)||lc.height!==Math.round(H*g.dpr)){lc.width=Math.round(lw*g.dpr);lc.height=Math.round(H*g.dpr)}const y=lc.getContext('2d');y.setTransform(g.dpr,0,0,g.dpr,0,0);y.clearRect(0,0,lw,H);
   const Y=Lv=>H-16-(Lv-.12)/.86*(H-32);for(let k=0;k<48;k++){const Lv=.12+k/48*.86;y.fillStyle=hexL(Lv,Math.min(Ca,.03),ha);y.fillRect(8,Y(Lv+.86/48),12,(H-32)/48+.6)}
   y.font='500 10px -apple-system,system-ui,sans-serif';y.textAlign='center';y.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--df-sec').trim()||'#666';y.fillText('light',14,10);y.fillText('dark',14,H-3);
   L.forEach((c,i)=>{const [Li]=lchOf(c),yy=Y(Li);y.strokeStyle=ink;y.lineWidth=i===act?2:1;y.beginPath();y.moveTo(20,yy);y.lineTo(29,yy);y.stroke();y.fillStyle=c;y.beginPath();y.roundRect(30,yy-8,24,16,5);y.fill();y.strokeStyle=i===act?ink:'rgba(0,0,0,.18)';y.lineWidth=i===act?2:1;y.stroke()})}
  function drawStrip(){if(DN)DN.up();const L=curCols();if(strip.dataset.sig!==L.join()+act){strip.dataset.sig=L.join()+act;strip.innerHTML='';L.forEach((c,i)=>{const s=mk('button','ctSw'+(i===act?' on':''));s.type='button';s.style.background=c;s.setAttribute('aria-label',`Colour ${i+1}, ${words(c)}`);s.setAttribute('aria-pressed',i===act);
    s.addEventListener('pointerdown',e=>{act=i;up();show(c,`Colour ${i+1} · ${words(c)}`,true)});const end=()=>hideT=setTimeout(hide,900);s.addEventListener('pointerup',end);s.addEventListener('pointercancel',end);s.addEventListener('pointerleave',()=>{if(ov&&ov.classList.contains('on'))end()});s.onclick=e=>e.stopPropagation();strip.appendChild(s)})}}
  /* dragging */
  let drag=null,lastH=null;line('Hue',0,359,1,v=>Math.round(v)+'°',()=>now()[2],v=>lin('h',v));line('Boldness',0,100,1,v=>Math.round(v)+'%',()=>now()[1]/CM*100,v=>lin('c',v));line('Lightness',12,98,1,v=>Math.round(v)+'%',()=>now()[0]*100,v=>lin('l',v));
  function fromOrb(e){const g=G(),r=oc.getBoundingClientRect(),px=(e.clientX-r.left)*g.W/r.width-g.c,py=(e.clientY-r.top)*g.W/r.height-g.c;const h=(Math.atan2(py,px)*180/Math.PI+90+360)%360,C=Math.min(CM,Math.hypot(px,py)/g.R*CM);return[h,C]}
  function applyHC(h,C){ensureEd();const L=S.pEd.cols,[La]=lchOf(L[act]),[,,h0]=lchOf(L[act]);const nw=hexL(La,C,h);setCol(act,nw);if(S.pEd.link&&S.pEd.link!=='free'&&lastH!=null){const dh=h-lastH;L.forEach((c,j)=>{if(j===act)return;const [Lj,Cj,hj]=lchOf(c);setCol(j,hexL(Lj,Cj,((hj+dh)%360+360)%360))})}lastH=h;S.preset='';try{window.UW_SCRUB=1}catch(_){}req();drawOrb();drawStrip();nm.textContent=name()}
  function applyL(e){ensureEd();const g=G(),r=lc.getBoundingClientRect(),yy=(e.clientY-r.top)*g.W/r.height,Lv=Math.max(.12,Math.min(.98,.12+(g.W-16-yy)/(g.W-32)*.86)),[,C,h]=lchOf(S.pEd.cols[act]);setCol(act,hexL(Lv,C,h));S.preset='';try{window.UW_SCRUB=1}catch(_){}req();drawOrb();drawStrip();nm.textContent=name()}
  /* a finger holds only what it starts on: the colour itself, or its mark on the ladder. Anywhere else it scrolls the page, and a tap still sets the colour there */
  let tap=null;for(const c of [oc,lc]){c.addEventListener('touchstart',e=>{if(drag&&e.cancelable)e.preventDefault()},{passive:false});c.addEventListener('pointerup',e=>{const t=tap;tap=null;if(t&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<8)t.go()});c.addEventListener('pointercancel',()=>{tap=null})}
  oc.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();oc.setPointerCapture&&oc.setPointerCapture(e.pointerId);const [h,C]=fromOrb(e);const L=curCols();
   /* touching a rim square picks that colour instead of moving the active one */
   const g=G();for(let i=0;i<L.length;i++){const [,,hi]=lchOf(L[i]),rp=P(g,hi,g.rim/g.R*CM),r=oc.getBoundingClientRect(),px=(e.clientX-r.left)*g.W/r.width,py=(e.clientY-r.top)*g.W/r.height;if(Math.hypot(px-rp[0],py-rp[1])<12){act=i;up();show(L[i],name());return}}
   const dp=P(g,lchOf(L[act])[2],Math.min(lchOf(L[act])[1],CM)),q=oc.getBoundingClientRect();if(e.pointerType!=='mouse'&&Math.hypot((e.clientX-q.left)*g.W/q.width-dp[0],(e.clientY-q.top)*g.W/q.height-dp[1])>30){tap={x:e.clientX,y:e.clientY,go:()=>{lastH=lchOf(curCols()[act])[2];applyHC(h,C);drag='o';upd()}};return}
   drag='o';lastH=lchOf(L[act])[2];applyHC(h,C)});
  lc.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();lc.setPointerCapture&&lc.setPointerCapture(e.pointerId);{const g=G(),r=lc.getBoundingClientRect(),y=(e.clientY-r.top)*g.W/r.height,at=g.W-16-(lchOf(curCols()[act]||'#888')[0]-.12)/.86*(g.W-32);if(e.pointerType!=='mouse'&&Math.abs(y-at)>22){tap={x:e.clientX,y:e.clientY,go:()=>{applyL(e);drag='l';upd()}};return}}drag='l';applyL(e)});
  const mv=e=>{if(drag==='o'){const [h,C]=fromOrb(e);applyHC(h,C)}else if(drag==='l')applyL(e)};oc.addEventListener('pointermove',mv);lc.addEventListener('pointermove',mv);
  const upd=()=>{if(!drag)return;drag=null;lastH=null;try{window.UW_SCRUB=0}catch(_){}commit(0);setTimeout(()=>show(curCols()[act],name(),false,true),260)};['pointerup','pointercancel'].forEach(t=>{oc.addEventListener(t,upd);lc.addEventListener(t,upd)});
  oc.addEventListener('keydown',e=>{const L=curCols(),[La,C,h]=lchOf(L[act]);let q=null;if(e.key==='ArrowLeft')q=[h-5,C];if(e.key==='ArrowRight')q=[h+5,C];if(e.key==='ArrowUp')q=[h,C+.01];if(e.key==='ArrowDown')q=[h,Math.max(0,C-.01)];if(!q)return;e.preventDefault();lastH=h;applyHC((q[0]+360)%360,Math.min(CM,q[1]));try{window.UW_SCRUB=0}catch(_){}commit(400)});
  [oc,lc,box].forEach(el=>el.addEventListener('click',e=>e.stopPropagation()));
  /* the donut: the same palette and the same changes as the wheel */
  DN=CDN.make({box,strip,nm,cols:curCols,act:()=>act,lch:lchOf,hex:hexL,up:()=>up(),pick:i=>{act=i;up();show(curCols()[i],name())},start:i=>{act=i;lastH=lchOf(curCols()[i])[2]},move:(h,C)=>applyHC(h,C),light:(v,live)=>{lin('l',v*100);if(live)try{window.UW_SCRUB=1}catch(_){}else commit(400)},
   end:()=>{lastH=null;try{window.UW_SCRUB=0}catch(_){}commit(0);setTimeout(()=>show(curCols()[act],name(),false,true),260)}});
  function up(){const L=curCols();if(act>=L.length)act=0;for(const f of LN)f();drawStrip();nm.innerHTML=`<b>Colour ${act+1}</b> · ${words(L[act]||'#888')}`;const lnk=S.palette==='__e'&&S.pEd?S.pEd.link||'free':'free';lk.querySelectorAll('.chip').forEach(bt=>bt.setAttribute('aria-pressed',bt.dataset.k===lnk));ll.lastElementChild.textContent=LINKS[lnk][0];if(box.offsetParent)requestAnimationFrame(drawOrb)}
  if(window.IntersectionObserver)new IntersectionObserver(es=>{if(es.some(q=>q.isIntersecting))up()}).observe(box);
  return{up}}
 /* ---------- Colourways: saved palette + colour-by + edges + background, with a real thumbnail ---------- */
 /* Colourways are stored records (UWStore, schema 1). putWays resolves true only after every change was written and read back; the caller reports a failure (spec palette-colourway-fixes 4) */
 const ways=()=>UWStore.state.colourways.slice(),putWays=a=>uwSync('colourways',a,true);
 const PALK=['palette','pwBase','pwVar','pwHue','pwWarm','pwViv','pwCon','mpal','palMeth','pEd','mono','palCur','palMine'],EDGE=['cOpa','cBg','cBgI'];
 const MAPKEYS=()=>{const M=window.__MAPK||{};return Object.values(M).map(m=>m.key)},MAPS=MAPKEYS;/* every medium's Colour by key (today Formula, Score, Burst have one) */
 const pick=ks=>Object.fromEntries(ks.filter(k=>S[k]!==undefined).map(k=>[k,JSON.parse(JSON.stringify(S[k]))]));
 const canon=v=>v&&typeof v==='object'?(Array.isArray(v)?'['+v.map(canon).join(',')+']':'{'+Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}'):JSON.stringify(v);
 const sigOf=w=>canon([w.pal||{},w.map||{},w.edge||{}]);/* equality over the full saved set */
 let nt=null,nT=0;function note(m,undo){if(!nt){nt=mk('div','stNote');nt.setAttribute('role','status');document.body.appendChild(nt)}clearTimeout(nT);nt.innerHTML='';nt.appendChild(mk('span','',esc(m)));if(undo){const b=mk('button','stNoteB','Undo');b.type='button';b.onclick=()=>{nt.classList.remove('on');undo()};nt.appendChild(b)}requestAnimationFrame(()=>nt.classList.add('on'));nT=setTimeout(()=>nt.classList.remove('on'),undo?2400:2000)}
 function thumb(){const cv=document.getElementById('cv');if(!cv||!cv.width)return'';const c=document.createElement('canvas');c.width=330;c.height=150;const x=c.getContext('2d'),s=Math.max(330/cv.width,150/cv.height),w=cv.width*s,h=cv.height*s;x.fillStyle=(PALE()||{bg:'#000'}).bg;x.fillRect(0,0,330,150);x.drawImage(cv,(330-w)/2,(150-h)/2,w,h);try{return c.toDataURL('image/jpeg',.82)}catch(_){return''}}
 const KN={glyphs:'Glyphs',score:'Score',burst:'Burst',contours:'Contours',city:'City',flow:'Flow',aurora:'Aurora',chart:'Chart',diagram:'Diagram',formula:'Formula'};
 function waysUI(b,commit,mapName){let sel=null,pv=null;const grid=mk('div','ctWays');b.appendChild(grid);const use=mk('div','ctUse');b.appendChild(use);
  const nm=mk('input','ctNameIn');nm.type='text';nm.maxLength=28;nm.setAttribute('aria-label','Name for these colours (optional)');b.appendChild(nm);
  const sv=mk('button','ctSave','<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg><span>Save these colours</span>');sv.type='button';b.appendChild(sv);
  const auto=()=>(cur().n||'Colours').slice(0,28);
  sv.onclick=async e=>{e.stopPropagation();cancel();const a=ways(),w={id:Date.now().toString(36),n:(nm.value.trim()||auto()).slice(0,28),by:mapName()||'',kind:S.kind,pal:pick(PALK),map:pick(MAPS()),edge:pick(EDGE),img:thumb(),t:Date.now()};a.unshift(w);if(!await putWays(a)){note('Not saved');return}nm.value='';sel=w.id;note('Saved');up()};
  const keysOf=(w,what)=>{const mk2=(MAPK=>MAPK&&MAPK[S.kind]?MAPK[S.kind].key:null)(window.__MAPK);const mp=w.kind===S.kind&&mk2&&w.map&&w.map[mk2]!==undefined?{[mk2]:w.map[mk2]}:{};return what==='pal'?{...w.pal}:what==='map'?mp:{...w.pal,...mp,...w.edge}};
  const put=o=>{for(const k in o)S[k]=JSON.parse(JSON.stringify(o[k]));if(S.palette==='__e')buildE();if(S.palette==='__w')try{pwBuild()}catch(_){}S.preset='';window.__noRec=1;try{sync()}catch(_){}window.__noRec=0;try{req()}catch(_){}};
  /* temporary live preview: Back restores, Apply keeps (one undo) */
  function preview(w,what){if(pv)restore();const o=keysOf(w,what),ks=[...new Set([...Object.keys(o),...PALK,...MAPS(),...EDGE])];pv={w,what,snap:Object.fromEntries(ks.map(k=>[k,S[k]===undefined?undefined:JSON.parse(JSON.stringify(S[k]))])),preset:S.preset};put(o);up()}
  function restore(){if(!pv)return;for(const k in pv.snap){if(pv.snap[k]===undefined)delete S[k];else S[k]=JSON.parse(JSON.stringify(pv.snap[k]))}const p=pv.preset;pv=null;if(S.palette==='__e')buildE();if(S.palette==='__w')try{pwBuild()}catch(_){}S.preset=p;window.__noRec=1;try{sync()}catch(_){}window.__noRec=0;try{req()}catch(_){}}
  function cancel(){if(pv){restore();up()}}
  function applyNow(){if(!pv)return;const {w,what}=pv;pv=null;commit(0);const M=(window.__MAPK||{})[S.kind];if(what!=='pal'&&M&&w.kind===S.kind&&w.map&&w.map[M.key]&&w.map[M.key].by&&M.eff().by!==w.map[M.key].by){const O=M.opts();note('Its colour-by ('+((O[w.map[M.key].by]||{}).n||w.map[M.key].by)+') isn’t available here, so '+((O[M.eff().by]||{}).n||M.eff().by)+' is used')}up()}
  function up(){const a=ways(),now=sigOf({pal:pick(PALK),map:pick(MAPS()),edge:pick(EDGE)});grid.innerHTML='';nm.placeholder='Name (optional) · '+auto();if(!a.length){grid.appendChild(mk('p','ctEmpty','Like these colours? Save them here, then use them on any other artwork.'))}
   a.forEach(w=>{const c=mk('button','ctWay'+(w.id===sel?' on':''));c.type='button';c.setAttribute('aria-pressed',w.id===sel);c.innerHTML=`<span class="ctImg">${w.img?`<img alt="" src="${w.img}">`:''}${!pv&&sigOf(w)===now?'<em>In use</em>':''}</span><b>${esc(w.n)}</b><i>${esc(w.by||'')}</i>`;c.onclick=e=>{e.stopPropagation();if(pv)restore();sel=sel===w.id?null:w.id;up()};grid.appendChild(c)});
   use.innerHTML='';const w=a.find(q=>q.id===sel);use.hidden=!w;if(!w)return;use.appendChild(mk('div','lbl','Use from '+esc(w.n)));const ch=mk('div','chips ctUseC');use.appendChild(ch);
   const M=(window.__MAPK||{})[S.kind],same=w.kind===S.kind&&!!M,other=w.kind&&w.kind!==S.kind;
   [['pal','Its colours'],['map','Its colour-by'],['all','Everything']].forEach(([k,t])=>{if(k==='map'&&!same)return;const bt=mk('button','chip');bt.type='button';bt.innerHTML=`<span>${t}</span>`;bt.setAttribute('aria-pressed',!!(pv&&pv.w.id===w.id&&pv.what===k));bt.onclick=e=>{e.stopPropagation();if(pv&&pv.w.id===w.id&&pv.what===k){cancel();return}preview(w,k)};ch.appendChild(bt)});
   const rm=mk('button','chip ctRm');rm.type='button';rm.innerHTML='<span>Remove</span>';rm.onclick=async e=>{e.stopPropagation();if(pv)restore();const L=ways(),ix=L.findIndex(q=>q.id===w.id);if(ix<0)return;const gone=L[ix];L.splice(ix,1);if(!await putWays(L)){note('Not removed · storage error');return}sel=null;up();note('Removed',async()=>{const L2=ways();L2.splice(Math.min(ix,L2.length),0,gone);if(await putWays(L2)){sel=gone.id;up()}else note('Couldn’t restore · couldn’t save it')})};ch.appendChild(rm);
   if(other&&w.map&&Object.keys(w.map).length)use.appendChild(mk('p','ctX','Made in '+(KN[w.kind]||w.kind)+'. Colour by stays as it is here.'));
   if(pv&&pv.w.id===w.id){const bar=mk('div','ctPv');const bk=mk('button','pill','Back'),ap=mk('button','pill ctAp','Apply');bk.type=ap.type='button';bk.onclick=e=>{e.stopPropagation();cancel()};ap.onclick=e=>{e.stopPropagation();applyNow()};bar.append(bk,ap);use.appendChild(bar)}}
  return{up,count:()=>ways().length,thumbs:()=>ways().slice(0,4).map(w=>w.img)}}
 return{init,words,palette,waysUI,show,hide,count:()=>ways().length,thumbs:()=>ways().slice(0,4).map(w=>w.img)}})();
