# Donuthomo inside Colour (trial, Rin 12-26: "Could we try bringing in donuthomo and trying its logic and design, one layer/level of the understanding one by one?")
# donut/donuthomo.js is the built Café Edition 0.2.0, copied unchanged: the shared colour engine and the approved donut. No second engine.
# Un³ needs one thing the café does not: a palette with a fixed number of colours, whose colours are changed, never added or removed. That is the option `retint`, added here.
def donut(src):
    def r(a, b, n=1):
        nonlocal src
        assert src.count(a) == n, ('donut', a[:70], src.count(a)); src = src.replace(a, b)
    r("const LIM=5,RED=29;", "const LIM=(opts&&opts.max)||5,RED=29;")
    r("retint", "retint", 0)
    r("actions:null,onChange:null}", "actions:null,onChange:null,retint:false}")
    # pressing the icing sends the chosen sprinkle there; it can be dragged on from that spot
    r("const t=iceAt(x,y);if(t){drag={k:'ice',id:ev.pointerId};", "const q=O.retint&&hitPlane(x,y,Y0),qr=q?Math.hypot(q[0],q[1]):99,t=iceAt(x,y)||(qr>G.Ri*.8&&qr<G.Ro*1.09&&O.retint);if(t&&O.retint){if(sel<0)return;const e=PAL[sel];drag={k:'spr',i:sel,id:ev.pointerId,x0:x-99,y0:y,dx:0,dy:0,was:{H:e.H,C:e.C},moved:false,slop:0};ghost=null;hv=-1;cvO.style.cursor='grabbing';move(ev);return}if(t){drag={k:'ice',id:ev.pointerId};")
    r("drag={k:'none',id:ev.pointerId};if(selId!==-1){", "drag={k:'none',id:ev.pointerId};if(selId!==-1&&!O.retint){")
    r("ghost=null;hv=-1;cvO.style.cursor='grabbing';changed();return}\n", "ghost=null;hv=-1;cvO.style.cursor='grabbing';changed();if(O.retint)emit('select');return}\n")
    r("const i=hitSpr(x,y),t=i<0&&PAL.length<LIM?iceAt(x,y):null,g=ghost;", "const i=hitSpr(x,y),t=i<0&&!O.retint&&PAL.length<LIM?iceAt(x,y):null,g=ghost;if(O.retint)cvO.style.cursor=i>=0?'grab':iceAt(x,y)?'pointer':'default';")
    # a finger: only a sprinkle holds it. Anywhere else it scrolls the page, and a tap on the icing sends the chosen colour there
    r("if(t&&O.retint){if(sel<0)return;", "if(t&&O.retint){if(sel<0)return;if(ST.coarse){drag={k:'tap',id:ev.pointerId,x0:x,y0:y};return}")
    r("if(d.k==='spr'){const e=PAL[d.i],wasArmed", "if(d.k==='tap'){const [x,y]=at(ev),p=!cancel&&Math.hypot(x-d.x0,y-d.y0)<8&&hitPlane(d.x0,d.y0,Y0),e=PAL[sel];if(p&&e){const n=fromPlane(e.L,clamp(Math.hypot(p[0],p[1]),G.Ri,G.Ro),Math.atan2(-p[1],p[0])/D2R);e.H=n.H;e.C=n.C;changed();emit('move')}return}\n if(d.k==='spr'){const e=PAL[d.i],wasArmed")
    r("cvO.addEventListener('pointerdown',down);", "if(O.retint){cvO.addEventListener('touchstart',ev=>{if(drag&&drag.k==='spr'&&ev.cancelable)ev.preventDefault()},{passive:false})}cvO.addEventListener('pointerdown',down);")
    # it never leaves the donut: past the edge it stays on the edge
    r("armed=!p||far;", "armed=!O.retint&&(!p||far);")
    r("if(cancel&&e){e.H=d.was.H;e.C=d.was.C;changed();return}", "if(cancel&&e){e.H=d.was.H;e.C=d.was.C;changed();if(O.retint)emit('move');return}")
    # the palette was changed elsewhere (a slider, Undo): the same sprinkles take the new colours, each keeping its own way of lying
    r("const api={version:VERSION,", "function tint(list,at){const n=list.length,held=drag&&drag.k==='spr'?drag.i:-1,out=list.map((c,i)=>{const o=PAL[i];if(o&&(i===held||HEX(o)===String(c).toUpperCase()))return o;const e=parse(c);if(o)e.id=o.id;if(dispC(e.L,e.C,e.H)<.012){/* a grey has no hue: greys stand side by side along the hole instead of on one spot */e.C=0;e.H=o&&share(o)<.02?o.H:wrap(RED+i*360/n)}return e});PAL=out;anim=null;selId=PAL[at]?PAL[at].id:-1;changed()}\nconst api={version:VERSION,tint,at:()=>sel,")
    r("stage.style.cssText='left:'", "stage.style.cssText=(O.retint?'touch-action:pan-y;':'')+'left:'")
    assert '</script' not in src.lower()
    return src
