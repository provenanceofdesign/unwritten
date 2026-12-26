import sys,os
src=open('base/index.v91-pre-scorev2.html').read()  # frozen base (v91); every later change is a module or *_rp.py patch below
def RP(a,b):
    global src
    assert src.count(a)==1,a
    src=src.replace(a,b)
# A part of the base that has become a module of its own: the old text is taken out here and the module is put back in its place after every patch below. path can name several files, in order.
MODULES={}
def MODULE(path,start,end):
    global src
    i=src.index(start);j=src.index(end,i);assert src.count(start)==1,start
    MODULES['/*@'+path+'*/']=path;src=src[:i]+'/*@'+path+'*/'+src[j:]
RP("const snap=()=>Object.fromEntries(KEEP.map(k=>[k,Array.isArray(S[k])?S[k].slice():S[k]]));","const copyVal=v=>v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v;\nconst snap=()=>Object.fromEntries(KEEP.map(k=>[k,copyVal(S[k])]));")
RP("if(j&&j.m){showReveal(j.m,j.s);return}","if(j&&j.m){showReveal(j.m,j.s&&j.s.seed!=null?recipeClean(j):null);return}")
RP("if(revealed){applyFav({settings:revealed});openSecret(false);","if(revealed){UWPIC.open(revealed);openSecret(false);")
RP("(function tick(ts){if(S.drift){","let playId=0;/* the clock runs only while the art moves */function playClock(ts){playId=0;if(S.drift){")
RP("}else playLast=0;requestAnimationFrame(tick)})(0);",";playId=requestAnimationFrame(playClock)}else playLast=0}playClock(0);")
RP("if(on&&!anim)anim=requestAnimationFrame(loop);if(typeof dockSync","if(on&&!anim)anim=requestAnimationFrame(loop);if(on&&!playId)playId=requestAnimationFrame(playClock);if(typeof dockSync")
MODULE('aurora/draw.js','let AOC=null;\nfunction auroraBegin(','\nfunction townCity(x,W,H,r,C,o){const n=vnz(r),sid=o.sid,p=PAL[S.palette],light=C.light;')  # v131: how an aurora is drawn (sky, stars, curtains, horizon)
MODULE('piece/piece.js','function applyFav(f){const st=f.settings||{};',"\n$('favs').addEventListener('click',async e=>{const card=e.target.closest('.fav')")  # v133: what a piece is: collecting one, and opening one
MODULE('export/picture.js','const CRC=(()=>{',"\n$('copyTxt').onclick=async")  # v132: what an exported picture or text is made of, and how a message is read back
MODULE('export/save.js piece/recipe.js piece/keep.js','let dl=null;\n(async()=>{try{if(window.claude&&claude.use)',"\n\n$('exploreClose').onclick=()=>openExplore(false);")  # v132: how a file reaches the person
RP("if(Array.isArray(v))return v.length+' on';if(typeof v==='number')return k==='cell'","if(Array.isArray(v))return v.length+' on';if(typeof v==='object')return 'adjusted';if(typeof v==='number')return k==='cell'")
RP("const NM={seed:'Seed',",open('nm.txt').read().strip())
# history labels: name nested settings by their visible control, hide bookkeeping keys (Rin 12-12)
RP(" function lab(i){const b=hist[i],a=hist[hPar(i)]",open('hlab.txt').read().rstrip('\n')+"\n function lab(i){const b=hist[i],a=hist[hPar(i)]")
# v67 startup crash (Rin's Mac stuck on splash): pwBuild ran at startup before const relL existed (TDZ) -> hoisted function + guard
RP("const relL=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};","function relL(c){const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])}")
RP("if(S.palette==='__w')pwBuild();","if(S.palette==='__w'){try{pwBuild()}catch(e){console.error('pwBuild at start',e)}}")
RP("const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));","function hex(h){return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}")
# v67 Rin's "Un" logo (brand/un_logo.svg) on the splash and the desktop header, follows ink colour
RP('<div class="sp-name">Unwritten<span class="dot">.</span></div>','<div class="sp-name" aria-label="Unwritten."><svg class="unLogo" viewBox="0 0 136 127" aria-hidden="true"><path fill="currentColor" d="M55.0909 32H80.3636V91.6364C80.3636 98.7273 78.6667 104.864 75.2727 110.045C71.9091 115.197 67.2121 119.182 61.1818 122C55.1515 124.788 48.1515 126.182 40.1818 126.182C32.1515 126.182 25.1212 124.788 19.0909 122C13.0606 119.182 8.36364 115.197 5 110.045C1.66667 104.864 2.08616e-06 98.7273 2.08616e-06 91.6364L0 21.8182L25.2727 0V89.4545C25.2727 92.3333 25.9091 94.9091 27.1818 97.1818C28.4545 99.4242 30.2121 101.182 32.4546 102.455C34.7273 103.727 37.303 104.364 40.1818 104.364C43.0909 104.364 45.6667 103.727 47.9091 102.455C50.1515 101.182 51.9091 99.4242 53.1818 97.1818C54.4546 94.9091 55.0909 92.3333 55.0909 89.4545V32Z"/><path fill="currentColor" d="M80.2841 94.1818H55.0114L55.0114 34.5455C55.0114 27.4545 56.7083 21.3182 60.1023 16.1364C63.4659 10.9848 68.1629 7 74.1932 4.18182C80.2235 1.39394 87.2235 -6.96733e-07 95.1932 0C103.223 7.02032e-07 110.254 1.39394 116.284 4.18182C122.314 7 127.011 10.9849 130.375 16.1364C133.708 21.3182 135.375 27.4545 135.375 34.5455V104.364L110.102 126.182L110.102 36.7273C110.102 33.8485 109.466 31.2727 108.193 29C106.92 26.7576 105.163 25 102.92 23.7273C100.648 22.4545 98.072 21.8182 95.1932 21.8182C92.2841 21.8182 89.7083 22.4545 87.4659 23.7273C85.2235 25 83.4659 26.7576 82.1932 29C80.9205 31.2727 80.2841 33.8485 80.2841 36.7273L80.2841 94.1818Z"/></svg><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Unwritten.</span></div>')
RP('<span class="bname">Unwritten<span class="dot">.</span></span>','<span class="bname"><svg class="unLogo" viewBox="0 0 136 127" aria-hidden="true"><path fill="currentColor" d="M55.0909 32H80.3636V91.6364C80.3636 98.7273 78.6667 104.864 75.2727 110.045C71.9091 115.197 67.2121 119.182 61.1818 122C55.1515 124.788 48.1515 126.182 40.1818 126.182C32.1515 126.182 25.1212 124.788 19.0909 122C13.0606 119.182 8.36364 115.197 5 110.045C1.66667 104.864 2.08616e-06 98.7273 2.08616e-06 91.6364L0 21.8182L25.2727 0V89.4545C25.2727 92.3333 25.9091 94.9091 27.1818 97.1818C28.4545 99.4242 30.2121 101.182 32.4546 102.455C34.7273 103.727 37.303 104.364 40.1818 104.364C43.0909 104.364 45.6667 103.727 47.9091 102.455C50.1515 101.182 51.9091 99.4242 53.1818 97.1818C54.4546 94.9091 55.0909 92.3333 55.0909 89.4545V32Z"/><path fill="currentColor" d="M80.2841 94.1818H55.0114L55.0114 34.5455C55.0114 27.4545 56.7083 21.3182 60.1023 16.1364C63.4659 10.9848 68.1629 7 74.1932 4.18182C80.2235 1.39394 87.2235 -6.96733e-07 95.1932 0C103.223 7.02032e-07 110.254 1.39394 116.284 4.18182C122.314 7 127.011 10.9849 130.375 16.1364C133.708 21.3182 135.375 27.4545 135.375 34.5455V104.364L110.102 126.182L110.102 36.7273C110.102 33.8485 109.466 31.2727 108.193 29C106.92 26.7576 105.163 25 102.92 23.7273C100.648 22.4545 98.072 21.8182 95.1932 21.8182C92.2841 21.8182 89.7083 22.4545 87.4659 23.7273C85.2235 25 83.4659 26.7576 82.1932 29C80.9205 31.2727 80.2841 33.8485 80.2841 36.7273L80.2841 94.1818Z"/></svg><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Unwritten.</span></span>')
RP('.sp-name .dot{color:var(--acc)}','.sp-name .dot{color:var(--acc)}\n.sp-name .unLogo{display:block;height:clamp(84px,min(26vw,20vh),168px);width:auto;margin:0 auto 18px}\n.bname .unLogo{display:block;height:26px;width:auto}')
# v66 sharp medium cards + footer thumbnail (Rin 12-12 8 PM: blurry): kind previews drawn at 3x canvas, same composition
RP('<canvas width="152" height="96" data-pv="${pv}:${k}" aria-hidden="true">','<canvas width="${pv===\'kind\'?608:152}" height="${pv===\'kind\'?384:96}" data-pv="${pv}:${k}" aria-hidden="true">')
RP('<button type="button" class="phType"><canvas class="trTh" width="152" height="96">','<button type="button" class="phType"><canvas class="trTh" width="456" height="288">')
RP("if(val!=='glyphs'){const TW=c.width*3,TH=c.height*3;","if(val!=='glyphs'){const TW=608,TH=Math.round(608*c.height/c.width);")
RP("G=compute(76,48,0);draw(x,76,48,2);boostThumb(c);return}","G=compute(76,48,0);draw(x,76,48,c.width/76);boostThumb(c);return}")
RP("JSON.stringify(nz(a[k]))!==JSON.stringify(nz(b[k]))&&k!=='panY');if(!ch.length)return['No change',''];","JSON.stringify(nz(a[k]))!==JSON.stringify(nz(b[k]))&&k!=='panY');{const vis=ch.filter(k=>!HIDE.has(k));if(vis.length){ch.length=0;ch.push(...vis)}else if(ch.some(k=>k!=='rver')){const k=ch.find(k=>k!=='rver');ch.length=0;ch.push(k)}else ch.length=0}if(!ch.length)return['No change',''];")
RP("if(ch.length===1){const k=ch[0];return[nm(k),fv(k,a[k])+' → '+fv(k,b[k])]}","if(ch.length===1){const k=ch[0];if(k==='palCur'||k==='palMine')return['Palette',fv('palette',a[k])+' → '+fv('palette',b[k])];if(isO(a[k])||isO(b[k])){const L=leaves(a[k]||{},b[k]||{},k,[],0);if(L.length===1){const p=L[0];return[lname(p),lval(p,getP(a,p))+' → '+lval(p,getP(b,p))]}const ns=[...new Set(L.map(lname))];return[nm(k),ns.slice(0,3).join(', ')+(ns.length>3?' +'+(ns.length-3):'')]}return[nm(k),fv(k,a[k])+' → '+fv(k,b[k])]}")
RP("  if(ch.length===2)return[nm(ch[0])+' × '+nm(ch[1])","  if(ch.some(k=>isO(a[k])||isO(b[k]))){const L=ch.flatMap(k=>isO(a[k])||isO(b[k])?leaves(a[k]||{},b[k]||{},k,[],0):[k]);if(L.length===1){const p=L[0];return p.includes('.')?[lname(p),lval(p,getP(a,p))+' → '+lval(p,getP(b,p))]:[nm(p),fv(p,a[p])+' → '+fv(p,b[p])]}const ns=[...new Set(L.map(p=>p.includes('.')?lname(p):nm(p)))];if(ns.length===1){const p=L[0];return[ns[0],L.length+' settings']}return[ns.length===2?ns.join(' and '):'Several changes',ns.slice(0,3).join(', ')+(ns.length>3?' +'+(ns.length-3):'')]}\n  if(ch.length===2)return[nm(ch[0])+' × '+nm(ch[1])")
RP("Object.assign(t,p);for(const q in p)if(Array.isArray(p[q]))t[q]=p[q].slice();return t}","for(const q of ['cmBurst','cmFormula','cmScore','cOpa','cBg','cBgI'])if(!(q in DV))delete t[q];Object.assign(t,p);for(const q in p)if(Array.isArray(p[q]))t[q]=p[q].slice();return t}")
RP("try{presetApply(b.dataset.k);S.secret='';S.bloom=0;S.sparks=0;","try{presetApply(b.dataset.k);if(!('mono' in PRESETS[b.dataset.k]))S.mono=false;S.secret='';S.bloom=0;S.sparks=0;")
# Rin 12-12 2:21 PM: starting points bring their own look (every medium). presetApply already resets every DV key (look included) and the
# preset overrides it; keys a preset leaves out get DV, not the user's look. One history entry, so undo restores the previous look.
# a starting point also sets the palette bookkeeping the Colour row would otherwise write later (second undo step, Rin 12-12)
RP("for(const q in p)if(Array.isArray(p[q]))t[q]=p[q].slice();return t}","for(const q in p)if(Array.isArray(p[q]))t[q]=p[q].slice();{const b0=t.palette==='__w'?t.pwBase:t.palette;if(b0&&b0!=='__m'&&PAL[b0]){if(PAL[b0].custom)t.palMine=b0;else t.palCur=b0}}return t}")
# the art's pinch only changes Letter/Mark size in mediums that use it; Burst, Formula and Score have their own size controls, so there it does nothing (no hidden S.cell write, no history)
RP(" st.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===2){"," st.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||['burst','formula','score'].includes(S.kind))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===2){")
# Rin 12-12 4:14 PM: the medium row is not a dropdown. Whole row opens the medium browser; plain "All mediums" / "Done" label, no chevron, no outline
RP("<button type=\"button\" class=\"trBtn\"><span>Change</span>'+SVG.chev+'</button>';","<button type=\"button\" class=\"trBtn\"><span class=\"trL\">All mediums</span></button>';")
RP("row.classList.toggle('on',!!k&&k.dataset.tab==='kind');","row.classList.toggle('on',!!k&&k.dataset.tab==='kind');{const l=row.querySelector('.trL');if(l)l.textContent=k&&k.dataset.tab==='kind'?'Done':'All mediums'}")
RP("if(tabs)tabs.parentNode.insertBefore(row,tabs);let lastTab='marks';","if(tabs)tabs.parentNode.insertBefore(row,tabs);let lastTab='marks';row.addEventListener('click',e=>{if(!e.target.closest('.trBtn'))row.querySelector('.trBtn').click()});")
# rotating iPad landscape -> portrait: the phone homes for undo/redo/History and Save were only set at load (Rin 12-12)
RP("const oL=window.layoutInsp;window.layoutInsp=()=>{oL();place()};place();","const oL=window.layoutInsp;window.layoutInsp=()=>{oL();place()};place();matchMedia('(min-width:821px)').addEventListener('change',()=>{setTimeout(place,0);setTimeout(place,300)});{let w=B.classList.contains('ph2');new MutationObserver(()=>{const n=B.classList.contains('ph2');if(n!==w){w=n;place()}}).observe(B,{attributes:true,attributeFilter:['class']})}")
RP("presetApply(k);lookSet(LK);S.preset=k;","presetApply(k);if(S.palette==='__w')try{pwBuild()}catch(_){}if(S.kind==='formula'&&window.__fmAPI)try{__fmAPI.frz()}catch(_){}S.preset=k;")
RP("function buSyms(){if(Array.isArray(S.buSym)&&S.buSym.length)return S.buSym;","function buSyms(){if(Array.isArray(S.buSym)&&S.buSym.length){const o=Object.keys(BUSYM).filter(k=>S.buSym.includes(k));return o.length?o:S.buSym}")
RP("function compute(W,H,t){","function compute(W,H,t){const _sc=S.scripts;if(Array.isArray(_sc)){const o=Object.keys(SETS).filter(k=>_sc.includes(k));if(o.length===_sc.length&&o.join()!==_sc.join()){S.scripts=o;try{return compute0(W,H,t)}finally{S.scripts=_sc}}}return compute0(W,H,t)}\nfunction compute0(W,H,t){")
RP("let tt;function toast(m){","let tt;function toast(m){return;/* Rin 12-11 7:42 PM: no temporary pop-ups; undo is the undo button */")
RP("score:{n:'Score',d:'A graphic music score in one of three styles'","score:{n:'Score',d:'Music you can see. Art you can hear.'")
RP("marks:'What gets drawn, and how big',layout:'Where marks gather, detail and warp'","marks:'What is it made of?',layout:'How does it come together?'")

RP(" diagram:{n:'Diagram',d:'Arrows, hatching and labels, like a design diagram',pal:'drafting',marks:{arrows:'Arrows',loops:'Loops'}}\n};"," diagram:{n:'Diagram',d:'Arrows, hatching and labels, like a design diagram',pal:'drafting',marks:{arrows:'Arrows',loops:'Loops'}},\n formula:{n:'Formula',d:'Mathematics that solves nothing.',pal:'paper',marks:{eq:'Equation'}}\n};")
RP("'flow','aurora','chart','diagram'].includes(S.kind))S.kind='glyphs';","'flow','aurora','chart','diagram','formula'].includes(S.kind))S.kind='glyphs';")
src=src.replace("PAL[S.palette]","PALE()")
assert src.count("if(!PALE())S.palette='ember';")==1
src=src.replace("if(!PALE())S.palette='ember';","if(S.palette==='__m'||S.pwBase==='__m'){try{PAL.__m=mpalBuild(S.mpal)}catch(e){}}if(!PAL[S.palette])S.palette='ember';")
assert src.count("if(!TYPES[S.font])S.font='clean';if(S.palette==='__m'||S.pwBase==='__m'){try{PAL.__m=mpalBuild(S.mpal)}catch(e){}}if(!PAL[S.palette])S.palette='ember';")==1
src=src.replace("if(!TYPES[S.font])S.font='clean';if(S.palette==='__m'||S.pwBase==='__m'){try{PAL.__m=mpalBuild(S.mpal)}catch(e){}}if(!PAL[S.palette])S.palette='ember';","if(!TYPES[S.font])S.font='clean';if(S.palette==='__m'||S.pwBase==='__m'){try{PAL.__m=mpalBuild(S.mpal)}catch(e){}}if(!PAL[S.palette]&&S.palette!=='__w')S.palette='ember';")  # v68 keep the working palette if its startup build failed
src=src.replace("if(!PAL[S.palette]&&S.palette!=='__w')S.palette='ember';","if((S.palette==='__e'||S.pwBase==='__e')&&S.pEd&&S.pEd.s){PAL.__e={n:S.pEd.n||'Edited',bg:S.pEd.bg,s:S.pEd.s.slice(),a:S.pEd.a,cols:(S.pEd.cols||[]).slice(),edited:1}}if(!PAL[S.palette]&&S.palette!=='__w')S.palette='ember';",1)  # v83 edited palette (Hue Orbit)
# v83 Flair: Glow visible from the first 10% (sqrt curve) and, on light grounds, a halo in the material's own colour instead of a Multiply smudge. Gated: older pieces keep the old glow.
_g="ctx.globalCompositeOperation=p.light?'multiply':'lighter';ctx.globalAlpha=Math.min(1,(p.light?0.18:0.42)*bs*1.7);"
assert src.count(_g)==1,'glow'
src=src.replace(_g,"const nG=rverAtLeast('2026-12-13.flair'),bq=nG?Math.sqrt(bs):bs;ctx.globalCompositeOperation=p.light?(nG?'source-over':'multiply'):'lighter';ctx.globalAlpha=Math.min(1,(p.light?(nG?0.34:0.18):0.42)*bq*1.7);")
# v83 History fixes: no history entries while a shuffle runs (one entry at the end), one name per change, palette-coloured placeholder thumbnails
src=src.replace("const ch=KEEP.filter(k=>a[k]!==undefined&&b[k]!==undefined&&JSON.stringify(nz(a[k]))!==JSON.stringify(nz(b[k]))&&k!=='panY');","let ch=KEEP.filter(k=>a[k]!==undefined&&b[k]!==undefined&&JSON.stringify(nz(a[k]))!==JSON.stringify(nz(b[k]))&&k!=='panY'&&k!=='rver'&&k!=='preset');{const sn=new Set();ch=ch.filter(k=>{const n=nm(k);if(sn.has(n))return false;sn.add(n);return true})}",1)
src=src.replace("""'<span class="hpTh"></span>'""","""`<span class="hpTh" style="background:${((PAL[(hist[i]||{}).palette]||{}).bg)||''}"></span>`""",1)
for t in ["sn.add(n);return true})}","(hist[i]||{}).palette]"]: assert src.count(t)==1,t

# neutral previews (mobile audit 12-12)
RP("function drawPv(r,c){","function drawPv(r,c){const _n=PVN;PVN=pvNeutral(c)?1:0;try{return drawPv0(r,c)}finally{PVN=_n}}\nfunction drawPv0(r,c){")
RP("const [kind,val0]=c.dataset.pv.split(':'),","PVN=(pvNeutral(c)&&!/^(kind|palette|pal|pw)/.test(c.dataset.pv))?1:0;const [kind,val0]=c.dataset.pv.split(':'),")
RP("}finally{S=keep;G=keepG}}","}finally{S=keep;G=keepG;PVN=0}}")

# living app icon hook (Rin 12-11 9:36 PM)

# Contrast v2, gated by renderer version (Rin 12-11 10:37 PM)
RP("if(!isBg)L=bL+(L-bL)*(1+c*.55);return fromLCh(L,Math.hypot(A,B),Math.atan2(B,A))};return {bg:f(p.bg,true),s:p.s.map(x=>f(x)),a:f(p.a)}}","if(!isBg&&!nc)L=bL+(L-bL)*(1+c*.55);const o=fromLCh(L,Math.hypot(A,B),Math.atan2(B,A));return(!isBg&&nc)?pwMixHex(o,c>0?ink:p.bg,pwAmt(c)):o};const nc=!!c&&rverAtLeast('2026-12-12.contrast2'),ink=nc?pwInk(p):null;return {bg:f(p.bg,true),s:p.s.map(x=>f(x)),a:f(p.a)}}")

# Burst v2: old symbol-burst type memory is not restored into the new Burst
RP("function tmLoad(k){const o=TMEM[k];if(!o)return false;","function tmLoad(k){const o=TMEM[k];if(!o)return false;if(k==='burst'&&!o.bxPat)return false;")

# curated CMY palette "Process" (design thread, 12-11 11:51 PM)
RP("bleach:{n:'Bleach',","process:{n:'Process',bg:'#f4efe3',s:['#ebe4d3','#f6d77a','#f2c230','#00a3c4','#e8307a'],a:'#e8307a',light:1},bleach:{n:'Bleach',")
# tuner tick labels never overlap (mobile audit 12-12)
RP("x.fillStyle=ink;x.font=`500 11px ${cs.fontFamily}`;x.textAlign='center';x.textBaseline='alphabetic';","x.fillStyle=ink;x.font=`500 ${w<520?12:11}px ${cs.fontFamily}`;x.textAlign='center';x.textBaseline='alphabetic';let _lr=-1e9;const _lab=(s,px,y)=>{if(window.UW_NOTICK!==0)return;const tw=x.measureText(s).width;if(px-tw/2<_lr+10||px-tw/2<2||px+tw/2>w-2||Math.abs(px-w/2)<tw/2+14)return;_lr=px+tw/2;x.fillText(s,px,y)};")
RP("if(maj&&!bands){x.globalAlpha=.75*fade;x.fillText(fmtv(+val.toFixed(4)),px,h-21)}","if(maj&&!bands){x.globalAlpha=.75*fade;_lab(fmtv(+val.toFixed(4)),px,h-21)}")
RP("x.fillText(lab,Math.min(Math.max(pm,px0+24),px1-24),h-24)}","_lab(lab,Math.min(Math.max(pm,px0+24),px1-24),h-24)}")
# viewport pass 12-12: type subtitle only names a starting point of this medium; new Burst gets its own description
RP("burst:{n:'Burst',d:'A halftone burst of symbols around a centre'","burst:{n:'Burst',d:'A halftone of nothing.'")
RP("const pr=S.preset&&PRESETS[S.preset]?PRESETS[S.preset].n:'';","const pr=S.preset&&PRESETS[S.preset]&&(PRESETS[S.preset].kind||'glyphs')===S.kind?PRESETS[S.preset].n:'';")
RP("burst:`${(()=>{const L=buSyms().map(k=>BUSYM[k].toLowerCase());","burst:(()=>{try{return !BU.legacy()}catch(_){return false}})()?(()=>{const A=(Array.isArray(S.bxShape)&&S.bxShape.length?S.bxShape:['dot']).map(k=>(BU.SHN[k]||k).toLowerCase());const t=A.length>2?A.slice(0,-1).join(', ')+' and '+A[A.length-1]:A.join(' and ');const pt=((BU.PAT[S.bxPat]||{}).n||'a shaped field').toLowerCase(),sc=(BU.SCR[S.bxScr]||'square').toLowerCase();return `A halftone of nothing: ${t} on a ${sc} screen, toned by ${pt}, ${tone}.`})():`${(()=>{const L=buSyms().map(k=>BUSYM[k].toLowerCase());")
RP("withMotion(()=>{G=compute(W,H,T);draw(cx,W,H,dpr)})","withMotion(()=>{G=compute(W,H,T);if(window.UW_DRAFT){const k=Math.max(1,dpr/2);draw(cx,W,H,k);if(k===dpr)return;cx.setTransform(1,0,0,1,0,0);cx.imageSmoothingEnabled=true;cx.drawImage(cx.canvas,0,0,Math.round(W*k),Math.round(H*k),0,0,cx.canvas.width,cx.canvas.height)}else draw(cx,W,H,dpr)})")
# tuner: the label bands are worked out once per tuner, not on every frame of a drag
RP('let bands=null;{const L=[];for(let i=0;i<=160;i++){const vv=mn+span*i/160,s2=fmtv(+vv.toFixed(4));if(!L.length||L[L.length-1][2]!==s2)L.push([vv,vv,s2]);else L[L.length-1][1]=vv}if(L.length<8&&L.some(q=>!/\\d/.test(q[2]))&&L.filter(q=>/\\d/.test(q[2])).length<2){for(let i=0;i<L.length-1;i++){const m=(L[i][1]+L[i+1][0])/2;L[i][1]=m;L[i+1][0]=m}L[0][0]=mn;L[L.length-1][1]=mx;bands=L}}','let bands=draw._b;if(bands===undefined){bands=null;{const L=[];for(let i=0;i<=160;i++){const vv=mn+span*i/160,s2=fmtv(+vv.toFixed(4));if(!L.length||L[L.length-1][2]!==s2)L.push([vv,vv,s2]);else L[L.length-1][1]=vv}if(L.length<8&&L.some(q=>!/\\d/.test(q[2]))&&L.filter(q=>/\\d/.test(q[2])).length<2){for(let i=0;i<L.length-1;i++){const m=(L[i][1]+L[i+1][0])/2;L[i][1]=m;L[i+1][0]=m}L[0][0]=mn;L[L.length-1][1]=mx;bands=L}}draw._b=bands}')
# round 5: no temporary pop-ups at all (Rin); gestures show a live chip below the toolbar instead
RP("phToast=m=>{let msg=m,u=null;","phToast=m=>{return true;let msg=m,u=null;")
RP("if(v===S.cell)return;S.cell=v;","if(v===S.cell)return;S.cell=v;try{uwGest('Pinch · '+((S.kind||'glyphs')==='glyphs'?'Letter size ':'Mark size ')+v+'px')}catch(_){}")
RP("panned=true;const u=st.clientHeight||1;","panned=true;try{uwGest('Two-finger drag · Move')}catch(_){}const u=st.clientHeight||1;")
RP("if(P.size<2&&(moved||panned)){const sz=S.cell!==c1;","if(P.size<2)try{uwGest(null)}catch(_){}if(P.size<2&&(moved||panned)){const sz=S.cell!==c1;")
# medium memory (Rin 12-12 2:36 AM): switching back restores that medium exactly, look and seed included; the look carries over only the first time a medium is opened
RP("TMEM[S.kind]=o;","try{o.__look=lookGet()}catch(_){}o.__seed=S.seed;if(S.kind==='burst'&&!o.bxPat)o.bxPat='rays';TMEM[S.kind]=o;")
RP("for(const q in o)S[q]=Array.isArray(o[q])?o[q].slice():o[q];return true}","for(const q in o){if(q.startsWith('__'))continue;S[q]=Array.isArray(o[q])?o[q].slice():o[q]}if(o.__look)try{lookSet(o.__look)}catch(_){}if(o.__seed!=null)S.seed=o.__seed;return true}")
RP("T=0;tmLoad(k);lookSet(LK)},null,'kind');","T=0;if(!tmLoad(k))lookSet(LK)},null,'kind');")
# smoothness pass 12-12: the tap paints first, the artwork renders right after; slow renders are spaced out (stale ones dropped)
RP("function req(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;render()})}","let _rd=0,_re=0;function req(){if(pending)return;pending=true;requestAnimationFrame(()=>{const wait=_rd>40?Math.max(0,_re+_rd*.5-performance.now()):0;setTimeout(()=>{pending=false;const t=performance.now();render();_re=performance.now();_rd=_re-t;window.__rd=_rd},wait)})}")
# tuner ticks on round numbers (viewport pass 12-12): no more 8.375 / 15.75 labels
RP("intS=stp>=1&&span/stp<=40,minorN=intS?Math.round(span/stp):40,dv=span/minorN,mjE=intS?Math.max(1,Math.round(minorN/8)):5;","intS=stp>=1&&span/stp<=40,_nice=r=>{const p=Math.pow(10,Math.floor(Math.log10(r)));for(const m of [1,2,5,10])if(m*p>=r*0.999)return m*p;return 10*p},dv=intS?stp:_nice(span/40),_v0=Math.ceil(mn/dv-1e-9)*dv,minorN=Math.floor((mx-_v0)/dv+1e-9);let _mj=Math.max(dv,_nice(span/10));if(Math.abs(_mj/dv-Math.round(_mj/dv))>1e-6)_mj=dv*Math.max(1,Math.round(_mj/dv));")
RP("for(let k=0;k<=minorN;k++){const val=mn+k*dv,px=cx+(val-v)/span*P;if(px<-20||px>w+20)continue;const maj=!bands&&k%mjE===0,","for(let k=0;k<=minorN;k++){const val=_v0+k*dv,px=cx+(val-v)/span*P;if(px<-20||px>w+20)continue;const maj=!bands&&Math.abs(val/_mj-Math.round(val/_mj))<1e-6,")
RP("PAL['c_'+d.id]={n:String(d.name||'My palette').slice(0,30),bg:d.pal.bg,s:d.pal.s.slice(),a:d.pal.a,custom:true}","PAL['c_'+d.id]={n:String(d.name||'My palette').slice(0,30),bg:d.pal.bg,s:d.pal.s.slice(),a:d.pal.a,custom:true,mcfg:d.pal.mcfg||undefined}")
RP("const PAL={",open('rver.js').read()+open('cm_engine.js').read()+"\nconst PAL={")
RP("const presetMeta=k=>{const p=PRESETS[k];return `","const presetMeta=k=>{const p=PRESETS[k];if(!p.scripts)return(KD[p.kind]||{n:''}).n+' starting point';return `")

# ruler v2 + one state while scrubbing (Rin 12-12 2:36 AM)
RP("function makeTuner(inp,fmtv){","function makeTuner0(inp,fmtv){")
RP("function record(){const cur=snap();","function record(){save();const cur=snap();")
RP("hi=n;restoring=true;try{applyFav({settings:hist[hi]})}finally{restoring=false}","hi=n;restoring=true;try{applyFav({settings:hist[hi]})}finally{restoring=false}save();")
RP("hi=i;restoring=true;try{applyFav({settings:hist[hi]})}finally{restoring=false}","hi=i;restoring=true;try{applyFav({settings:hist[hi]})}finally{restoring=false}save();")
RP("applySkin();sync();size();setDrift(false);","applySkin();restoring=true;try{sync()}finally{restoring=false}setTimeout(()=>{try{record()}catch(_){}},0);size();setDrift(false);")
RP("function thumb(){const c=document.createElement('canvas');c.width=320;c.height=200;const x=c.getContext('2d');const sw=cv.width,sh=cv.height,r=Math.max(320/sw,200/sh);","function thumb(){const c=document.createElement('canvas');c.width=320;c.height=200;const x=c.getContext('2d');const sw=cv.width,sh=cv.height,r=Math.min(320/sw,200/sh);try{x.fillStyle=PALE().bg||'#000'}catch(_){x.fillStyle='#000'}x.fillRect(0,0,320,200);")
RP("function recordSoon(ms){clearTimeout(recT);","function recordSoon(ms){if(window.__noRec)return;clearTimeout(recT);if(window.UW_SCRUB&&ms){recT=0;return}")

# Rin 12-12 (decisions #11): keep only Marks choices that change the art. Diagram's Arrows/Loops do; City's Blocks/Towers/Low rise don't (identical render), Aurora/Chart have one choice.
RP("body[data-kind=diagram] .grp.konly,body[data-kind=diagram] .grp.glowg","body[data-kind=diagram] .grp.glowg")
exec(open('km_rp.py').read())
RP('<div class="plbl">Same mood, different light</div>','<div class="plbl">Variations of ${esc(bp.n)}</div>')
RP('for="contrast">Sharpness <b','for="contrast">Shading <b')  # Glyphs only: how gently the letters go from light to dark (Rin 12-26: "Doesn't make much sense as a first or second time visitor user.")
RP("contrast:'Sharpness'","contrast:'Shading'")
# palettes stand in two rows (clear.css): sliding along them only looks, a tap chooses. It used to choose whatever stopped in the middle on a phone
RP("if(!document.body.classList.contains('ph2'))return;const mid=r.scrollLeft","if(!document.body.classList.contains('ph2')||document.body.classList.contains('cl'))return;const mid=r.scrollLeft")
RP('<span>Edited. Save keeps it in Mine.</span>','<span>Edited</span>')
if not os.environ.get('NOPERF'): exec(open('perf_rp.py').read())
exec(open('blur_rp.py').read())  # Glow/diffusion correction, renderer 2026-12-13.diffuse
exec(open('live_rp.py').read())  # live drag previews, adaptive resolution, one history entry per gesture
exec(open('city_rp.py').read())  # City C5 + Greenery E + Negative space F (renderer 2026-12-14.city)
exec(open('relscale_rp.py').read())  # artwork-relative scale, City first (renderer 2026-12-14.relscale)
exec(open('citycol_rp.py').read())  # City 6-digit colour codes H1 (renderer 2026-12-14.citycol)
exec(open('cityview_rp.py').read())  # City View angle + Drawing modes (renderer 2026-12-14.cityview)
exec(open('rank_rp.py').read())  # City B heights by rank + Emphasis (renderer 2026-12-14.cityrank)
exec(open('world_rp.py').read())  # City H3 World: City / Miniature (cyWorld, uwworld.js)
exec(open('contours_rp.py').read())  # Contours C1/C3/C4 (renderer 2026-12-14.contours)
exec(open('ctgeo_rp.py').read())  # Contours geography step 1: Landform + Sea level (uwgeo.js)
exec(open('ctwater_rp.py').read())  # Contours step 2: rivers, lakes, river valleys
exec(open('dgfix_rp.py').read())  # Diagram rendering corrections (renderer 2026-12-14.dgfix)
exec(open('pal_rp.py').read())  # any palette size (Colour thread spec, 12-13)
exec(open('ctsrc_rp.py').read())  # Contours spatial sources, Background land, Edge detail, Sea height (renderer 2026-12-14.ctsrc)
exec(open('ctlab_rp.py').read())  # Contours: labels stay put while sources or Sea height change (cells)
exec(open('ctlines_rp.py').read())  # Contours: fixed-height lines with Sea height
exec(open('ctfurn_rp.py').read())  # Contours: Summits + Map furniture hand-off (Rin 12-14 picks D, F; round 2 step 4)
exec(open('gl_rp.py').read())  # Glyphs 12-11 spec: Rotation, Direction, Character choice, Case, Size variety, Grid style, Edge softness
exec(open('cyforms_rp.py').read())  # City Forms + Massing (Rin 12-13 decision C, mechanisms approved 12-14)
exec(open('flanchor_rp.py').read())  # Flow anchored paths (Rin 12-17), Seeding: Anchored
exec(open('dgsize_rp.py').read())  # Diagram R1-R4: hatch angle apart from Bend, independent part sizes (Rin 12-14)
exec(open('flowfix_rp.py').read())  # Flow audit F1 thumbnails keep Highlights, F2 invalid Mark size clamp
exec(open('dgfirst_rp.py').read())  # Diagram first open uses Switchboard's arrangement (originality policy)
exec(open('lanes2_rp.py').read())  # Diagram R6 rebuilt Lanes, renderer 2026-12-14.lanes2 (newest RVER)
exec(open('uxfix_rp.py').read())  # MVP audit BD2/BD3: approved renames, readable History labels
exec(open('store_rp.py').read())  # stabilization 12-16: UWStore (IndexedDB schema 1), honest saves, backup and restore
exec(open('boot_rp.py').read())  # stabilization 12-16 phase 3: measured startup and memory fixes
exec(open('integ_rp.py').read())  # v123 integration: History panel, randomize wording and scope
exec(open('ws_rp.py').read())  # v125: workspace redesign
exec(open('medium_rp.py').read())  # v124: hidden dependencies, on-art editing for Aurora, Chart, Flow, City, Glyphs
exec(open('palette_rp.py').read())  # creative review 12-25: Aurora and Diagram on every palette
exec(open('gl25_rp.py').read())  # Glyphs recomposition 12-25 (proposal): overlapping giant letters, their size
exec(open('score25_rp.py').read())  # Score recomposition 12-25: renderer 2026-12-25.score
exec(open('dgframe_rp.py').read())  # creative review 12-25: Diagram keeps its proportions at every canvas size
exec(open('name_rp.py').read())  # v129: the app is called Un³
M='/* credits (licensing rule 12-12) */'
assert src.count(M)==1
eng=open('sv2_engine.js').read()
# Un3 Studio (send-to-studio.md): dial map + pricing gate injected at build time
import json as _j
ST_SRC=open('st_studio.js').read().replace('__ST_DIALS__',open('st_dials.json').read())
_g='studio_gate.js'  # copy of pricing_sync.py output (project folder glyph-loom/pricing/out/); refresh it there, then copy here
ST_SRC=ST_SRC.replace('/*__ST_GATE__*/',open(_g).read() if os.path.exists(_g) else "const STUDIO_PRICE_USD=null,STUDIO_TRIAL_PIECES=0,STUDIO_GATE={};")
# on-device lab pages (#rtest renderer check, #ltest live-drag timing): development tools, inert unless the address ends in their hash.
# UW_LAB=0 builds without them (about 120 KB smaller). Kept in by default until real-device verification is finished.
LAB_SRC=(open('rt_ref.js').read()+'\n'+open('rtest.js').read()+'\n'+open('ltest.js').read()) if os.environ.get('UW_LAB','1')!='0' else '/* lab tools left out (UW_LAB=0) */'
# fl_src.js comes before everything that draws Flow (kr_draw, kr_ui): the panel asks for the field's centre while it is being built (v129)
<<<<<<< HEAD
ui=open('ruler.js').read()+'\n'+open('sv2_ui.js').read()+'\n'+open('sv2_presets.js').read()+'\n'+open('fm_engine.js').read()+'\n'+open('fm_ui.js').read().replace('/* ===== Formula rows:',open('fm_pic.js').read()+'\n/* ===== Formula rows:',1)+'\n'+open('bu_engine.js').read()+'\n'+open('bu_ui.js').read()+'\n'+open('fl_src.js').read()+'\n'+open('tone.js').read()+'\n'+open('kr_draw.js').read()+'\n'+open('aurora/pigment.js').read()+'\n'+open('aurora/objects.js').read()+'\n'+open('aurora/sky.js').read()+'\n'+open('uwcm.js').read()+'\n'+open('cy_place.js').read()+'\n'+open('obj_edit.js').read()+'\n'+open('kr_ui.js').read()+'\n'+open('ct_furn.js').read()+'\n'+open('cy_forms.js').read()+'\n'+open('fl_anchor.js').read()+'\n'+open('fx_ui.js').read()+'\n'+open('gl_space.js').read()+'\n'+open('gl_ui.js').read()+'\n'+open('gl_font.js').read()+'\n'+open('gs_starts.js').read()+'\n'+open('family_gs.js').read()+'\n'+open('tab_dice.js').read()+'\n'+open('ph_ui.js').read()+'\n'+__import__('donut_rp').donut(open('donut/donuthomo.js').read())+'\n'+open('cm_donut.js').read()+'\n'+open('cm_tab.js').read()+'\n'+open('hist_fix.js').read()+'\nCT.init();\n'+open('cm_see.js').read()+'\n'+open('fm_col.js').read()+'\n'+open('cm_ui.js').read()+'\n'+open('cm_post.js').read()+'\n'+open('fl_post.js').read()+'\n'+open('mv.js').read()+'\n'+ST_SRC+'\n'+LAB_SRC+'\n'+open('fm_presets.js').read()+'\n'+open('bu_presets.js').read()+'\n'+open('kr_presets.js').read()+'\n'+open('starts_1225.js').read()+'\n'+open('family_bfc.js').read()+'\n'+open('uw_icon.js').read()+'\n'+open('sv2_audit.js').read() if __import__('os').path.exists('sv2_ui.js') else ''
=======
ui=open('ruler.js').read()+'\n'+open('sv2_ui.js').read()+'\n'+open('sv2_presets.js').read()+'\n'+open('fm_engine.js').read()+'\n'+open('fm_ui.js').read().replace('/* ===== Formula rows:',open('fm_pic.js').read()+'\n/* ===== Formula rows:',1)+'\n'+open('bu_engine.js').read()+'\n'+open('bu_ui.js').read()+'\n'+open('fl_src.js').read()+'\n'+open('tone.js').read()+'\n'+open('kr_draw.js').read()+'\n'+open('aurora/pigment.js').read()+'\n'+open('aurora/objects.js').read()+'\n'+open('aurora/sky.js').read()+'\n'+open('uwcm.js').read()+'\n'+open('cy_place.js').read()+'\n'+open('obj_edit.js').read()+'\n'+open('kr_ui.js').read()+'\n'+open('ct_furn.js').read()+'\n'+open('cy_forms.js').read()+'\n'+open('fl_anchor.js').read()+'\n'+open('fx_ui.js').read()+'\n'+open('gl_space.js').read()+'\n'+open('gl_ui.js').read()+'\n'+open('gl_font.js').read()+'\n'+open('gs_starts.js').read()+'\n'+open('sc_starts.js').read()+'\n'+open('family_gs.js').read()+'\n'+open('family_sc.js').read()+'\n'+open('tab_dice.js').read()+'\n'+open('ph_ui.js').read()+'\n'+__import__('donut_rp').donut(open('donut/donuthomo.js').read())+'\n'+open('cm_donut.js').read()+'\n'+open('cm_tab.js').read()+'\n'+open('hist_fix.js').read()+'\nCT.init();\n'+open('cm_see.js').read()+'\n'+open('cm_ui.js').read()+'\n'+open('cm_post.js').read()+'\n'+open('fl_post.js').read()+'\n'+open('mv.js').read()+'\n'+ST_SRC+'\n'+LAB_SRC+'\n'+open('fm_presets.js').read()+'\n'+open('bu_presets.js').read()+'\n'+open('kr_presets.js').read()+'\n'+open('starts_1225.js').read()+'\n'+open('family_bfc.js').read()+'\n'+open('uw_icon.js').read()+'\n'+open('sv2_audit.js').read() if __import__('os').path.exists('sv2_ui.js') else ''
>>>>>>> 1974111081e6b50616d90de6471fcebf41107074
css=open('sv2.css').read()+'\n'+open('fm.css').read()+'\n'+open('fm_pic.css').read()+'\n'+open('bu.css').read()+'\n'+open('kr.css').read()+'\n'+open('fm_font.css').read()+'\n'+open('jg_font.css').read() if __import__('os').path.exists('sv2.css') else ''
RP("function record(){","function record(){uwBeat.wake();")  # a change to the artwork wakes the interface checks (beat.js)
for _m,_p in MODULES.items():
    assert src.count(_m)==1,_m
    src=src.replace(_m,'\n'.join(open(f).read().rstrip('\n') for f in _p.split()))
out=src.replace(M,eng+'\n'+ui+'\n'+M)
out=DGSIZE(out)
if css: out=out.replace('</style>','\n'+css+'\n</style>',1)
import os
MD='mobile/'
if os.path.exists(MD+'mobile.css'):
    i=out.rfind('</style>');out=out[:i]+'\n/* mobile pass (other thread) */\n'+open(MD+'mobile.css').read()+'\n'+out[i:]
if os.path.exists(MD+'viewport.css'):
    i=out.rfind('</style>');out=out[:i]+'\n/* viewport pass (iPad landscape + Mac) */\n'+open(MD+'viewport.css').read()+'\n'+out[i:]
if os.path.exists(MD+'viewport.js'):
    i=out.rindex('</body>');out=out[:i]+'<script>\n'+open(MD+'viewport.js').read()+'\n</script>\n'+out[i:]
if os.path.exists(MD+'mobile.js'):
    i=out.rindex('</body>');out=out[:i]+'<script>\n'+open(MD+'mobile.js').read()+'\n</script>\n'+out[i:]
if os.path.exists(MD+'shell.css'):
    i=out.rfind('</style>');out=out[:i]+'\n/* Default UI shell */\n'+open(MD+'shell.css').read()+'\n'+out[i:]
if os.path.exists(MD+'copy.css'):
    i=out.rfind('</style>');out=out[:i]+'\n/* copy cleanup */\n'+open(MD+'copy.css').read()+'\n'+out[i:]
if os.path.exists(MD+'copy.js'):
    i=out.rindex('</body>');out=out[:i]+'<script>\n'+open(MD+'copy.js').read()+'\n</script>\n'+out[i:]
if os.path.exists(MD+'desk.css'):
    i=out.rfind('</style>');out=out[:i]+'\n/* Default UI wide */\n'+open(MD+'desk.css').read()+'\n'+out[i:]
_logo=''.join('<path d="%s"/>'%d for d in __import__('json').load(open('opening/logo.json'))['p'])  # Rin's Un³, for the Menu button
if os.path.exists(MD+'desk.js'):
    i=out.rindex('</body>');out=out[:i]+'<script>\n'+open(MD+'desk.js').read().replace('/*UN3LOGO*/',_logo)+'\n</script>\n'+out[i:]
if os.path.exists(MD+'shell.js'):
    i=out.rindex('</body>');out=out[:i]+'<script>\n'+open(MD+'shell.js').read().replace('/*UN3LOGO*/',_logo)+'\n</script>\n'+out[i:]
# 12-14 motion system (Rin approved 12-14, thread [Foundation] Make interactions feel smooth): CSS after desk.css, JS last
if os.path.exists(MD+'motion.css'):
    i=out.rfind('</style>');out=out[:i]+'\n/* motion system */\n'+open(MD+'motion.css').read()+'\n'+out[i:]
if os.path.exists(MD+'motion.js'):
    i=out.rindex('</body>');out=out[:i]+'<script>\n'+open(MD+'motion.js').read()+'\n</script>\n'+out[i:]
# v125 workspace redesign (Rin 12-21): medium-specific sections, property lines, section rail, picker. Styles after every other layer, script last
i=out.rfind('</style>');out=out[:i]+'\n/* workspace (v125) */\n'+open(MD+'ws.css').read()+'\n'+open(MD+'ui_font.css').read()+'\n'+open(MD+'hy.css').read()+'\n'+open(MD+'clear.css').read()+'\n'+out[i:]
i=out.rindex('</body>');out=out[:i]+'<script>\n'+open(MD+'hy_lay.js').read()+'\n'+open(MD+'ws_sections.js').read()+'\n'+open(MD+'prop.js').read()+'\n'+open(MD+'ws_props.js').read()+'\n'+open(MD+'ws.js').read()+'\n'+open(MD+'ws_view.js').read()+'\n'+open(MD+'hy.js').read()+'\n'+open(MD+'focus.js').read()+'\n'+open(MD+'surf.js').read()+'\n'+open(MD+'clear.js').read()+'\n</script>\n'+out[i:]
# v83 expanded Diagram/Chart word lists (Rin approved 12-13, vocab thread)
_i=out.index('const LEX=');_c=out.find('</script>',_i);_k=out.rfind('}',0,_c);out=out[:_k]+'\n'+open('lex_vocab.js').read()+'\n'+out[_k:]
# stabilization 12-16: storage layer first in <head> (the app's startup reads through it); every small-settings write and read
# goes through UWStore so a failure is reported and a damaged value cannot stop startup; the storage UI loads last
UW_BUILD=open('VERSION').read().strip()
# web app shell: the page must link its manifest and start its service worker, or "Add to Home Screen" gets no icon and nothing works offline
# (this used to be added by tools/build.py to a copy that was never the deployed file). In the native app the page is a file: URL and both are ignored.
_h='<link rel="artifact-thumbnail" href="thumb.jpg">';assert out.count(_h)==1
out=out.replace(_h,'<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Un³"><meta name="theme-color" content="#000000">')
i=out.rindex('</body>');out=out[:i]+'<script>if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))</script>\n'+out[i:]
_n=out.count('localStorage.setItem(');out=out.replace('localStorage.setItem(','UWStore.lsSet(').replace('localStorage.getItem(','UWStore.lsGet(')
assert _n>=20 and 'localStorage.setItem(' not in out
i=out.rindex('</body>');out=out[:i]+'<script>\n'+open('store_ui.js').read()+'\n</script>\n'+out[i:]
# 12-21 Un³ = ▏ opening (Rin approved 12-21, thread "Core creative UX/UI"): replaces the "& undefined" splash.
# bridge into the app's main scope (same place the test hook goes), then data + flubber (MIT) + the opening module at the end of <body>
_i=out.rindex('}\n</script>');out=out[:_i]+open('opening/bridge.js').read()+'\n'+open('ws_core.js').read()+'\n'+open('vary.js').read()+'\n'+out[_i:]
_sp="(()=>{const sp=$('splash');let seen=false;";assert out.count(_sp)==1
out=out.replace(_sp,"(()=>{return;/* retired 12-21: the Un³ = ▏ opening (opening/opening.js) replaces this splash */const sp=$('splash');let seen=false;")
_oj=open('opening/opening.js').read().replace('/*GLYPHS*/',open('opening/glyphs.json').read().strip()).replace('/*RINLOGO*/',open('opening/logo.json').read().strip())
assert '/*GLYPHS*/' not in _oj and '/*RINLOGO*/' not in _oj
i=out.rfind('</style>');out=out[:i]+'\n/* Un³ = opening */\n'+open('opening/opening.css').read()+'\n'+out[i:]
i=out.rindex('</body>');out=out[:i]+'<script>\n'+open('opening/flubber.min.js').read()+'\n;</script>\n<script>\n'+_oj+'\n;</script>\n'+out[i:]
assert out.count('<head>')==1
out=out.replace('<head>','<head>\n<script>window.UW_BUILD='+repr(UW_BUILD)+';\n'+open('store.js').read()+'\n'+open('beat.js').read()+'\n'+open('report.js').read()+'\n</script>',1)
# first thing in the page: the opening's dark ground, from the first paint until the opening itself is there
out=out.replace('<head>','<head>\n'+open('opening/wait.html').read().strip(),1)
# Public product name. Preserve the three-word opening and storage identifiers.
for old, new, count in [
    ["content=\"Unwritten. is a","content=\"Un³ is a",1],
    ["aria-label=\"Unwritten.\"","aria-label=\"Un³\"",1],
    [">Unwritten.</span>",">Un³</span>",2],
    ["Unwritten. · seed","Un³ · seed",1],
    ["`unwritten-${S.seed}","`un3-${S.seed}",1],
]:
    assert out.count(old) == count, old
    out = out.replace(old, new)
# v141: the retired splash's markup is gone too. It was painted while the page was still arriving, then the workspace showed, and only then the opening.
_sa=out.index('<div class="splash" id="splash"');_sb=out.index('<div class="studio">',_sa);assert _sb-_sa<4000;out=out[:_sa]+out[_sb:]
# v141: a new visitor's first piece is START, not Babel in Ember. Anything saved still loads over the old base, so it draws exactly as before.
START='rain'
# It starts in the 'clean' letters, not the preset's brush: pictures drawn off screen (Studio, opening tiles, restore) use the letter
# measurements of the font the app started with, so another first font would redraw people's saved Glyphs pieces slightly differently.
_d="Object.assign(S,PRESETS.babel);\n";assert out.count(_d)==1
out=out.replace(_d,"const UW_START='"+START+"';{let had=null;try{had=UWStore.lsGet('glyphloom')}catch(e){}Object.assign(S,PRESETS[had?'babel':UW_START],had?{preset:'babel'}:{preset:UW_START,font:'clean'})}\n")
# someone who opened the app before v141 and never made anything has the old first piece stored: give them the new one, keeping the seed
assert out.count("function uwHydrate(st){")==1
out=out.replace("function uwHydrate(st){","""/* the old first piece, never changed: one step of history, nothing collected, every setting still Babel's own (a newer renderer version is not a change someone made) */
function uwUntouched(){if(hist.length>1||favs.length||S.kind!=='glyphs'||S.preset!=='babel'||S.secret)return false;const d=presetApply('babel',JSON.parse(JSON.stringify(S)));return KEEP.every(k=>k==='palCur'||k==='rver'||JSON.stringify(d[k]??DV[k])===JSON.stringify(S[k]??DV[k]))}
function uwNewStart(){if(!uwUntouched())return;presetApply(UW_START);S.preset=UW_START;S.font='clean';const nr=window.__noRec;window.__noRec=1;try{pwSync();sync()}finally{window.__noRec=nr}/* it takes the first step's place instead of adding one */hist=hist.length?[snap()]:hist;if(hist.length){HM[0].pr=S.preset;delete HM[0].th;hmSave(0)}save();req()}
function uwHydrate(st){""",1)
_e=" try{window.dispatchEvent(new CustomEvent('uw:data'))}catch(_){}}\nUWStore.ready.then(uwHydrate)";assert out.count(_e)==1
out=out.replace(_e," try{uwNewStart()}catch(e){console.error('uwNewStart',e)}\n"+_e)
# v142: a starting point brings its whole look. One colour, glow and accents used to stay from the last piece, so after Newsprint every medium came out in one colour.
_p="Object.assign(t,p);for(const q in p)if(Array.isArray(p[q]))t[q]=p[q].slice();";assert out.count(_p)==1
# Orbit and Mycelium bring their own word topic. It leaves with them; a topic the person picked stays
out=out.replace(_p,"t.mono=false;delete t.bloom;t.sparks=.5;{const w=t.lexWas;if(w&&t.lex===w[0]){if(w[1]==null)delete t.lex;else t.lex=w[1]}if(p.lex)t.lexWas=[p.lex,t.lex==null?null:t.lex];else delete t.lexWas}"+_p)
# Each medium's own Glow, for a starting point that doesn't bring one (glowOf, tone.js). Asked last, when its palette is known
_q="t.palCur=b0}}return t}";assert out.count(_q)==1
out=out.replace(_q,"t.palCur=b0}}if(t.bloom==null)t.bloom=glowOf(p.kind||'glyphs',t.palette);return t}")
# v142: the big letter (Shape > Letter: Sigil, Blackletter hymn) is measured from its left edge and has to be drawn from it too. New renderer version, so saved pieces keep their old place.
# glmask and glow sit before 2026-12-25.palette (palette_rp.py). hold (Formula on a palette close to its ground, fm_engine.js holdP) comes after it.
_n="const RVER='2026-12-25.palette';";assert out.count(_n)==1
out=out.replace(_n,"const RVER='2026-12-25.hold';")
_r="'2026-12-21.sems','2026-12-25.palette'];";assert out.count(_r)==1
out=out.replace(_r,"'2026-12-21.sems','2026-12-25.glmask','2026-12-25.glow','2026-12-25.palette','2026-12-25.hold'];")
out=DGFRAME(out)  # renderer version 2026-12-25.dgframe: Diagram measured against its canvas
# 2026-12-25.score (score25_rp.py). Beamed groups, time signatures and Jeongganbo names in Score
_s="const RVER='2026-12-25.dgframe';";assert out.count(_s)==1;out=out.replace(_s,"const RVER='2026-12-25.score';")
_s="'2026-12-25.dgframe'];";assert out.count(_s)==1;out=out.replace(_s,"'2026-12-25.dgframe','2026-12-25.score'];")
_g="STACK}`;m.textAlign='center';m.fillStyle='#fff';";assert out.count(_g)==1
out=out.replace(_g,_g.replace("'center'","rverAtLeast('2026-12-25.glmask')?'left':'center'"))
# Glow lights the marks and leaves the ground as chosen: on grounds where light is added, only what is brighter than the ground is spread. Older pieces keep the old mix. Diagram lays its own halo under crisp marks (tH, palette_rp.py)
_g="  ctx.drawImage(b,0,0,W*k,H*k);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;"
assert out.count(_g)==1
out=out.replace(_g,"  if(tL||!p.light&&!tH&&rverAtLeast('2026-12-25.glow')){bx.setTransform(1,0,0,1,0,0);bx.filter='none';bx.globalAlpha=1;bx.fillStyle=S.kind==='chart'?SECA.chP||p.bg/* Chart's panel, a lighter shade of the ground, is ground too */:p.bg;for(const o of ['lighten','difference']){bx.globalCompositeOperation=o;bx.fillRect(0,0,b.width,b.height)}}\n"+_g)
# Burst, Formula and Chart round (12-25): the newest renderer version. Burst Forms are placed once at any pixel density (bu_engine.js); Chart text can be read on narrow frames and mid-tone grounds.
_r="'2026-12-25.score'];";assert out.count(_r)==1;out=out.replace(_r,"'2026-12-25.score','2026-12-25.starts'];")
_r="const RVER='2026-12-25.score';";assert out.count(_r)==1;out=out.replace(_r,"const RVER='2026-12-25.starts';")
exec(open('chart_rp.py').read())  # Chart text on narrow frames and mid-tone grounds
exec(open('steady_rp.py').read())  # small pictures stay put (Rin 12-26, phone)
# Burst measures places in frame widths, so a starting point laid out for a wide frame sat in the top half of a phone. A few of them say where things go on a tall frame (UW_FIT, family_bfc.js). The numbers land in the ordinary settings.
_p="if(Array.isArray(p[q]))t[q]=p[q].slice();{const b0=";assert out.count(_p)==1
out=out.replace(_p,"if(Array.isArray(p[q]))t[q]=p[q].slice();if(window.UW_FIT&&UW_FIT[k])Object.assign(t,UW_FIT[k](p));{const b0=")
# One name for the Collection on every size (up to v138 the wide layout still said Masterpieces). '#masterpieces' in the address stays, so old links open.
out = out.replace('No masterpieces yet. Make something you love in the studio and press Save.', 'Nothing collected yet. Make something you love, then press Collect.').replace('Masterpieces', 'Collection')
open(sys.argv[1] if len(sys.argv)>1 else 'work.html','w').write(out)
s=out.replace('<head>','<head><script>window.onerror=(m,s,l,c,e)=>document.documentElement.setAttribute("data-err",m+"@"+l+":"+c);if(!/[?&]keep/.test(location.search)){localStorage.clear();localStorage.setItem("glyphloom",JSON.stringify({skin:"concrete"}))}sessionStorage.setItem("uw-splash","1");if(!/[?&]opening/.test(location.search))sessionStorage.setItem("uw-opening","1");</script>',1)
i=s.rindex('}\n</script>')
s=s[:i]+"setTimeout(()=>document.body.setAttribute(\"data-test\",\"1\"),2500);window.__T={get S(){return S},set S(v){S=v},get G(){return G},set G(v){G=v},compute:(...a)=>compute(...a),RVER,draw:(...a)=>draw(...a),sync,req,presetApply,SV,FM,PAL,kindCols,hash,PALE,record,pickMood,tone:{auPigCols,auPigPick,dgTones,tnHold,cRatio,hex},get hist(){return hist},get hi(){return hi},PRESETS,DV};\n"+s[i:]
open(os.environ.get('UW_TEST_OUT','sv_test.html'),'w').write(s)
