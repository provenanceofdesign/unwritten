/* ===== Formula by picture (review prototype, Rin 12-25 22:06 UTC) =====
   The same equation, chosen by looking. Two short rows of pictures: the curve, and what the layers do. Every picture is the real engine drawing this piece with that one thing changed,
   so only the choices next to the piece are shown, never every combination. The picture that is pressed is always the piece itself.
   There is no second editor and no second configuration: every choice and slider here writes the numbers the equation shows (fmSys, fmP, fmEv, fmCopies, fmL, fmDisp),
   and which picture is pressed is read back from those numbers. To take it out: the 'pic' line in ws_sections.js, this file, fm_pic.css and the row in fm_ui.js. ===== */
window.UWFMPIC=(()=>{const{mk,grp,tuner}=UWR,copy=v=>v===undefined?v:JSON.parse(JSON.stringify(v));
 const num=s=>{const r=exParse(s);return r.ok?r.v:0},r2=(v,d=2)=>String(+v.toFixed(d)),PI24=Math.PI/24;
 /* the number a slider writes: plain, or in steps of pi/24 for angles, so the equation stays exact */
 const plain=st=>v=>UWR.fmtStep(v,st,st>=1),angle=v=>UWR.piStr(Math.round(v/PI24));
 const P=(k,n,lo,hi,st,o)=>({k,n,lo,hi,st,w:plain(st),...o});
 /* curves: [system, where its numbers start, how close the frame sits, what 'Change shape' does to it, its sliders]. is(v) tells two curves of one system apart */
 const CURVES={
  rose:{n:'Rose',s:'polar',p:{k:'5',c:'0',f:'cos'},z:1.9,ev:['k',v=>r2(v+2)],t:[P('k','Petals',.25,14,.25),P('c','Open centre',0,2,.05)]},
  loops:{n:'Loops',s:'spiro',p:{R:'5',r:'3',d:'5/2'},z:1.7,ev:['d',v=>r2(v*2||2)],t:[P('R','Points',1,20,1),P('r','Reach',-8,8,1,{not0:1}),P('d','Loop size',0,12,.25)]},
  figure:{n:'Knot',s:'lissajous',p:{a:'3',b:'2',ph:'π/2',A:'1',fx:'sin',fy:'sin'},z:1.9,ev:['ph',v=>angle(v+Math.PI/2)],is:V=>V.a!==V.b,t:[P('a','Swings across',1,12,1),P('b','Swings up and down',1,12,1),P('ph','Lean',0,Math.PI*2,PI24,{w:angle})]},
  petals:{n:'Petals',s:'fourier',p:{N:'4',A1:'1',f1:'1',A2:'0.55',f2:'6',A3:'0.3',f3:'-14',A4:'0',f4:'1'},z:1.7,ev:['A3',v=>r2(v+.3)],t:[P('f2','Big petals',-14,14,1,{not0:1}),P('A2','Big petal size',0,1.5,.05),P('f3','Small petals',-20,20,1,{not0:1}),P('A3','Small petal size',0,1.5,.05)]},
  ring:{n:'Ring',s:'lissajous',p:{a:'1',b:'1',ph:'π/2',A:'1.3',fx:'sin',fy:'sin'},z:1.6,ev:['A',v=>r2(Math.max(.1,v*.3))],is:V=>V.a===V.b,t:[P('A','Width',.05,4,.05),P('ph','Lean',0,Math.PI*2,PI24,{w:angle})]},
  dust:{n:'Dust',s:'clifford',p:{a:'-1.4',b:'1.6',c:'1',d:'0.7',n:'1000000',f1:'sin',f2:'cos'},z:1.7,ev:['c',v=>r2(v+.3)],t:[P('a','First fold',-3,3,.01),P('b','Second fold',-3,3,.01),P('c','Stretch across',-3,3,.01),P('d','Stretch down',-3,3,.01)]},
  coast:{n:'Coastline',s:'julia',p:{p:'2',cr:'-0.8',ci:'0.156',n:'150',z:'1.3'},t:[P('cr','Break up',-2,2,.005),P('ci','Curl',-2,2,.005),P('z','Closer',.2,20,.1)]},
  cells:{n:'Cells',s:'voronoi',p:{},t:[P('n','How many',2,400,1),P('L','Evenness',0,10,1)]},
  ripples:{n:'Ripples',s:'interference',p:{},t:[P('n','Sources',1,12,1),P('lam','Ripple width',.01,.5,.005),P('R','How far apart',0,1,.01)]}};
 /* ---------- the sliders under the curve (Rin 12-26: "make the formula inputs actually make sense and only show what works or changes something") ----------
    Each one counts or measures something you can see: five petals is 5, whatever number the equation needs for that. It still writes the equation's own numbers.
    A value that would only draw the same curve again, or fewer petals than it says, is passed over. no(v) hides a slider while it would change nothing. t above stays what "More like this" varies */
 const gcd=(a,b)=>b?gcd(b,a%b):a,ratio=x=>{for(let q=1;q<=24;q++){const p=Math.round(x*q);if(Math.abs(x*q-p)<1e-9)return[p,q]}return null};
 /* the nearest whole number that works, looking first the way the slider is going */
 const near=(q,was,lo,hi,ok)=>{q=Math.round(q);const d=q<was?-1:1;for(let i=0;i<=hi-lo;i++)for(const c of i?[q+d*i,q-d*i]:[q])if(c>=lo&&c<=hi&&ok(c))return c;return was};
 const raw=(k,n,lo,hi,st,o)=>({k:[k],n,lo,hi,st,get:V=>V[k],put:q=>({[k]:(o&&o.w||plain(st))(q)}),show:(V,v)=>exPretty(txt(v,v.fmSys,k)),...o});
 /* loops: the ring and the wheel as points and trips round. want remembers the trips you chose while the number of points passes values that do not fit them */
 const wheel=V=>{const f=V.r&&V.R?ratio(V.R/V.r):null;if(!f||!f[0])return null;const m=Math.abs(f[1]);return{n:Math.abs(f[0]),m,g:Math.abs(V.r)/m,out:V.R/V.r>0}};
 let want=null;const roll=(n,m,g,out)=>({R:r2(n*g,4),r:r2((out?1:-1)*m*g,4)}),fits=(n,m,out)=>gcd(n,m)===1&&!(out&&n===m);
 const points=(q,V)=>{const w=wheel(V);if(!w)return{R:r2(Math.max(1,Math.round(q)))};const n=Math.max(1,Math.round(q)),m0=want&&want.k===V.R+'|'+V.r?want.m:w.m,m=near(m0,m0+1,1,12,c=>fits(n,c,w.out)),o=roll(n,m,w.g,w.out);want={k:num(o.R)+'|'+num(o.r),m:m0};return o};
 /* petals of a rose: an even step round the circle draws every petal twice as often, unless the centre is open */
 const petal=(p,m,c)=>c<1&&p*m%2===0?2*p:p,rose=V=>{const f=ratio(Math.abs(V.k));return f&&f[0]?{p:f[0],m:f[1],n:petal(f[0],f[1],V.c)}:null};
 const roseK=(n,was,m,c)=>{const P={};for(let p=1;p<=24;p++)if(gcd(p,m)===1)P[petal(p,m,c)]=p;const q=near(n,was,1,24,x=>P[x]);return P[q]?{k:m>1?P[q]+'/'+m:String(P[q])}:{}};
 /* petals of the two extra circles: how many turns they make more, or fewer, than the first */
 const ringOf=i=>V=>V['f'+i]-V.f1,ring=(i,n,hi)=>({k:['f'+i],n,lo:2,hi,st:1,get:V=>Math.abs(ringOf(i)(V)),put:(q,V)=>({['f'+i]:r2(V.f1+(ringOf(i)(V)>0?1:-1)*Math.round(q))}),show:V=>r2(Math.abs(ringOf(i)(V))),no:v=>!live(v,'A'+i)});
 const side=(n,get,put,no)=>({n,side:1,get,put,no});
 const live=(v,k)=>num(txt(v,v.fmSys,k))!==0||((v.fmCopies|0)>1&&((v.fmEv||{})[v.fmSys]||{})[k]!=null),placed=(v,k)=>FM.state(v).F[k]==='custom';
 const swing=(k,o,n)=>({k:[k],n,lo:1,hi:12,st:1,get:V=>Math.abs(V[k]),put:(q,V)=>{const b=Math.abs(V[o]);return{[k]:String(Number.isInteger(b)?near(q,Math.abs(V[k]),1,12,c=>gcd(c,b)===1&&c!==b):Math.round(q))}},show:(V,v)=>exPretty(txt(v,v.fmSys,k))});
 const SL={
  rose:[{k:['k'],n:'Petals',lo:1,hi:24,st:1,get:V=>{const r=rose(V);return r?r.n:Math.abs(V.k)},put:(q,V)=>{const r=rose(V);return r?roseK(q,r.n,r.m<=6?r.m:1,V.c):{k:String(Math.round(q))}},show:(V,v)=>{const r=rose(V);return r&&r.m<=12?String(r.n):exPretty(txt(v,'polar','k'))}},
   {k:['k'],n:'Overlap',lo:1,hi:6,st:1,get:V=>{const r=rose(V);return r?r.m:6},put:(q,V)=>{const r=rose(V);if(!r)return{};return roseK(r.n,r.n+1,Math.round(q),V.c)},show:V=>{const r=rose(V);return r&&r.m<=12?(r.m===1?'None':r.m+' deep'):'Endless'}},raw('c','Open centre',0,2,.05)],
  loops:[{k:['R','r'],n:'Points',lo:1,hi:20,st:1,get:V=>{const w=wheel(V);return w?w.n:Math.abs(V.R)},put:points,show:V=>{const w=wheel(V);return w?String(w.n):'Endless'},no:v=>!live(v,'d')},
   {k:['r'],n:'Trips round',lo:1,hi:8,st:1,get:V=>{const w=wheel(V);return w?w.m:Math.abs(V.r)},put:(q,V)=>{const w=wheel(V);if(!w)return{r:r2(Math.max(1,Math.round(q)))};want=null;return roll(w.n,near(q,w.m,1,12,c=>fits(w.n,c,w.out)),w.g,w.out)},show:V=>{const w=wheel(V);return w?String(w.m):'Endless'},no:v=>!live(v,'d')},
   raw('d','Loop size',0,12,.25),side('Loops point',V=>V.R/V.r>0,(on,V)=>{const w=wheel(V);want=null;return w?roll(w.n,near(w.m,w.m+1,1,12,c=>fits(w.n,c,on)),w.g,on):{r:r2(-V.r)}},v=>!live(v,'d'))],
  figure:[swing('a','b','Swings across'),swing('b','a','Swings up and down'),raw('ph','Lean',0,Math.PI*2,PI24,{w:angle})],
  petals:[ring(2,'Big petals',16),raw('A2','Big petal size',0,1.5,.05),side('Big petals point',V=>ringOf(2)(V)<0,(on,V)=>({f2:r2(V.f1+(on?-1:1)*Math.abs(ringOf(2)(V)))}),v=>!live(v,'A2')),
   ring(3,'Small petals',24),raw('A3','Small petal size',0,1.5,.05),side('Small petals point',V=>ringOf(3)(V)<0,(on,V)=>({f3:r2(V.f1+(on?-1:1)*Math.abs(ringOf(3)(V)))}),v=>!live(v,'A3'))],
  ring:[raw('A','Width',.05,4,.05),raw('ph','Lean',0,Math.PI*2,PI24,{w:angle})],
  dust:[raw('a','First fold',-3,3,.01),raw('b','Second fold',-3,3,.01),raw('c','Stretch across',-3,3,.01),raw('d','Stretch down',-3,3,.01)],
  /* past these the shape has blown away and nothing is left to move */
  coast:[raw('cr','Break up',-1.5,.5,.005),raw('ci','Curl',-1.1,1.1,.005),raw('z','Closer',.2,20,.1)],
  cells:[raw('n','How many',2,400,1,{no:v=>placed(v,'pl')}),raw('L','Evenness',0,10,1)],
  ripples:[raw('n','Sources',1,12,1,{no:v=>placed(v,'ar')}),raw('lam','Ripple width',.01,.5,.005),raw('R','How far apart',0,1,.01,{no:v=>placed(v,'ar')})]};
 const LAYERED=new Set(['curve','points']),geo=s=>FM.SYS[s].geo;
 /* what the layers do. Only settings from Layers and the last-layer numbers of the equation */
 const MOVES={
  one:{n:'Just one'},
  nest:{n:'Nest inside',N:22,L:{scale:.12}},
  turn:{n:'Turn',N:26,L:{rot:100,scale:.5}},
  drift:{n:'Drift',N:34,L:{scale:.12},D:{amt:.3,scale:1.4,chg:.25}},
  grow:{n:'Change shape',N:34,L:{scale:.8},ev:1}};
 const vals=(v,s)=>{const D=FM.SYS[s],q=(v.fmP||{})[s]||{},o={};for(const k in D.P)o[k]=num(q[k]!=null?q[k]:D.P[k].def);return o};
 const txt=(v,s,k)=>{const q=((v.fmP||{})[s]||{})[k];return q!=null?String(q):FM.SYS[s].P[k].def};
 const curveOf=(v,s)=>{s=s||v.fmSys;for(const c in CURVES)if(CURVES[c].s===s&&(!CURVES[c].is||CURVES[c].is(vals(v,s))))return c;return null};
 const evOf=v=>{const e=(v.fmEv||{})[v.fmSys]||{};return Object.keys(e).filter(k=>String(e[k])!==txt(v,v.fmSys,k))};
 const layerOf=v=>{const L=v.fmL||{};return{rot:0,scale:1,ox:0,oy:0,...(['rot','scale','ox','oy'].some(k=>L[k]!=null)?{}:FM.layersFromLegacy(v)),...L}};
 /* read back from the numbers, whoever wrote them: several can be at work at once, the strongest names it */
 const moveOf=v=>{if((v.fmCopies|0)<=1)return'one';if(+(v.fmDisp||{}).amt>0)return'drift';if(evOf(v).length)return'grow';if(Math.abs(+layerOf(v).rot)>=1)return'turn';return'nest'};
 /* the frame is measured again for a new shape, at the closeness it had. A stack of layers fills the frame from close by; a single line needs to be seen whole */
 const refit=(o,s,z)=>{const F={...((o.fmFrame||{})[s]||{zoom:z||1.7})};delete F.r;const q=+F.zoom||1;if((o.fmCopies|0)<=1){if(q>1.15&&(z||1.7)>=1.15)F.zoom=1.05}else if(q===1.05)F.zoom=z||1.7;o.fmFrame={...(o.fmFrame||{}),[s]:F}};
 function withCurve(v,c){const o=copy(v),C=CURVES[c],s=C.s,was=moveOf(v);if(curveOf(v)===c)return o;o.fmSys=s;if(curveOf(o,s)!==c||!(o.fmP||{})[s])o.fmP={...(o.fmP||{}),[s]:{...C.p}};if(C.ev||geo(s)==='curve'){if(!(o.fmD||{})[s])o.fmD={...(o.fmD||{}),[s]:{len:1,start:0}}}
  if(LAYERED.has(geo(s))){const E={...(o.fmEv||{})};if(was==='grow'){if(!evOf(o).length)E[s]={[C.ev[0]]:C.ev[1](num(txt(o,s,C.ev[0])))}}else delete E[s];o.fmEv=E;refit(o,s,C.z)}o.preset='';o.rver=RVER;return o}
 function withMove(v,mv){const o=copy(v),M=MOVES[mv],s=o.fmSys,C=CURVES[curveOf(v)];if(moveOf(v)===mv||!LAYERED.has(geo(s)))return o;const L={};for(const k of ['ease','stack'])if((o.fmL||{})[k])L[k]=o.fmL[k];
  /* the number of layers is yours once you have some */
  o.fmCopies=mv==='one'?1:(v.fmCopies|0)>1?v.fmCopies:M.N;o.fmL={...L,...(M.L||{})};o.fmTurn=0;o.fmShrink=0;o.fmDisp={...(M.D||{amt:0,scale:2,chg:0})};const E={...(o.fmEv||{})};delete E[s];if(M.ev)E[s]={[C.ev[0]]:C.ev[1](num(txt(v,s,C.ev[0])))};o.fmEv=E;
  /* many layers are drawn with fine lines. A single one needs a line you can see, and a stack of heavy ones would close up (Size and weight, in Drawing) */
  if(geo(s)==='curve'){const m=(o.fmM||{}).curve||{},w=+(m.w==null?1.4:m.w),ln=!m.rep||m.rep==='line',nw=!ln?w:o.fmCopies===1?Math.max(w,3):moveOf(v)==='one'?Math.min(w,1):w;if(nw!==w)o.fmM={...(o.fmM||{}),curve:{...m,w:nw}}}
  refit(o,s,C.z);o.preset='';o.rver=RVER;return o}
 /* near relatives of the piece: a few of its numbers move, now and then one layer habit or the line itself. Colours and seed stay */
 const folds=q=>{const D=FM.SYS.clifford.P,[a,b,c,d]=['a','b','c','d'].map(k=>num(q[k]!=null?q[k]:D[k].def)),H=new Set();let x=.1,y=.1;for(let i=0;i<3000;i++){const X=Math.sin(a*y)+c*Math.cos(a*x),Y=Math.sin(b*x)+d*Math.cos(b*y);x=X;y=Y;if(i>200)H.add(Math.round(x*20)*1000+Math.round(y*20))}return H.size>260};
 function alike(v,r,again){r=r||Math.random;const o=copy(v),s=o.fmSys,C=CURVES[curveOf(v)],R=(a,b)=>a+(b-a)*r(),pick=L=>L[Math.floor(r()*L.length)],q={...((o.fmP||{})[s]||{})};
  const T=C.t.slice().sort(()=>r()-.5).slice(0,1+(r()<.7)+(r()<.3));
  for(const t of T){const x=num(txt(v,s,t.k));let y;if(t.st>=1){const d=pick([-3,-2,-1,1,2,3]);y=x+d*(Math.abs(x)>30?Math.round(Math.abs(x)/6):1);if(t.not0&&!y)y=d>0?1:-1}else if(t.k==='ph')y=(x+R(.4,2.4))%(Math.PI*2);else if(s==='julia')y=x+R(-.12,.12);else if(s==='clifford')y=x+R(-.45,.45);else y=x+(r()<.5?-1:1)*R(.15,.5)*Math.max(.4,Math.abs(x));
   y=Math.max(t.lo,Math.min(t.hi,Math.round(y/t.st)*t.st));if(t.not0&&!y)y=1;q[t.k]=t.w(y)}
  /* a wheel as big as its ring draws a dot, and some folds settle on a few points: neither is a relative of the piece */
  if(s==='spiro'&&num(q.R||'5')===num(q.r||'3'))q.R=r2(num(q.R||'5')+1);if(s==='clifford'&&!folds(q)){if((again|0)<8)return alike(v,r,(again|0)+1);return copy(v)}
  o.fmP={...(o.fmP||{}),[s]:q};
  if(LAYERED.has(geo(s))){const E=evOf(v),n=v.fmCopies|0;if(E.length&&C.ev){const k=C.ev[0],e={};e[k]=C.ev[1](num(q[k]!=null?q[k]:txt(v,s,k)));o.fmEv={...(o.fmEv||{}),[s]:r()<.6?e:{...(o.fmEv||{})[s]}}}
   if(n>1){const L=layerOf(v);o.fmL={...(o.fmL||{}),rot:Math.round(Math.max(-360,Math.min(360,r()<.55?+L.rot+R(-70,70):+L.rot))*2)/2,scale:+Math.max(.05,Math.min(1.6,+L.scale*R(.6,1.5))).toFixed(2),ox:+(r()<.35?R(-.3,.3):+L.ox).toFixed(2),oy:+(r()<.35?R(-.2,.2):+L.oy).toFixed(2)};o.fmTurn=0;o.fmShrink=0;o.fmCopies=Math.max(2,Math.min(90,Math.round(n*R(.7,1.4))));if(+(v.fmDisp||{}).amt>0)o.fmDisp={...v.fmDisp,amt:+Math.min(.7,v.fmDisp.amt*R(.6,1.5)).toFixed(2),scale:+Math.max(.4,Math.min(4,(v.fmDisp.scale||2)*R(.6,1.6))).toFixed(1)}}
   refit(o,s,C.z)}
  o.preset='';o.rver=RVER;return o}
 window.UW_ALIKE=Object.assign(window.UW_ALIKE||{},{formula:alike});
 /* a choice is one step in History */
 const put=o=>{for(const k of Object.keys(S))if(!(k in o))delete S[k];Object.assign(S,copy(o));if(LAYERED.has(geo(S.fmSys)))__fmAPI.frz()};
 /* ---------- the row ---------- */
 let ui=null,tm=0,moreN=0,more=[],moreK='',last={};
 const now=()=>copy(S);
 const chips=(id,label,L,on)=>{const b=mk('div','chips pvs fmpP');b.id=id;b.setAttribute('role','group');b.setAttribute('aria-label',label);for(const k in L){const c=mk('button','chip pv','<canvas width="200" height="146" aria-hidden="true"></canvas><span>'+esc(L[k].n)+'</span>');c.type='button';c.dataset.k=k;c.onclick=e=>{e.stopPropagation();if(c.getAttribute('aria-pressed')==='true')return;on(k)};b.append(c)}
  b.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1,ArrowDown:3,ArrowUp:-3}[e.key];if(!d)return;const A=[...b.children],i=A.indexOf(document.activeElement),j=i+d;if(i<0)return;e.preventDefault();e.stopPropagation();if(A[j])A[j].focus()});return b};
 const paint=(c,s)=>{c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0)};
 function build(body,commit){ui={};const choose=o=>{put(o);commit(0)};
  const G=ui.gC=grp(body,'Curve');ui.C=chips('fmpCurve','Curve',CURVES,k=>choose(withCurve(now(),k)));G.insertBefore(ui.C,G.querySelector('.why'));
  const H=ui.gM=grp(body,'Layers');ui.M=chips('fmpLayers','What the layers do',MOVES,k=>choose(withMove(now(),k)));H.insertBefore(ui.M,H.querySelector('.why'));
  /* the mathematics behind it, always near and one tap from its editor */
  const E=ui.gE=grp(body,'Equation','fmpE');ui.eq=mk('div','fmpEq');E.insertBefore(ui.eq,E.querySelector('.why'));
  /* its own few numbers, by what they do. The letter is the one in the equation */
  ui.T={};for(const c in SL){const s=CURVES[c].s,g=ui.T[c]={G:grp(body,null,'fmpT'),L:[]},write=o=>{if(!Object.keys(o).some(k=>o[k]!==txt(S,s,k)))return;__fmAPI.frz();S.fmP={...(S.fmP||{}),[s]:{...((S.fmP||{})[s]||{}),...o}};S.rver=RVER};
   for(const t of SL[c]){const V=()=>vals(S,s);if(t.side){const l=grp(body,t.n,'fmpT'),u=UWR.chipset(l,null,{out:'Outward',in:'Inward'},{get:()=>t.get(V())?'out':'in',set:k=>write(t.put(k==='out',V())),commit:()=>commit(0)});u.box.setAttribute('role','group');u.box.setAttribute('aria-label',t.n);u.box.dataset.pic=s+'.'+t.n;u.show=on=>{l.hidden=!on};u.no=t.no;g.L.push(u);continue}
    const read=()=>t.get(V()),u=tuner(g.G,null,t.n,t.lo,t.hi,t.st,()=>t.show(V(),{...S,fmSys:s}),read,q=>{if(Math.abs(q-read())<1e-9)return;write(t.put(q,V()))},commit),r0=u.refresh;
    /* a number typed in the equation may lie outside: the slider then reaches as far as it */u.refresh=()=>{const x=read();u.inp.min=Math.min(t.lo,x);u.inp.max=Math.max(t.hi,x);r0()};
    u.show=on=>{u.L.hidden=u.inp.hidden=!on;for(let e=u.inp.nextElementSibling;e&&e.matches('.tuner,.clE');e=e.nextElementSibling)e.hidden=!on};u.no=t.no;u.inp.dataset.pic=s+'.'+(t.n==='Overlap'?'overlap':t.k[0]==='R'?'R':t.k[0]);g.L.push(u)}}
  const A=ui.gA=grp(body,null,'fmpT'),lset=(k,q)=>{__fmAPI.frz();S.fmL={...layerOf(S),[k]:q};S.fmTurn=0;S.fmShrink=0;S.rver=RVER};
  ui.n=tuner(A,null,'How many',1,240,1,String,()=>Math.max(1,S.fmCopies|0),q=>{__fmAPI.frz();S.fmCopies=q;S.rver=RVER},commit);
  ui.size=tuner(A,null,'Last layer size',.05,3,.01,q=>Math.round(q*100)+'%',()=>+layerOf(S).scale,q=>lset('scale',q),commit);
  ui.rot=tuner(A,null,'Turn',-720,720,.5,q=>q?q+'°':'None',()=>+layerOf(S).rot,q=>lset('rot',q),commit);
  ui.amt=tuner(A,null,'Wobble',0,1,.005,q=>q?Math.round(q*100)+'%':'None',()=>+(S.fmDisp||{}).amt||0,q=>{__fmAPI.frz();S.fmDisp={scale:2,chg:0,...(S.fmDisp||{}),amt:q};S.rver=RVER},commit);
  /* where the changing number ends up: the same number the equation shows after its arrow */
  const evk=()=>{const v=FM.cfg();return evOf(v)[0]||(CURVES[curveOf(v)].ev||['c'])[0]},evr=()=>{const C=CURVES[curveOf(FM.cfg())],t=C.t.find(q=>q.k===evk());if(t&&t.k==='k')return{...t,lo:1,st:1,w:plain(1)};return t||{lo:FM.SYS[S.fmSys].P[evk()].min,hi:FM.SYS[S.fmSys].P[evk()].max,st:FM.SYS[S.fmSys].P[evk()].step,w:plain(FM.SYS[S.fmSys].P[evk()].step),n:FM.SYS[S.fmSys].P[evk()].n}};
  ui.ev=tuner(A,null,'Ends at',0,1,.01,()=>{const e=((S.fmEv||{})[S.fmSys]||{})[evk()];return e==null?'':evk()==='k'&&Number.isInteger(num(String(e)))?String(petal(Math.abs(num(String(e))),1,vals(S,'polar').c)):exPretty(String(e))},()=>{const e=((S.fmEv||{})[S.fmSys]||{})[evk()];return e==null?0:num(String(e))},q=>{__fmAPI.frz();const s=S.fmSys;S.fmEv={...(S.fmEv||{}),[s]:{...((S.fmEv||{})[s]||{}),[evk()]:evr().w(q)}};S.rver=RVER},commit);ui.evr=evr;ui.evk=evk;
  const X=ui.gX=grp(body,'More like this','fmpM');ui.X=mk('div','chips pvs fmpP');ui.X.id='fmpMore';ui.X.setAttribute('role','group');ui.X.setAttribute('aria-label','More like this');
  for(let i=0;i<6;i++){const c=mk('button','chip pv','<canvas width="200" height="146" aria-hidden="true"></canvas>');c.type='button';c.setAttribute('aria-label','Variation '+(i+1));c.onclick=e=>{e.stopPropagation();const o=more[i];if(!o)return;const t={...o};choose(t)};ui.X.append(c)}
  X.insertBefore(ui.X,X.querySelector('.why'));const an=mk('button','fmpAgain','Other variations');an.type='button';an.onclick=e=>{e.stopPropagation();moreK='';paintSoon(0)};X.insertBefore(an,X.querySelector('.why'))}
 /* ---------- the equation, in full, with this piece's numbers ---------- */
 const EQT=(v)=>{const s=v.fmSys,D=FM.SYS[s],st=FM.state(v),out=[],E=(v.fmEv||{})[s]||{},n=(v.fmCopies|0)>1,T=(k,t)=>({k,t:exPretty(txt(v,s,k))+(n&&E[k]!=null?' → '+exPretty(String(E[k])):''),...t});
  if(s==='fourier'){const L=['z = '];let any=0;const N=Math.max(1,Math.min(12,num(txt(v,s,'N'))|0||4));for(let i=1;i<=N;i++){const a=num(txt(v,s,'A'+i));if(!a&&E['A'+i]==null)continue;if(any++)L.push(' + ');L.push(T('A'+i,{o:'terms'}),'·e',{sup:['i·',T('f'+i,{o:'terms'}),'t',...(num(txt(v,s,'p'+i))?[' + ',T('p'+i,{o:'terms'})]:[])]})}return[L]}
  const w=q=>typeof q==='string'?q:q.neg?T(q.p,{t:exPretty(txt(v,s,q.p).replace(/^-\s*/,''))}):q.p?T(q.p):q.v?{v:q.v}:q.f||q.c?{k:q.f||q.c,t:q.f?(FM.WAVE[st.F[q.f]]||{n:st.F[q.f]}).n:((D.C[q.c]||{}).opts||{})[st.F[q.c]]||st.F[q.c]}:q.x?{k:'c',t:exPretty(txt(v,s,'cr'))+(num(txt(v,s,'ci'))<0?' − ':' + ')+exPretty(txt(v,s,'ci').replace(/^-/,''))+'i'}:q.sup||q.sub?{[q.sup?'sup':'sub']:(q.sup||q.sub).map(w)}:q.frac?{frac:[q.frac[0].map(w),q.frac[1].map(w)]}:'';
  return UWR.signs(st.eq,k=>!(n&&E[k]!=null)&&/^-\s*[\d.]/.test(txt(v,s,k))).map(L=>L.map(w))};
 const LAYT=v=>{const n=v.fmCopies|0;if(n<=1||!LAYERED.has(geo(v.fmSys)))return null;const L=layerOf(v),d=v.fmDisp||{},o=[[ 'n','drawn '+n+' times']];const pc=q=>Math.round(Math.abs(q)*100)+'%';if(+L.scale!==1)o.push(['s',(+L.scale<1?'shrinking to ':'growing to ')+pc(+L.scale)]);if(+L.rot)o.push(['r','turning '+L.rot+'°']);if(+L.ox)o.push(['o','moving '+pc(+L.ox)+(L.ox>0?' right':' left')]);if(+L.oy)o.push(['p','moving '+pc(+L.oy)+(L.oy>0?' down':' up')]);if(+d.amt)o.push(['d','wobbling '+pc(+d.amt)]);return o};
 function equation(v){const box=ui.eq,sig=JSON.stringify([v.fmSys,v.fmP&&v.fmP[v.fmSys],v.fmEv&&v.fmEv[v.fmSys],v.fmCopies,v.fmL,v.fmDisp,v.fmTurn,v.fmShrink]);if(box._s===sig)return;box._s=sig;const old=last,cur={};last=cur;const f=document.activeElement&&box.contains(document.activeElement)?document.activeElement.dataset.id:null;box.textContent='';
  const tok=(k,t,o)=>{const b=mk('button','fmpN',esc(t));b.type='button';b.dataset.id=k;b.setAttribute('aria-label',(k[0]==='~'?t+', open Layers':((FM.SYS[v.fmSys].P[k]||{}).n||'')+' '+t+', open the equation'));cur[v.fmSys+k]=t;if(old[v.fmSys+k]!==undefined&&old[v.fmSys+k]!==t)b.classList.add('new');b.onclick=e=>{e.stopPropagation();UWWS.go(o);if(o==='eq'){const q=v.fmSys==='fourier'?'terms':v.fmSys==='julia'&&/^c[ri]$/.test(k)?'c':k;__fmAPI.pickEq(q)}};return b};
  const add=(q,e)=>{if(typeof q==='string')e.append(q.replace(/-/g,'−'));else if(q.v)e.append(mk('i','',esc(q.v)));else if(q.sup||q.sub){const u=mk(q.sup?'sup':'sub');(q.sup||q.sub).forEach(x=>add(x,u));e.append(u)}else if(q.frac){const u=mk('span','eqFr'),a=mk('span','eqNu'),b=mk('span','eqDe');q.frac[0].forEach(x=>add(x,a));q.frac[1].forEach(x=>add(x,b));u.append(a,b);e.append(u)}else if(q.k)e.append(tok(q.k,q.t,'eq'))};
  for(const L of EQT(v)){const d=mk('div','fmpL');L.forEach(q=>add(q,d));box.append(d)}
  const Y=LAYT(v);if(Y){const d=mk('div','fmpL fmpS');Y.forEach(([k,t],i)=>{const u=mk('span','fmpW');u.append(tok('~'+k,t,'layers'),i<Y.length-1?',':'');d.append(u,' ')});box.append(d)}
  if(f){const b=[...box.querySelectorAll('.fmpN')].find(b=>b.dataset.id===f);if(b)b.focus()}}
 /* ---------- pictures ---------- */
 const SK=v=>{const o={...v};delete o.preset;delete o.palCur;delete o.palMine;delete o.wseed;return JSON.stringify(o)};
 const inView=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.bottom>-60&&r.top<innerHeight+60};
 function pictures(){clearTimeout(tm);if(!ui||S.kind!=='formula'||!ui.C.offsetParent){__VARY.drop('fmpic');return}if(window.UW_SCRUB||window.UW_DRAFT)return paintSoon(160);
  const v=now(),k=SK(v),[fw,fh]=__VARY.frame();ui.C.parentNode.parentNode.style.setProperty('--fmp',String(Math.min(1.6,Math.max(.72,fw/fh)).toFixed(3)));if(moreK!==k){moreK=k;more=[];for(let i=0;i<6;i++)more.push(alike(v));moreN++}
  const want=(c,st,id,p)=>{const cv=c.querySelector('canvas');if(!cv.offsetParent)return;const K=id==='x'?moreN+':'+p:SK(st);if(cv._sig===K)return;if(!inView(c))return;cv._want=K;__VARY.want({state:st,w:Math.round(Math.min(260,Math.max(120,c.clientWidth*Math.min(2,devicePixelRatio||1))))},p,'fmpic',s=>{if(cv._want===K){cv._sig=K;paint(cv,s)}})};
  __VARY.drop('fmpic');/* what was not drawn yet is asked for again, for the piece as it is now */
  const cu=curveOf(v),mo=moveOf(v);let p=0;for(const c of ui.C.children)want(c,c.dataset.k===cu?v:withCurve(v,c.dataset.k),'c',p++);if(!ui.gM.hidden)for(const c of ui.M.children)want(c,c.dataset.k===mo?v:withMove(v,c.dataset.k),'m',p++);[...ui.X.children].forEach((c,i)=>{want(c,more[i],'x',20+i)})}
 const paintSoon=ms=>{clearTimeout(tm);tm=setTimeout(pictures,ms==null?140:ms)};
 addEventListener('scroll',()=>{if(ui&&ui.C.offsetParent)paintSoon(120)},{capture:true,passive:true});
 /* on a phone the rows slide: what is chosen is brought into view when the section opens and when the choice changes, never while you look around */
 let slid='';function slide(k){if(k===slid||!ui.C.offsetParent)return;for(const r of [ui.C,ui.M])if(r.scrollWidth>r.clientWidth+2){slid=k;const c=r.querySelector('[aria-pressed=true]');if(c){const x=c.offsetLeft-r.offsetLeft;if(x<r.scrollLeft||x+c.offsetWidth>r.scrollLeft+r.clientWidth)r.scrollLeft=Math.max(0,x-(r.clientWidth-c.offsetWidth)/2)}}}
 let seen=null,wide=null;function up(v){if(!ui)return;if(!wide){wide=new ResizeObserver(()=>{if(ui.C.offsetParent&&S.kind==='formula')slide(curveOf(FM.cfg())+moveOf(FM.cfg()));else slid=''});wide.observe(ui.C)}/* nothing is drawn for a section that is not open */if(!seen){const q=ui.C.closest('.wsSec');if(q)(seen=new MutationObserver(pictures)).observe(q,{attributes:true,attributeFilter:['hidden','style','class']})}const cu=curveOf(v),mo=moveOf(v),lay=LAYERED.has(geo(v.fmSys));for(const c of ui.C.children)c.setAttribute('aria-pressed',c.dataset.k===cu);for(const c of ui.M.children)c.setAttribute('aria-pressed',c.dataset.k===mo);slide(cu+mo);
  for(const c in ui.T){const g=ui.T[c];g.G.hidden=c!==cu;if(c!==cu)g.L.forEach(t=>t.no!==undefined&&t.box&&t.show(false));else g.L.forEach(t=>{const on=!(t.no&&t.no(v));t.show(on);if(on)t.refresh()})}
  ui.gM.hidden=!lay;ui.gA.hidden=!lay||mo==='one';if(lay&&mo!=='one'){const show=(t,on)=>{t.L.hidden=t.inp.hidden=!on;const q=t.inp.nextElementSibling;if(q&&q.matches('.tuner'))q.hidden=!on;if(on)t.refresh()};show(ui.n,1);show(ui.size,1);show(ui.rot,mo==='turn'||Math.abs(+layerOf(v).rot)>=1);show(ui.amt,+(v.fmDisp||{}).amt>0||mo==='drift');const e=evOf(v)[0];show(ui.ev,0);if(e){const r=ui.evr();ui.ev.inp.min=r.lo;ui.ev.inp.max=r.hi;ui.ev.inp.step=r.st;const lt=ui.ev.L.querySelector('.lt');lt.textContent=r.n+', last layer';show(ui.ev,1)}}
  /* where a row slides sideways, the choice you have comes into view when it changes */
  for(const [b,k] of [[ui.C,cu],[ui.M,mo]])if(b.offsetParent&&b._k!==k){b._k=k;const e=b.querySelector('[data-k="'+k+'"]');if(e&&b.scrollWidth>b.clientWidth+4&&(e.offsetLeft-b.offsetLeft<b.scrollLeft||e.offsetLeft-b.offsetLeft+e.offsetWidth>b.scrollLeft+b.clientWidth))b.scrollLeft=Math.max(0,e.offsetLeft-b.offsetLeft-b.clientWidth*.33)}
  equation(v);paintSoon()}
 return{build,up,curveOf,moveOf,withCurve,withMove,alike,CURVES,MOVES}})();
