/* ===== Change one colour, on the donut (trial, see donut_rp.py) =====
   The palette's colours lie on Donuthomo's icing as sprinkles. It opens as the simplest thing it can be, and each step adds one idea:
   1 where a colour sits, 2 how light it is, 3 how the colours move together, 4 the exact numbers. The wheel is one press away. Hybrid only: Compose keeps its sliders. */
const CDN=(()=>{const mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
 const STEPS=[['Colour','Drag a sprinkle to change its colour'],['Light','Lighter or darker'],['Together','Move one colour and the others follow'],['Numbers','Set a colour exactly']];
 function make(o){if(!window.DONUTHOMO||!DONUTHOMO.supported())return null;const {box}=o;let d=null,on=true,step=1,cx=null;
  const head=mk('div','dnTop'),steps=mk('div','dnSteps'),swap=mk('button','dnSwap');steps.setAttribute('role','group');steps.setAttribute('aria-label','How much to change');swap.type='button';
  STEPS.forEach(([n,t],i)=>{const b=mk('button','',`<b>${i+1}</b> ${n}`);b.type='button';b.title=t;b.onclick=()=>{step=i+1;up()};steps.append(b)});swap.onclick=()=>{on=!on;up();o.up()};head.append(steps,swap);o.strip.before(head);
  const crop=mk('div','dnCrop'),host=mk('div','dnHost');crop.append(host);const hint=mk('div','dnHint',STEPS[0][1]);o.nm.after(crop,hint);
  /* how light: this colour from dark to light, drawn as it would be */
  const rail=mk('canvas','dnRail');rail.tabIndex=0;rail.setAttribute('role','slider');rail.setAttribute('aria-label','Dark to light');rail.setAttribute('aria-valuemin',12);rail.setAttribute('aria-valuemax',98);hint.after(rail);
  const A=.12,Z=.98,PADX=14;function light(){const w=rail.clientWidth,h=rail.clientHeight;if(!w||!h)return;const k=Math.min(3,devicePixelRatio||1),[L,C,H]=o.lch(o.cols()[o.act()]||'#888');rail.width=Math.round(w*k);rail.height=Math.round(h*k);const x=rail.getContext('2d');x.scale(k,k);
   for(let i=0;i<64;i++){x.fillStyle=o.hex(A+(Z-A)*(i+.5)/64,C,H);x.fillRect(PADX+(w-2*PADX)*i/64,h/2-9,(w-2*PADX)/64+.7,18)}
   const X=PADX+(w-2*PADX)*Math.max(0,Math.min(1,(L-A)/(Z-A))),ink=getComputedStyle(rail).color;x.beginPath();x.arc(X,h/2,12,0,6.2832);x.fillStyle=o.cols()[o.act()];x.fill();x.lineWidth=3;x.strokeStyle='#fff';x.stroke();x.lineWidth=1.5;x.strokeStyle=ink;x.beginPath();x.arc(X,h/2,13.7,0,6.2832);x.stroke();
   const v=Math.round(L*100);rail.setAttribute('aria-valuenow',v);rail.setAttribute('aria-valuetext',v+'% light')}
  let rd=false;const lv=e=>{const r=rail.getBoundingClientRect();return A+(Z-A)*Math.max(0,Math.min(1,(e.clientX-r.left-PADX)/(r.width-2*PADX)))};
  /* a finger is followed once it goes sideways, so a scroll that starts here changes nothing; a tap sets it */let wait=null;
  rail.addEventListener('pointerdown',e=>{if(e.button)return;if(e.pointerType!=='mouse'){wait=[e.clientX,e.clientY];return}e.preventDefault();rail.focus({preventScroll:true});rail.setPointerCapture(e.pointerId);rd=true;o.light(lv(e),true)});
  rail.addEventListener('pointermove',e=>{if(wait){const x=Math.abs(e.clientX-wait[0]),y=Math.abs(e.clientY-wait[1]);if(y>6&&y>x){wait=null;return}if(x<6)return;wait=null;rd=true;try{rail.setPointerCapture(e.pointerId)}catch(_){}}if(rd)o.light(lv(e),true)});
  for(const t of ['pointerup','pointercancel'])rail.addEventListener(t,e=>{if(wait){wait=null;if(t==='pointerup'){o.light(lv(e),true);o.end()}return}if(rd){rd=false;o.end()}});
  rail.addEventListener('keydown',e=>{const s={ArrowRight:.01,ArrowUp:.01,ArrowLeft:-.01,ArrowDown:-.01}[e.key];if(!s)return;e.preventDefault();o.light(Math.max(A,Math.min(Z,o.lch(o.cols()[o.act()])[0]+s)),false)});
  /* the donut itself is made the first time it is seen */
  function start(){try{d=DONUTHOMO.mount(host,{max:12,retint:true,tray:'none',sprinkleScale:1.35})}catch(_){d=null;on=false;head.hidden=true;return}
   let moving=false;d.on('change',e=>{const i=d.at();if(i<0)return;if(e.reason==='select'){o.pick(i);return}if(e.reason!=='move')return;const c=e.palette[i];if(e.live){hint.classList.add('done');if(!moving)o.start(i);moving=true;o.move(c.H,c.C)}else{if(!moving){o.start(i);o.move(c.H,c.C)}moving=false;o.end()}});
   /* the page scrolls on past the donut's empty corners, and only the donut's own height is kept */
   const fit=()=>{const g=d.geometry(),s=g.size;host.style.marginTop=(-g.box[1]*s+6)+'px';crop.style.height=((g.box[3]-g.box[1])*s+16)+'px'};fit();new ResizeObserver(()=>setTimeout(fit,0)).observe(host);cx=fit}
  function up(){const hy=document.body.classList.contains('loH'),use=on&&hy;box.classList.toggle('dnOn',use);box.dataset.dn=use?step:0;head.hidden=!hy;steps.hidden=!on;swap.textContent=on?'Wheel':'Donut';swap.title=on?'Use the wheel instead':'Use the donut instead';[...steps.children].forEach((b,i)=>{b.setAttribute('aria-pressed',i+1===step);b.classList.toggle('in',i+1<step)});
   if(!use||!host.clientWidth)return;if(!d)start();if(!d)return up();d.tint(o.cols(),o.act());light()}
  return{up}}
 return{make}})();
