/* ===== Glyphs, Rin's 12-11 spec (glyph-loom/specs/type-glyphs.md), the parts the app was still missing:
   Marks: Character choice (Random / By ink amount), Case, Size variety, Rotation (Aligned / Tilted / Scattered).
   Composition: Edge softness (inside Form), Spatial organization = Grid style (Regular / Staggered) + Direction (Rows / Follow field / Circles).
   Rin: "Rotation is measured from Direction and adds to it, never overrides it." Warp and Follow field share one field.
   Every new key defaults to today's drawing, so saved pieces and starting points look exactly as before. ===== */
const glOn=()=>!S.kind||S.kind==='glyphs';
/* Placement and characters each have their own chance (Rin 12-25 20:56 UTC): S.sdPin = [the piece's seed, seed for placement, seed for the marks]. An empty place means the piece's own seed.
   It only counts while the piece still has the seed it was made for, so a new seed, however it arrives, changes everything together again. Glyphs and Score read it. */
const sdPart=q=>{const p=S.sdPin;return Array.isArray(p)&&p[0]===S.seed&&p[q]?p[q]:S.seed},sdA=()=>sdPart(1),sdM=()=>sdPart(2);
const glH=(i,j,salt)=>{let v=(Math.imul(i+1,73856093)^Math.imul(j+1,19349663)^salt)>>>0;v=Math.imul(v^v>>>15,2246822507)>>>0;v=Math.imul(v^v>>>13,3266489909)>>>0;return((v^v>>>16)>>>0)/4294967296};
/* Grid style decides what Direction can mean: Radial has Around, Outward and Follow field; Irregular has no rows, so it follows the field.
   The choice you made for the other grids is kept and comes back. */
const glGridK=()=>['staggered','radial','irregular'].includes(S.gGrid)?S.gGrid:'regular';
const GLDIRS={regular:['rows','field','circles'],staggered:['rows','field','circles'],radial:['circles','out','field'],irregular:['field']};
const glDir=()=>{const L=GLDIRS[glGridK()],d=S.gDir||'rows';return L.includes(d)?d:L[0]};
/* Bend the grid: moves the cells themselves along a slow wave (Warp only bends the pattern they show) */
function glBendFn(W,H){const A=+S.gBend||0;if(!A)return null;const h=hash(sdA()+'|bend'),M=Math.min(W,H),L=M*.42,amp=M*.16*A,s=t=>t*t*(3-2*t);
 const N=(x,y,q)=>{const i=Math.floor(x),j=Math.floor(y),u=s(x-i),v=s(y-j),g=(a,b)=>glH(a+50,b+50,h^q);return(g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v-.5};
 return(x,y)=>[x+amp*2*N(x/L,y/L,7),y+amp*2*N(x/L+3.7,y/L+1.9,91)]}
/* cells of the Radial and Irregular grids, and of any bent one: [i, j, x, y], where i,j is the pattern cell shown there. null = the plain grid */
function glCells(g,W,H){if(!glOn())return null;const k=glGridK(),b=glBendFn(W,H);if(!b&&(k==='regular'||k==='staggered'))return null;const ox=(W-g.cols*g.cw)/2,oy=(H-g.rows*g.ch)/2,out=[];
 if(k==='radial'){const R=Math.hypot(W,H)/2+g.ch;for(let r=0,ri=0;r<R;r+=g.ch,ri++){const n=ri?Math.max(6,Math.round(6.283185*r/g.cw)):1,a0=(ri&1)?Math.PI/n:0;for(let q=0;q<n;q++){const a=a0+q/n*6.283185,x=W/2+r*Math.cos(a),y=H/2+r*Math.sin(a),i=Math.floor((x-ox)/g.cw),j=Math.floor((y-oy)/g.ch);if(i>=0&&j>=0&&i<g.cols&&j<g.rows)out.push([i,j,x,y])}}}
 else{const h=hash(sdA()+'|irr'),ir=k==='irregular',st=k==='staggered';for(let j=0;j<g.rows;j++)for(let i=0;i<g.cols;i++){let x=ox+(i+.5+(st&&(j&1)?.5:0))*g.cw-(st?g.cw*.25:0),y=oy+(j+.5)*g.ch;if(ir){x+=(glH(i,j,h)-.5)*g.cw*.95;y+=(glH(i,j,h^5077)-.5)*g.ch*.95}out.push([i,j,x,y])}}
 if(b)for(const c of out){const q=b(c[2],c[3]);c[2]=q[0];c[3]=q[1]}return out}
function glRotFn(g,W,H){if(!glOn())return null;const m=S.gRot||'aligned',d=glDir();const A=S.gRotA==null?.5:+S.gRotA;
 const h=hash(sdA()+'|rot');let off=null;
 if(m==='tilted'&&A){const a=(h&1?1:-1)*A*Math.PI/6;off=()=>a}
 else if(m==='scattered'&&A)off=(i,j)=>(glH(i,j,h)*2-1)*A*Math.PI;
 let base=null;
 if(d==='field'&&g&&g.V){const V=g.V,c=g.cols,r=g.rows;base=(i,j)=>{const i0=Math.max(0,i-1),i1=Math.min(c-1,i+1),j0=Math.max(0,j-1),j1=Math.min(r-1,j+1);
   const gx=(V[j*c+i1]-V[j*c+i0])/g.cw,gy=(V[j1*c+i]-V[j0*c+i])/g.ch;if(!gx&&!gy)return 0;let a=Math.atan2(gy,gx)+Math.PI/2;while(a>Math.PI/2)a-=Math.PI;while(a<=-Math.PI/2)a+=Math.PI;return a}}
 else if(d==='out')base=(i,j,x,y)=>Math.atan2(y-H/2,x-W/2);
 else if(d==='circles')base=(i,j,x,y)=>Math.atan2(y-H/2,x-W/2)+Math.PI/2;
 if(!off&&!base)return null;return(i,j,x,y)=>(base?base(i,j,x,y):0)+(off?off(i,j):0)}
function glVarFn(){if(!glOn())return null;const A=+S.gVar||0;if(!A)return null;const h=hash(sdA()+'|size');return(i,j)=>1-A*.7*glH(i,j,h)}
function glCaseFn(){if(!glOn())return null;const m=S.gCase||'as';if(m==='as')return null;
 return c=>{const u=m==='upper'?c.toUpperCase():c.toLowerCase();if(u===c||[...u].length!==1)return c;if(!GL[u])try{ensureGL(u)}catch(_){return c}return u}}
(()=>{const {mk,grp,chipset,tuner,mount,refreshRows}=UWR,TAU=Math.PI*2;
 const NEW={gRot:'aligned',gRotA:.5,gDir:'rows',gPick:'ink',gCase:'as',gVar:0,gGrid:'regular',gBend:0,gEdge:null,gShare:null,gPut:[],gTrk:null,gLead:null,gBig:0,gBigN:4,gBigAt:'any',gGiN:1,gGiS:1,sdPin:null};for(const k in NEW){if(!KEEP.includes(k))KEEP.push(k);DV[k]=NEW[k]}
 setTimeout(()=>{try{Object.assign(NM,{gRot:'Rotation',gRotA:'Rotation amount',gDir:'Direction',gPick:'Character choice',gCase:'Case',gVar:'Size variety',gGrid:'Grid style',gBend:'Bend the grid',gEdge:'Edge softness',gShare:'Empty space',gPut:'Places',gTrk:'Letter spacing',gLead:'Line spacing',gBig:'Large letters',gBigN:'Largest letter',gBigAt:'Where large letters go',gGiN:'Giant letters',gGiS:'Giant letter size'})}catch(_){}},0);
 /* Rin 12-11 3:31 PM starting-point captions (the "X-led" labels stay internal) */
 const CAP={babel:'A collision of scripts',scripture:'Rhythms of written text',sigil:'Characters within a character',static:'Fine-grained visual noise',rain:'Falling streams of letters',neon:'Luminous typography'};
 const pM=document.querySelector('.panel[data-panel="marks"]'),pL=document.querySelector('.panel[data-panel="layout"]');if(!pM||!pL)return;
 const commit=ms=>{try{save()}catch(_){}try{recordSoon(ms==null?400:ms)}catch(_){}soon()};
 const set=(k,v)=>{S[k]=v;S.preset='';req()};
 const num=k=>S[k]==null?DV[k]:+S[k],pct=q=>Math.round(q*100)+'%';
 const CASED=['latin','greek','cyrillic'],hasCase=()=>(S.scripts||[]).some(s=>CASED.includes(s));
 /* previews: each draws only its own property */
 const grid=(x,W,H,C,fn)=>{x.fillStyle=C.ink;x.textAlign='center';x.textBaseline='middle';const L='AaBbCcDdEe';let n=0;
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){const cx=W*(.17+.22*i),cy=H*(.3+.4*j),o=fn(i,j,n,cx,cy)||{};x.save();x.translate(cx+(o.dx||0),cy);x.rotate(o.a||0);x.font=`${Math.round(H*.24*(o.s||1))}px serif`;x.fillText(o.c||L[n],0,0);x.restore();n++}};
 const pvRot=(m,A)=>(x,W,H,C)=>grid(x,W,H,C,(i,j,n)=>({a:m==='tilted'?A*Math.PI/6:m==='scattered'?Math.sin(n*12.9898+4.1)*A*Math.PI:0}));
 const pvDir=d=>(x,W,H,C)=>grid(x,W,H,C,(i,j,n,cx,cy)=>({a:d==='field'?Math.sin(cx/W*5+cy/H*2)*.9:d==='circles'?Math.atan2(cy-H/2,cx-W/2)+Math.PI/2:d==='out'?Math.atan2(cy-H/2,cx-W/2):0}));
 const pvPick=m=>(x,W,H,C)=>{const R='.:-=+*#%@';grid(x,W,H,C,(i,j,n)=>({c:m==='random'?R[(n*5+3)%9]:R[Math.min(8,Math.round((i/3)*8))]}))};
 const pvCase=m=>(x,W,H,C)=>grid(x,W,H,C,(i,j,n)=>{const c='AaBbCcDdEe'[n];return{c:m==='upper'?c.toUpperCase():m==='lower'?c.toLowerCase():c}});
 const pvVar=A=>(x,W,H,C)=>grid(x,W,H,C,(i,j,n)=>({s:1-A*.7*((Math.sin(n*78.233)*43758.5453)%1+1)%1}));
 const pvGrid=m=>(x,W,H,C)=>{if(m!=='radial'&&m!=='irregular')return grid(x,W,H,C,(i,j)=>({dx:m==='staggered'&&j?W*.11:0}));x.fillStyle=C.ink;const dot=(a,b)=>{x.beginPath();x.arc(a,b,H*.035,0,TAU);x.fill()};
  if(m==='radial'){dot(W/2,H/2);for(let r=1;r<4;r++)for(let q=0;q<r*6;q++)dot(W/2+Math.cos(q/(r*6)*TAU)*r*H*.13,H/2+Math.sin(q/(r*6)*TAU)*r*H*.13)}else for(let j=0;j<5;j++)for(let i=0;i<8;i++)dot(W*(.12+.108*i)+(glH(i,j,9)-.5)*W*.1,H*(.14+.18*j)+(glH(i,j,77)-.5)*H*.17)};
 const pvSpc=(a,b)=>(x,W,H,C)=>{x.fillStyle=C.ink;x.textAlign='center';x.textBaseline='middle';x.font=`${Math.round(H*.2)}px serif`;const L='AaBbCcDdEe';for(let j=-3;j<4;j++)for(let i=-7;i<8;i++)x.fillText(L[(i*3+j*5+70)%10],W/2+i*H*.19*a,H/2+j*H*.22*b)};
 /* small letters gather on the left; one big letter goes among them, or into the open space */
 const pvAt=at=>(x,W,H,C)=>{const u=H/8,n=3,cx=at==='heavy'?W*.3:W*.72,cy=H*(at==='heavy'?.52:.42),L='AaBbCcDdEe';x.fillStyle=C.ink;x.textAlign='center';x.textBaseline='middle';x.font=`${Math.round(u*.8)}px serif`;for(let j=0;j<8;j++)for(let i=0;i<Math.floor(W/u);i++){const X=(i+.5)*u,Y=(j+.5)*u;if(Math.abs(X-cx)<u*n*.55&&Math.abs(Y-cy)<u*n*.55)continue;const d=1.25-Math.hypot((X-W*.3)/(W*.42),(Y-H*.52)/(H*.62));if((i*37+j*61)%19/19>d)continue;x.fillText(L[(i*3+j*7)%10],X,Y)}x.font=`${Math.round(u*n)}px serif`;x.fillText('A',cx,cy)};
 const pvBig=(b,N)=>(x,W,H,C)=>{x.fillStyle=C.ink;x.textAlign='center';x.textBaseline='middle';const u=H/8,L='AaBbCcDdEe',n=b?Math.max(2,Math.min(6,N)):0;for(let j=0;j<8;j++)for(let i=0;i<Math.floor(W/u);i++){if(n&&i>=2&&i<2+n&&j>=1&&j<1+n)continue;x.font=`${Math.round(u*.8)}px serif`;x.fillText(L[(i*3+j*7)%10],(i+.5)*u,(j+.5)*u)}if(n){x.font=`${Math.round(u*n*.9)}px serif`;x.fillText('A',(2+n/2)*u,(1+n/2)*u)}};
 const pvPut=()=>(x,W,H,C)=>{const P=GLS.put();x.fillStyle=C.ink;for(let j=0;j<9;j++)for(let i=0;i<16;i++){const X=(i+.5)/16,Y=(j+.5)/9;let s=.5;for(const p of P){const t=Math.max(0,1-Math.hypot((X-p[1])*1.3,(Y-p[2])*.8)/Math.max(.05,p[3]));s+=(p[0]==='clear'?-1:p[0]==='gather'?.8:1.4)*t}if(s<=.1)continue;x.beginPath();x.arc(X*W,Y*H,Math.min(W/16,H/9)*.36*Math.min(1.9,s),0,TAU);x.fill()}};
 const R={},times=q=>(+q).toFixed(2)+'×';
 const ch=(G,k,opts,pv,sig)=>chipset(G,k,opts,{get:()=>S[k]==null?DV[k]:S[k],set:v=>set(k,v),commit:()=>commit(),pv,sig});
 const marks=[
  {id:'gpick',n:'Character choice',q:'How are characters picked?',hide:()=>!glOn(),tags:()=>[S.gPick==='random'?'Random':'By ink amount'],pv:()=>pvPick(S.gPick||'ink'),
   build(b){const G=grp(b,null);R.pick=ch(G,'gPick',{ink:'By ink amount',random:'Random'},k=>pvPick(k));R.pickW=G.querySelector('.why')},
   up(){R.pick.refresh();R.pickW.textContent=(S.gPick||'ink')==='random'?'Any character can land anywhere.':'Heavier characters where the pattern is strong, lighter ones where it fades.'}},
  {id:'gcase',n:'Case',q:'Capitals or small letters?',hide:()=>!glOn()||!hasCase(),tags:()=>[{as:'As drawn',upper:'Capitals',lower:'Small letters'}[S.gCase||'as']],pv:()=>pvCase(S.gCase||'as'),
   build(b){const G=grp(b,null);R.cs=ch(G,'gCase',{as:'As drawn',upper:'Capitals',lower:'Small letters'},k=>pvCase(k));G.querySelector('.why').textContent='Only Latin, Greek and Cyrillic have case. Other scripts stay as they are.'},up(){R.cs.refresh()}},
  {id:'gspc',n:'Spacing',q:'How much air between letters and lines?',hide:()=>!glOn(),tags:()=>S.gTrk==null&&S.gLead==null?['Normal']:['Letters '+times(GLS.track()),'Lines '+times(GLS.lead())],pv:()=>pvSpc(GLS.track(),GLS.lead()),
   build(b){R.tk=tuner(grp(b,null),'gTrk','Between letters',.7,3,.05,times,()=>GLS.track(),q=>set('gTrk',q===1?null:q),commit);const G=grp(b,null);R.ld=tuner(G,'gLead','Between lines',.7,3,.05,times,()=>GLS.lead(),q=>set('gLead',q===1?null:q),commit);G.querySelector('.why').textContent='The letters keep their size. Only the space around them changes.'},up(){R.tk.refresh();R.ld.refresh()}},
  {id:'gbig',n:'Large letters',q:'Do some characters stand out in size?',hide:()=>!glOn(),tags:()=>S.gGrid==='radial'?['Not on a radial grid']:[+S.gBig?pct(+S.gBig):GLS.put().some(p=>p[0]==='large')?'Where you placed them':'None',...(GLS.bigOn()?['Up to '+num('gBigN')+' lines tall']:[])],pv:()=>pvBig(GLS.bigOn(),num('gBigN')),
   build(b){R.bgW=grp(b,null);R.bg=tuner(R.bgW,'gBig','Amount',0,1,.01,q=>q?pct(q):'None',()=>+S.gBig||0,q=>set('gBig',q),commit);const G=grp(b,null);R.bn=tuner(G,'gBigN','Largest',2,24,1,q=>Math.round(q)+' lines tall',()=>num('gBigN'),q=>set('gBigN',Math.round(q)),commit);R.bnG=G;const H=grp(b,null);R.ba=ch(H,'gBigAt',{any:'Anywhere',heavy:'Where it is densest'},k=>pvAt(k));R.baG=H},
   up(){const rd=S.gGrid==='radial';R.bg.L.hidden=rd;const t=R.bg.inp.nextElementSibling;if(t&&t.classList.contains('tuner'))t.style.display=rd?'none':'';R.bnG.hidden=!GLS.bigOn();R.bnG.style.display=GLS.bigOn()?'':'none';const w=!rd&&+S.gBig>0;R.baG.hidden=!w;R.baG.style.display=w?'':'none';if(!rd)R.bg.refresh();R.bn.refresh();R.ba.refresh();
    R.bgW.querySelector('.why').textContent=rd?'Large letters need a grid with rows. Pick another Grid style and they come back.':'One character takes the space of several, so nothing overlaps. To choose the spot yourself, use Places in Composition.'}},
  {id:'gvar',n:'Size variety',q:'Do the characters vary in size?',hide:()=>!glOn(),tags:()=>[+S.gVar?pct(+S.gVar):'Even'],pv:()=>pvVar(+S.gVar||0),
   build(b){const G=grp(b,null);R.v=tuner(G,'gVar','Size variety',0,1,.01,q=>q?pct(q):'Even',()=>+S.gVar||0,q=>set('gVar',q),commit);G.querySelector('.why').textContent='Some characters shrink inside their cell. Letter size stays the largest.'},up(){R.v.refresh()}},
  {id:'grot',n:'Rotation',q:'Do the characters turn?',hide:()=>!glOn(),tags:()=>{const m=S.gRot||'aligned';return m==='aligned'?['Aligned']:[{tilted:'Tilted',scattered:'Scattered'}[m],pct(num('gRotA'))]},pv:()=>pvRot(S.gRot||'aligned',num('gRotA')),
   build(b){const G=grp(b,null);R.r=ch(G,'gRot',{aligned:'Aligned',tilted:'Tilted',scattered:'Scattered'},k=>pvRot(k,num('gRotA')),k=>k+num('gRotA'));
    R.rt=tuner(G,'gRotA','Amount',0,1,.01,pct,()=>num('gRotA'),q=>set('gRotA',q),commit);R.rW=G.querySelector('.why')},
   up(){R.r.refresh();R.rt.refresh();const m=S.gRot||'aligned',tw=R.rt.inp.nextElementSibling;if(tw&&tw.classList.contains('tuner'))tw.hidden=m==='aligned';R.rt.L.hidden=m==='aligned';
    R.rW.textContent=(m==='tilted'?'Every character leans the same way.':m==='scattered'?'Each character turns on its own.':'Characters stand upright.')+(glDir()!=='rows'?' Measured from Direction.':'')}}];
 const edgeGet=()=>S.gEdge!=null?+S.gEdge:S.mask==='orb'?.5:0;
 const pvEdge=e=>(x,W,H,C)=>{const g=x.createRadialGradient(W/2,H/2,H*.38*(1-.8*e),W/2,H/2,H*.4+1);g.addColorStop(0,C.ink);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H)};
 const edgeRow={id:'gedge',n:'Edge softness',q:'How gently does the shape fade out?',hide:()=>!glOn()||!(S.mask==='orb'||S.mask==='none'||!S.mask),tags:()=>[edgeGet()?pct(edgeGet()):'Hard'],pv:()=>pvEdge(edgeGet()),
   build(b){const G=grp(b,null);R.e=tuner(G,'gEdge','Edge softness',0,1,.01,q=>q?pct(q):'Hard',edgeGet,q=>set('gEdge',q),commit);G.querySelector('.why').textContent='A treatment, not a shape: on Full it softens the frame, on Circle it blurs the rim.'},up(){R.e.refresh()}};
 const GN={regular:'Regular',staggered:'Staggered',radial:'Radial',irregular:'Irregular'},dirN=()=>({rows:'Rows',field:'Follow field',out:'Outward',circles:glGridK()==='radial'?'Around':'Circles'});
 const moveRow={id:'gmove',n:'Pattern position',q:'Which part of the pattern do you see?',hide:()=>!glOn(),tags:()=>[(+S.panX||+S.panY)?'Moved':'Centred'],pv:()=>pvGrid('regular'),
   build(b){const G=grp(b,null);R.px=tuner(G,'panX','Across',-2,2,.01,pct,()=>+S.panX||0,q=>set('panX',+q),commit);R.py=tuner(G,'panY','Down',-2,2,.01,pct,()=>+S.panY||0,q=>set('panY',+q),commit)},up(){R.px.refresh();R.py.refresh()}};
 const giantRow={id:'ggiant',n:'Giant letters',q:'How many letters shape the picture, and how big?',hide:()=>!glOn()||S.mask!=='glyph',tags:()=>[num('gGiN')===1?'One letter':num('gGiN')+' letters',...(num('gGiS')!==1?[times(num('gGiS'))]:[])],pv:()=>pvBig(true,5),
   build(b){const G=grp(b,null);R.gn=tuner(G,'gGiN','How many',1,6,1,q=>String(Math.round(q)),()=>num('gGiN'),q=>set('gGiN',Math.round(q)),commit);G.querySelector('.why').textContent='Where two letters overlap the tone turns over, so both stay readable.';R.gs=tuner(grp(b,null),'gGiS','Size',.6,2.2,.05,times,()=>num('gGiS'),q=>set('gGiS',+q),commit)},up(){R.gn.refresh();R.gs.refresh()}};
 const comp=[moveRow,edgeRow,giantRow,{h:'Spatial organization'},
  {id:'ggrid',n:'Grid style',q:'How are the cells laid out?',hide:()=>!glOn(),tags:()=>[GN[glGridK()],...(+S.gBend?['Bent '+pct(+S.gBend)]:[])],pv:()=>pvGrid(S.gGrid||'regular'),
   build(b){const G=grp(b,null);R.gg=ch(G,'gGrid',GN,k=>pvGrid(k));R.gb=tuner(grp(b,null),'gBend','Bend the grid',0,1,.01,q=>q?pct(q):'None',()=>+S.gBend||0,q=>set('gBend',q),commit)},up(){R.gg.refresh();R.gb.refresh()}},
  {id:'gdir',n:'Direction',q:'Which way do the characters face?',hide:()=>!glOn(),tags:()=>[dirN()[glDir()]],pv:()=>pvDir(glDir()),
   build(b){const G=grp(b,null);R.d=chipset(G,'gDir',{rows:'Rows',circles:'Circles',out:'Outward',field:'Follow field'},{get:()=>glDir(),set:v=>set('gDir',v),commit:()=>commit(),pv:k=>pvDir(k),hide:k=>!GLDIRS[glGridK()].includes(k)});R.dB=G;R.dW=G.querySelector('.why')},
   up(){R.d.refresh();const d=glDir(),cb=R.dB.querySelector('[data-k=circles] span');if(cb)cb.textContent=dirN().circles;R.dW.textContent=glGridK()==='irregular'?'An irregular grid has no rows, so characters follow the pattern. Your choice comes back with the other grids.':d==='out'?'Characters point away from the centre.':d==='field'?'Characters turn along the pattern. Warp bends them too.':d==='circles'?'Characters turn around the centre.':'Characters sit in straight rows.'}}];
 const c4=(v,a,b)=>+Math.max(a,Math.min(b,+v)).toFixed(4);
 comp.push({id:'gput',n:'Places',q:'Where do the letters gather, clear or grow?',hide:()=>!glOn(),tags:()=>{const n=GLS.put().length;return[n?n+(n===1?' place':' places'):'None']},pv:pvPut,
  build(b){const G=grp(b,null);R.pt=UWOBJ.make(G,{},{id:'gPut',kind:'glyphs',row:'gput',label:'Places',max:8,types:GLS.T,items:GLS.put,name:(i,p)=>(i+1)+' · '+GLS.T[p[0]],make:(k,[x,y])=>[k,c4(x,0,1),c4(y,0,1),k==='large'?.35:.3,k==='large'?1:.6],
    shape:p=>({x:p[1],y:p[2],r:p[3]}),apply:(p,q)=>{p=p.slice();if(q.x!=null)p[1]=c4(q.x,-.2,1.2);if(q.y!=null)p[2]=c4(q.y,-.2,1.2);if(q.r!=null)p[3]=c4(q.r,.04,1);return p},rmin:.04,rmax:1,off:()=>!glOn(),
    write:(I,live)=>{GLS.pin();S.gPut=I.map(p=>p.slice());S.preset='';if(!live)window.UW_SCRUB=0;req();commit(live?700:0)},hit:(p,x,y,W,H)=>{const d=Math.hypot((x-p[1])*W,(y-p[2])*H);return d<=24?d:null},
    tuners:[{id:'s',l:'Strength',mn:0,mx:1,st:.01,f:pct,get:p=>p[4],set:(p,v)=>(p[4]=c4(v,0,1),p)},{id:'r',l:'Reach',mn:.04,mx:1,st:.005,f:pct,get:p=>p[3],set:(p,v)=>(p[3]=c4(v,.04,1),p)},{id:'x',l:'Across',mn:-.2,mx:1.2,st:.01,f:pct,get:p=>p[1],set:(p,v)=>(p[1]=c4(v,-.2,1.2),p)},{id:'y',l:'Height',mn:-.2,mx:1.2,st:.01,f:pct,get:p=>1-p[2],set:(p,v)=>(p[2]=c4(1-v,-.2,1.2),p)}]});R.ptW=G.querySelector('.why')},
  up(){R.pt.refresh();R.ptW.textContent=!GLS.put().length?'Add a place, then drag it on the art.':S.gGrid==='radial'&&GLS.put().some(p=>p[0]==='large')?'Large has no effect on a radial grid. Gather and Clear do.':'Gather and Clear move the empty space around. How much there is stays with Empty space.'}});
 /* Empty space: the number is the share of the form that is really blank */
 const spI=document.getElementById('sparsity');
 if(spI){const G0=spI.closest('.grp');for(const ev of ['pointerdown','keydown'])G0.addEventListener(ev,e=>{if(glOn()&&!e.target.closest('.chips')){GLS.pin();showShare()}},true);spI.addEventListener('input',()=>{if(glOn()&&S.gShare==null)S.gShare='keep';requestAnimationFrame(()=>requestAnimationFrame(showShare))});
  const w=mk('div','grp wide svG');w.innerHTML='<div class="lbl">When the pattern changes</div><p class="why"></p>';G0.after(w);R.sh=chipset(w,'gShare',{keep:'Keep this amount',follow:'Follow the pattern'},{get:()=>S.gShare==='follow'?'follow':'keep'/* an untouched starting point holds its amount as soon as something changes, so that is what it says */,set:v=>{v==='keep'?GLS.pin(true):GLS.loose();S.preset='';req()},commit:()=>commit(0)});R.sh.box.dataset.key='gShare';R.shW=w}
 /* Arrangement, Form, Detail, Warp and Contrast shape the pattern. The first time one of them is used, the empty space on screen is kept as a real share, so they no longer change it */
 for(const id of ['field','mask','xyPad','scale','warp','contrast']){const e=document.getElementById(id);if(e)for(const ev of ['pointerdown','keydown','click','input'])e.addEventListener(ev,()=>{if(glOn())GLS.pin()},true)}
 const showShare=()=>{if(!spI||!glOn())return;const g0=spI.closest('.grp');if(g0.nextSibling!==R.shW)g0.after(R.shW);const v=GLS.keep()?+S.sparsity:GLS.share(G),l=document.getElementById('v-sparsity');if(GLS.keep())delete spI.dataset.raw;else spI.dataset.raw=S.sparsity;if(S.gShare==null)delete R.sh.box.dataset.key;else R.sh.box.dataset.key='gShare';if(Math.abs(+spI.value-v)>.004){spI.value=v;try{spI._tun&&spI._tun()}catch(_){}}if(l)l.textContent=pct(v);
  const h=spI.closest('.grp').querySelector('.hint1');if(h)h.textContent=S.mask==='none'||!S.mask?'How much of the canvas stays blank.':'How much of the shape stays blank. The space around the shape is not counted.';R.sh.refresh();R.shW.querySelector('.why').textContent=GLS.keep()?'Arrangement, Detail and Form no longer change how much is blank.':'Arrangement, Detail and Form also change how much is blank.'};
 const open=new Set(JSON.parse(localStorage.getItem('glyphloom-glrows')||'[]'));const ctx={open,saveOpen:()=>{try{localStorage.setItem('glyphloom-glrows',JSON.stringify([...open]))}catch(_){}},refresh:()=>refresh()};
 const mm=mount(pM,'glRows',marks,ctx),mc=mount(pL,'glRows',comp,ctx);
 /* Edge softness sits right under Form (Rin 3:28 PM: a treatment, not a shape) */
 const place=()=>{if(window.UWWS)return;/* v125: mobile/ws.js places every row */const base=p=>[...p.querySelectorAll('.crows')].find(w=>!w.classList.contains('glRows')&&w.querySelector('.crow[data-row="size"],.crow[data-row="dist"]'));
  const bm=base(pM),bl=base(pL);
  if(bm){const after=(id,rows)=>{let at=bm.querySelector(`.crow[data-row="${id}"]`);if(!at)return;for(const r of rows){if(r.el&&at.nextSibling!==r.el)at.after(r.el);at=r.el}};
   after('mix',marks.filter(r=>r.id==='gpick'||r.id==='gcase'));after('size',marks.filter(r=>['gspc','gbig','gvar','grot'].includes(r.id)))}
  if(bl){const dist=bl.querySelector('.crow[data-row="dist"]');let h=dist&&dist.previousElementSibling;if(h&&h.classList.contains('crH')){for(const r of comp)if(r!==edgeRow&&r.id!=='gput'&&r.el&&r.el.parentNode!==bl)bl.insertBefore(r.el,h)}
   const pr=comp.find(r=>r.id==='gput');if(dist&&pr&&pr.el&&dist.nextSibling!==pr.el)dist.after(pr.el);const fo=bl.querySelector('.crow[data-row="out"]');if(fo&&edgeRow.el&&fo.nextSibling!==edgeRow.el)fo.after(edgeRow.el)}};
 function refresh(){place();showShare();refreshRows(mm.rows,{},open);refreshRows(mc.rows,{},open);
  /* Soft edge is now Edge softness on Full; the old shape stays for pieces that use it */
  const sv=document.querySelector('#mask [data-k="vignette"],[data-k="vignette"].chip');if(sv)sv.hidden=S.mask!=='vignette';
  for(const k in CAP){const b=document.querySelector(`#presets .chip[data-k="${k}"]`);if(b&&b.title!==CAP[k])b.title=CAP[k]}}
 window.__glRefresh=refresh;const soon=()=>{clearTimeout(refresh._t);refresh._t=setTimeout(refresh,60)};
 document.addEventListener('click',soon);
 try{const _s=sync;sync=function(){const r=_s.apply(this,arguments);soon();return r}}catch(_){}
 setTimeout(refresh,300);setTimeout(refresh,1500)})();
