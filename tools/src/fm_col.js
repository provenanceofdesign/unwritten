/* ===== Formula's colour picker (Rin 12-26 17:21 UTC: "only show colour formula inside formula medium. I want the colour picker of formula to be the only colour picker inside colour tab for formula.") =====
   A kind of formula, the formula itself, and one slider for each of its numbers, lying on the colours it would give. A number that would change nothing in this piece is not shown.
   A piece that came with other colours keeps them until something here is used: the sliders then start at the formula closest to those colours, so the first move is a small one.
   Everything is written to S.mpal, as before; the colours themselves are still made by mpalBuild (cm_engine.js). */
const FCOL=(()=>{const{mk,grp,chipset,tuner,EQ}=UWR;
 const KIND={chroma:'Round the wheel',sine:'Waves',comp:'Opposites',geom:'Light to dark',seeded:'Chance'};
 const deg=v=>exPretty(String(+v.toFixed(1)))+'°',pct=v=>Math.round(v*100)+'%',cnt=v=>String(Math.round(v));
 /* id: [what it is, from, to, step, how it reads] */
 const H=['First colour',0,360,1,deg],C=['Vivid',0,.3,.005,v=>Math.round(v/.3*100)+'%'],K=['How many colours',2,8,1,cnt],B=['Background',0,1,.01,pct];
 const SL={chroma:{h:H,d:['Step to the next colour',0,360,.5,deg],L:['Light',0,1,.01,pct],C,k:K,b:B},
  sine:{d:['First colour',0,1,.01,v=>deg(v*360)],f:['Colours travelled',0,3,.05,v=>exPretty(String(+v.toFixed(2)))+'×'],a:['Light',0,1,.01,pct],m:['Vivid',0,.6,.01,v=>pct(v/.6)],k:K,b:B},
  comp:{h:H,s:['Split the opposite',0,90,1,deg],L0:['First light',0,1,.01,pct],L1:['Last light',0,1,.01,pct],C,k:K,b:B},
  geom:{h:H,d:['Step to the next colour',-60,60,1,deg],L0:['First light',0,1,.01,pct],r:['Each next one',.5,1.3,.01,v=>v===1?'As light':Math.round(Math.abs(v-1)*100)+'% '+(v<1?'darker':'lighter')],C,k:K,b:B},
  seeded:{seed:['Shuffle',0,99,1,cnt],L0:['First light',0,1,.01,pct],L1:['Last light',0,1,.01,pct],C,k:K,b:B}};
 const base=()=>S.palette==='__w'?S.pwBase:S.palette;
 /* the piece wears the formula exactly as written: no other palette, nothing adjusted on top */
 const on=()=>S.palette==='__m'&&!S.mono;
 const seen=()=>PAL[S.palette]||PAL.ember,colsOf=p=>palCols(p).slice(0,8);
 /* ---------- the formula closest to colours that came from somewhere else ---------- */
 let fitK='',fitV=null;
 function fit(){const p=seen(),T=colsOf(p),key=T.join()+p.bg+(S.mono?1:0);if(key===fitK)return fitV;fitK=key;
  if(base()==='__m'&&S.palette==='__m')return fitV=S.mpal;
  const n=Math.max(2,Math.min(8,T.length)),A=Array.from({length:n},(_,i)=>cmOk(cmRgbOf(T[i%T.length]))),pol=A.map(o=>[o[0],Math.hypot(o[1],o[2]),(Math.atan2(o[2],o[1])*180/Math.PI+360)%360]),avg=i=>pol.reduce((s,o)=>s+o[i],0)/n,b=cmOk(cmRgbOf(p.bg))[0].toFixed(2);
  const err=(g,P)=>mpalCols({gen:g,p:{[g]:P}}).cols.reduce((s,c,i)=>{const o=cmOk(cmRgbOf(c)),q=A[i];return s+(o[0]-q[0])**2+(o[1]-q[1])**2+(o[2]-q[2])**2},0);
  const h=pol[0][2],turn=((pol[1][2]-h)%360+360)%360,top={k:String(n),b},st={chroma:{h,d:turn,L:avg(0),C:avg(1)},geom:{h,d:Math.max(-60,Math.min(60,turn>180?turn-360:turn)),L0:pol[0][0],r:Math.max(.5,Math.min(1.3,Math.pow(pol[n-1][0]/Math.max(.05,pol[0][0]),1/(n-1)))),C:avg(1)},comp:{h,s:0,L0:pol[0][0],L1:pol[n-1][0],C:avg(1)}};
  let best=null;for(const g in st){const Q=st[g],str=()=>{const o={...top};for(const k in Q){const[,lo,hi,s]=SL[g][k];o[k]=String(+(Math.round(Math.max(lo,Math.min(hi,Q[k]))/s)*s).toFixed(3))}return o};let e=err(g,str());
   for(let f=.25;f>.004;f/=2)for(const k in Q){const[,lo,hi]=SL[g][k];for(const z of [1,-1]){for(let i=0;i<3;i++){const was=Q[k];Q[k]=Math.max(lo,Math.min(hi,was+z*f*(hi-lo)));const q=err(g,str());if(q<e-1e-7)e=q;else{Q[k]=was;break}}}}
   if(!best||e<best.e)best={e,g,p:str()}}
  return fitV={gen:best.g,p:{...((S.mpal||{}).p||mpalDefaults().p),[best.g]:best.p}}}
 const now=()=>on()?S.mpal:fit();
 const val=(c,id)=>{const v=mpalVal(c,id,c.gen);return id==='h'||id==='d'&&c.gen==='chroma'?((v%360)+360)%360:v};
 function wear(m){S.mpal=JSON.parse(JSON.stringify(m));PAL.__m=mpalBuild(S.mpal);S.pwBase='__m';try{pwReset()}catch(_){}S.mono=false;S.palette='__m';S.preset=''}
 const put=(id,t)=>{const c=now(),g=c.gen;wear({...c,p:{...(c.p||{}),[g]:{...mpalDefaults().p[g],...((c.p||{})[g]||{}),[id]:t}}})};
 /* what would change nothing here: the ground under cells that cover it, or one that was chosen elsewhere; hues of greys */
 const idle=(c,id)=>{if(id==='b'){if((S.cBg||'solid')!=='solid')return true;const v=FM.cfg(),geo=FM.state(v).D.geo,m=FM.mk(v,geo);return geo==='cells'&&m.rep==='filled'&&!(+m.inset>0)&&!(+m.bw>0)}
  return c.gen!=='sine'&&(id==='h'||id==='d'||id==='s'||id==='seed')&&mpalVal(c,'C',c.gen)<.004};
 /* ---------- the formula ---------- */
 /* a number that would change nothing is left as plain writing, and a ground made elsewhere is not mentioned */const T=p=>{const c=now();return idle(c,p)?exPretty(String((((c.p||{})[c.gen]||{})[p]??mpalDefaults().p[c.gen][p]))):{p}},rest=()=>[T('k'),' colours',...(idle(now(),'b')?[]:[', background ',T('b')])];
 /* greys have no hue to write about */const grey=(L,...o)=>idle(now(),'h')?o:[L,...o];
 const LINES={chroma:()=>grey(['hue',{sub:['n']},' = ',T('h'),'° + n·',T('d'),'°'],['light ',T('L'),', chroma ',T('C')],rest()),
  sine:()=>[['rgb = ',T('a'),' + ',T('m'),'·cos 2π',{v:'w'}],[{v:'w'},' = ',T('f'),{v:'t'},' + ',T('d'),' + (0, ⅓, ⅔)'],rest()],
  comp:()=>grey(['hue',{sub:['n']},' = ',T('h'),'° + (n odd)·(180° ± ',T('s'),'°)'],['light ',T('L0'),' to ',T('L1'),', chroma ',T('C')],rest()),
  geom:()=>[['light',{sub:['n']},' = ',T('L0'),'·',T('r'),{sup:['n']}],...grey(['hue',{sub:['n']},' = ',T('h'),'° + n·',T('d'),'°'],['chroma ',T('C')]),rest()],
  seeded:()=>grey(['hue',{sub:['n']},' = random(',T('seed'),', n)·360°'],['light ',T('L0'),' to ',T('L1'),', chroma ',T('C')],rest())};
 const model=(refresh,save)=>{const M={quiet:1,key:()=>null,sentence:()=>'',lines:()=>UWR.signs(LINES[now().gen](),id=>/^-\s*[\d.]/.test(M.get(id))),
  spec:id=>{const s=SL[now().gen][id];return s&&MPPAR[id]?{kind:'num',...MPPAR[id],n:s[0]}:null},
  get:id=>{const c=now(),P=(c.p||{})[c.gen]||{};return String(P[id]!=null?P[id]:mpalDefaults().p[c.gen][id])},
  check:(id,t)=>{const sp=MPPAR[id],r=exParse(t);if(!r.ok)return r;return sp.int&&Math.abs(r.v-Math.round(r.v))>1e-9?{ok:false,kind:'invalid',msg:'This one needs a whole number.'}:{ok:true}},
  note:()=>'',set:(id,t,o)=>{put(id,exStore(t));save(o);if(!(o&&(o.scrub||o.typing))){clearTimeout(M._t);M._t=setTimeout(refresh,60)}else paint()}};return M};
 /* ---------- each slider lies on what it would give ---------- */
 const N=60;function strip(c,id,g){const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const m=now();if(m.gen!==g)return;const P={...mpalDefaults().p[g],...((m.p||{})[g]||{})},i=c._inp,mn=+i.min,mx=+i.max,sig=[w,h,mn,mx,g,JSON.stringify({...P,[id]:0})].join('|');if(c._sig===sig)return;c._sig=sig;
  const d=Math.min(3,devicePixelRatio||1),W=c.width=Math.round(w*d),Y=c.height=Math.round(h*d),x=c.getContext('2d'),step=+i.step,n=Math.min(N,Math.round((mx-mn)/step)+1),gap=Math.max(1,Math.round(d));
  for(let q=0;q<n;q++){const v=mn+(mx-mn)*q/(n-1),r=mpalCols({gen:g,p:{[g]:{...P,[id]:String(v)}}}),x0=Math.round(W*q/n),x1=Math.round(W*(q+1)/n);x.fillStyle=r.bg;x.fillRect(x0,0,x1-x0,Y);if(id==='b'){const a=Math.round(Y*.3);r.cols.forEach((k,j)=>{x.fillStyle=k;const y=Math.round(a+(Y-2*a)*j/r.cols.length);x.fillRect(x0,y,x1-x0,Math.round(a+(Y-2*a)*(j+1)/r.cols.length)-y)});continue}
   const bh=(Y-gap*(r.cols.length+1))/r.cols.length;r.cols.forEach((k,j)=>{const y=Math.round(gap+j*(bh+gap));x.fillStyle=k;x.fillRect(x0,y,x1-x0,Math.round(gap+j*(bh+gap)+bh)-y)})}}
 /* ---------- the row ---------- */
 let ui=null;const mine=()=>Object.keys(PAL).filter(k=>PAL[k].custom&&PAL[k].mcfg&&!k.startsWith('__'));
 const swatch=(p,L)=>L.map(c=>`<i style="background:${c}"></i>`).join('')+`<em style="background:${p.bg}"></em>`;
 function paint(){if(!ui)return;const p=seen(),h=swatch(p,colsOf(p));if(ui.sw._h!==h){ui.sw._h=h;ui.sw.innerHTML=h}for(const s of ui.S[now().gen])s.c&&strip(s.c,s.id,now().gen)}
 function build(b,commit,refresh){ui={S:{}};const box=ui.box=mk('div','fcBox');b.appendChild(box);
  const G=grp(box,null);ui.kind=chipset(G,null,KIND,{pv:k=>(x,W,Y)=>{const q=now().p||{},D=mpalDefaults().p,r=mpalCols({gen:k,p:k==='sine'&&JSON.stringify(q.sine||D.sine)===JSON.stringify(D.sine)?{sine:{...D.sine,f:'4/5'}}:q}),w=W/r.cols.length;x.fillStyle=r.bg;x.fillRect(0,0,W,Y);r.cols.forEach((c,i)=>{x.fillStyle=c;x.fillRect(Math.round(i*w),0,Math.ceil(w),Math.round(Y*.74))})},sig:k=>k+JSON.stringify(now().p&&now().p[k]||0),get:()=>on()?S.mpal.gen:'',set:k=>{const c=now(),D=mpalDefaults().p,p={...D,...(c.p||{})};/* a whole wave ends on the colour it began with: untouched, it starts a little short of that, so every colour is a different one */if(k==='sine'&&JSON.stringify(p.sine)===JSON.stringify(D.sine))p.sine={...D.sine,f:'4/5'};wear({...c,gen:k,p})},commit:()=>commit(0)});ui.kind.box.setAttribute('role','group');ui.kind.box.setAttribute('aria-label','Kind of colour formula');
  const F=grp(box,null,'cmMath');ui.sw=mk('div','fcSw');ui.sw.setAttribute('role','img');ui.sw.setAttribute('aria-label','The colours, then the background');F.insertBefore(ui.sw,F.querySelector('.why'));ui.note=mk('p','fcNote','The formula closest to the colours this piece came with. Move anything to use it.');F.insertBefore(ui.note,F.querySelector('.why'));
  ui.eq=EQ(F,model(refresh,o=>{try{save()}catch(_){}try{sync()}catch(_){}req();if(!(o&&(o.scrub||o.typing)))try{recordSoon(o&&o.record!=null?o.record:400)}catch(_){}}));
  for(const g in SL){const D=grp(box,null,'fcS'),L=ui.S[g]=[];L.G=D;for(const id in SL[g]){const[n,lo,hi,st,f]=SL[g][id],read=()=>{const c=now();return c.gen===g?val(c,id):lo},u=tuner(D,null,n,lo,hi,st,()=>f(read()),read,q=>{if(Math.abs(q-read())<1e-9)return;put(id,UWR.fmtStep(q,st,st>=1));paint()},commit),r0=u.refresh;u.inp.dataset.fc=g+'.'+id;
    u.refresh=()=>{const v=read();u.inp.min=Math.min(lo,v);u.inp.max=Math.max(hi,v);r0()};CSEE.put(u.inp,'fc',c=>strip(c,id,g));L.push({id,u,c:u.inp.nextElementSibling._see})}}
  const E=grp(box,'Yours','fcMine');ui.mine=mk('div','chips cmHl');E.insertBefore(ui.mine,E.querySelector('.why'));ui.mineG=E;
  const A=ui.act=mk('div','cmActs'),sv=mk('button','pill','Save these colours');sv.type='button';A.append(sv);box.append(A);
  sv.onclick=e=>{e.stopPropagation();const p=PAL.__m||mpalBuild(S.mpal),d={id:'p'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36),type:'palette',name:KIND[S.mpal.gen],created:Date.now(),pal:{bg:p.bg,s:p.s.slice(),a:p.a,mcfg:JSON.parse(JSON.stringify(S.mpal))}};pals.unshift(d);regPal(d);palsChanged();try{writePal(d)}catch(_){}sv.textContent='Saved';setTimeout(()=>sv.textContent='Save these colours',1600);refresh()}}
 function up(){if(!ui)return;const c=now(),is=on();ui.kind.refresh();ui.eq.refresh();ui.note.hidden=is;ui.act.hidden=!is;
  for(const g in ui.S){const L=ui.S[g];L.G.hidden=g!==c.gen;if(g===c.gen)for(const s of L){const no=idle(c,s.id),i=s.u.inp;s.u.L.hidden=i.hidden=no;for(let e=i.nextElementSibling;e&&!e.matches('.lbl');e=e.nextElementSibling)if(e.matches('.tuner,.cmSee,.clE'))e.hidden=no;if(!no)s.u.refresh()}}
  const K=mine(),h=K.map(k=>k+PAL[k].bg+JSON.stringify(PAL[k].mcfg)).join()+(is?JSON.stringify(S.mpal):'');ui.mineG.hidden=!K.length;if(ui.mine._h!==h){ui.mine._h=h;ui.mine.textContent='';for(const k of K){const p=PAL[k],r=mpalCols(p.mcfg),t=mk('button','chip fcOne',swatch(r,r.cols));t.type='button';t.setAttribute('aria-label',p.n);t.title=p.n;t.setAttribute('aria-pressed',is&&JSON.stringify(p.mcfg)===JSON.stringify(S.mpal));t.onclick=e=>{e.stopPropagation();wear(p.mcfg);ui.commit(0)};ui.mine.append(t)}}
  paint()}
 return{build:(b,c,r)=>{build(b,c,r);ui.commit=c},up,on,show:v=>{if(ui)ui.box.hidden=!v},tag:()=>on()?KIND[S.mpal.gen]:'',fit:now,KIND,SL,idle}})();
