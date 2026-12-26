/* ===== Colour shows what it does (review proposal, Rin 12-26: "How do we visually make these slider configs communicate what they each represent?") =====
   Under each slider of Colour lies a strip of the palette itself: at every point along it, the colours the slider would give there, worked out by the same
   function that makes them. The strip can be pressed like the slider. "How many colours" is two pictures instead of a switch. Nothing here has a setting of its own. */
const CSEE=(()=>{const N=72;
 /* the palette before the four sliders, as pwBuild starts from it */
 const from=()=>{const k=S.palette==='__w'?S.pwBase:S.palette,b=PAL[k]||PAL.ember,g=MOODG[k]||(relL(hex(b.bg))>.5?'light':relL(hex(b.bg))<.03?'dark':'mid');
  return S.palette==='__w'&&S.pwVar&&S.pwVar!=='base'?pwVary(b,g,S.pwVar):b};
 const now=()=>S.palette==='__w'?PAL.__w||from():PAL[S.palette]||PAL.ember;
 const rows=p=>{const L=[...new Set([...p.s,p.a])],o=L.map((c,i)=>i).filter(i=>cRatio(hex(L[i]),hex(p.bg))>1.12);return o.length?o:L.map((_,i)=>i)};
 const TUNE={pwHue:0,pwWarm:1,pwViv:2,pwCon:3};
 function strip(c,id){const inp=document.getElementById(id)||c._inp;if(!inp)return;const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const p=id in TUNE?from():now(),a=['pwHue','pwWarm','pwViv','pwCon'].map(k=>+S[k]||0);
  const sig=[w,h,id,p.bg,p.s,p.a,id in TUNE?a.map((v,i)=>i===TUNE[id]?'':v):'',S.rver].join('|');if(c._sig===sig)return;c._sig=sig;
  const d=Math.min(3,devicePixelRatio||1);c.width=Math.round(w*d);c.height=Math.round(h*d);const x=c.getContext('2d'),W=c.width,H=c.height,mn=+inp.min,mx=+inp.max,L=[...new Set([...p.s,p.a])],R=rows(p),gap=Math.max(1,Math.round(d)),bh=(H-gap*(R.length+1))/R.length;
  for(let i=0;i<N;i++){const x0=Math.round(W*i/N),x1=Math.round(W*(i+1)/N),v=mn+(mx-mn)*i/(N-1);
   if(id==='contrast'){/* how light turns into dark: the same curve the letters are chosen by */for(let y=0;y<H;y+=d){const t=Math.min(1,Math.max(0,(1-y/H-.5)*v+.5));x.fillStyle=pwMixHex(p.bg,pwInk(p),t);x.fillRect(x0,y,x1-x0,d)}continue}
   let q={bg:p.bg,c:L};if(id in TUNE){const b=a.slice();b[TUNE[id]]=v;const t=pwTune({bg:p.bg,s:L,a:p.a},...b);q={bg:t.bg,c:t.s}}
   x.globalAlpha=1;x.fillStyle=q.bg;x.fillRect(x0,0,x1-x0,H);if(id==='cOpa')x.globalAlpha=v;
   R.forEach((r,j)=>{x.fillStyle=q.c[r];const y=Math.round(gap+j*(bh+gap));x.fillRect(x0,y,x1-x0,Math.round(gap+j*(bh+gap)+bh)-y)})}
  x.globalAlpha=1}
 const list=[];
 /* fn: a strip that paints itself (fm_col.js) */function put(inp,id,fn){const t=inp&&inp.nextElementSibling;if(!t||!t.classList.contains('tuner')||t._see)return;const c=document.createElement('canvas');c.className='cmSee';c.setAttribute('aria-hidden','true');c._inp=inp;t._see=c;t.after(c);list.push([c,id,fn]);if(ro)ro.observe(c);
  /* the strip hands its touches to the slider as they are, so a finger that goes up or down the page scrolls it and changes nothing (it used to count every touch as a press) */
  const hand=e=>{if(e.type==='pointerdown'&&e.pointerType==='mouse'){e.preventDefault();t.focus({preventScroll:true})}t.dispatchEvent(new PointerEvent(e.type,{bubbles:true,cancelable:true,pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:e.isPrimary,clientX:e.clientX,clientY:e.clientY,button:e.button,buttons:e.buttons}))};
  for(const n of ['pointerdown','pointermove','pointerup','pointercancel'])c.addEventListener(n,hand)}
 /* all the colours, or one: two pictures of the same row of marks */
 let ro=null,two=null;function mono(){const i=document.getElementById('mono'),g=i&&i.closest('.grp');if(!g||two)return;two=document.createElement('div');two.className='cmTwo';two.setAttribute('role','group');two.setAttribute('aria-label','Colours used');
  for(const [k,n] of [[0,'Whole palette'],[1,'One colour']]){const b=document.createElement('button');b.type='button';b.innerHTML='<i></i><span>'+n+'</span>';b.onclick=e=>{e.stopPropagation();if(!!S.mono!==!!k)i.click()};two.append(b)}
  g.append(two);g.classList.add('cmMono')}
 function up(){if(!two)mono();const p=now();for(const [c,id,fn] of list)fn?fn(c):strip(c,id);
  if(two){const L=palCols(p),ink='rgb('+lut(p)[63].match(/[\d.]+/g).slice(0,3).join()+')';[...two.children].forEach((b,k)=>{b.setAttribute('aria-pressed',!!S.mono===!!k);const h=Array.from({length:6},(_,i)=>`<b style="background:${k?ink:L[i%L.length]}"></b>`).join('');const e=b.firstChild;if(e._h!==p.bg+h){e._h=p.bg+h;e.style.background=p.bg;e.innerHTML=h}})}}
 const watch=()=>{if(!ro&&window.ResizeObserver){ro=new ResizeObserver(()=>up());for(const [c] of list)ro.observe(c)}};
 /* the palettes slide under a mouse as they do under a finger; the row is rebuilt often, so the page listens */
 let pull=null;document.addEventListener('pointerdown',e=>{const f=e.pointerType==='mouse'&&e.button===0&&e.target.closest&&e.target.closest('#palette .pmood');if(f)pull={f,x:e.clientX,l:f.scrollLeft,on:false}});
 addEventListener('pointermove',e=>{if(!pull)return;const d=e.clientX-pull.x;if(!pull.on&&Math.abs(d)<6)return;pull.on=true;pull.f.scrollLeft=pull.l-d});
 addEventListener('pointerup',()=>{if(pull&&pull.on){const stop=e=>{e.stopPropagation();e.preventDefault()};addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>removeEventListener('click',stop,true),0)}pull=null});addEventListener('pointercancel',()=>{pull=null});
 return{put,up,watch}})();
