/*! DONUTHOMO, Café Edition 0.2.0. Part of Un³. Design and direction: Rin Chu.
 One plain script. It sets window.DONUTHOMO and does nothing else until mount() is called.
 No network, no storage, no fetch, no blob:, no import(). Icons: Lucide (ISC licence). */
(function(root){"use strict";
const VERSION='0.2.0';
function supported(){try{return !!document.createElement("canvas").getContext("webgl2")}catch(e){return false}}
function mount(host,opts){
/* DONUTHOMO core 1 of 5: colour engine. Lifted unchanged from the Full Edition (core.js). */
/* ===== Colour Planet board: maths + palette model (exploration only, not production) ===== */
const TAU=Math.PI*2, D2R=Math.PI/180;
const lin=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4), gam=c=>c<=.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-.055;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), wrap=h=>((h%360)+360)%360, hd=(a,b)=>((b-a)%360+540)%360-180;
function hex2rgbl(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');return [0,2,4].map(i=>lin(parseInt(h.slice(i,i+2),16)/255))}
function rgbl2lch([r,g,b]){const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
 const L=.2104542553*l+.793617785*m-.0040720468*s,A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s;
 return [L,Math.hypot(A,B),wrap(Math.atan2(B,A)/D2R)]}
const hex2lch=h=>rgbl2lch(hex2rgbl(h));
function lab2rgb(L,a,b){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
 return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]}
const lch2rgb=(L,C,H)=>lab2rgb(L,C*Math.cos(H*D2R),C*Math.sin(H*D2R));
const inG=rgb=>rgb.every(v=>v>=-.0005&&v<=1.0005);
const MC=new Map();
function maxC(L,H){if(L<=0||L>=1)return 0;const k=((L*2000)|0)*4000+((wrap(H)*10)|0);let v=MC.get(k);if(v!==undefined)return v;
 let lo=0,hi=.4;for(let i=0;i<18;i++){const m=(lo+hi)/2;inG(lch2rgb(L,m,H))?lo=m:hi=m}if(MC.size>400000)MC.clear();MC.set(k,lo);return lo}
const rgbHex=rgb=>'#'+rgb.map(v=>Math.round(clamp(gam(clamp(v,0,1)),0,1)*255).toString(16).padStart(2,'0')).join('');
/* displayable colour: lightness and hue kept, chroma reduced to the gamut edge (never faked) */
const dispC=(L,C,H)=>Math.min(C,maxC(L,H));
const lch2hex=(L,C,H)=>rgbHex(lch2rgb(clamp(L,0,1),dispC(clamp(L,0,1),C,H),wrap(H)));
const relY=hex=>{const [r,g,b]=hex2rgbl(hex);return .2126*r+.7152*g+.0722*b};
const wcag=(a,b)=>{const x=relY(a),y=relY(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const CREF=.33; // absolute chroma that maps to the outer radius in "True shape" (sRGB peak ≈ .32)
function cname(L,C,H){const c=dispC(L,C,H);let l=L<.28?'very dark ':L<.45?'dark ':L>.9?'pale ':L>.76?'light ':'';
 if(c<.025)return (L<.12?'black':L>.97?'white':l+'grey').trim();
 const hn=[[15,'rose'],[45,'red'],[75,'orange'],[110,'yellow'],[128,'lime'],[165,'green'],[190,'teal'],[225,'cyan'],[280,'blue'],[300,'violet'],[322,'purple'],[345,'magenta'],[361,'rose']];
 const n=hn.find(x=>H<x[0])[1];const s=c<.06?'greyish ':c<.11?'muted ':c>.2?'vivid ':'';return (l+s+n).trim()}

/* ---- palette model ----
 entry {id,L,C,H,lock}: C = intended absolute chroma; shown colour = gamut-clipped C (dispC). share = C / limit for that L,H.
 M.mode: free | elastic | guided ; M.rest[id] = {dH,dL,ds} offsets from the anchor (the relationship); M.harm = shape name */
let uid=1;
const share=e=>{const m=maxC(e.L,e.H);return m>0?Math.min(1,e.C/m):0};
const hexOf=e=>lch2hex(e.L,e.C,e.H);
const mk=(L,C,H,o={})=>Object.assign({id:uid++,L,C,H,lock:false,mat:[]},o);
const mkS=(L,s,H,o)=>mk(L,s*maxC(L,H),H,o);
const clone=o=>JSON.parse(JSON.stringify(o));
const HARM=[
 {k:'mono',t:'Monochromatic',w:'One hue',f:[0]},
 {k:'ana',t:'Analogous',w:'Neighbouring hues',f:[0,32,-32]},
 {k:'comp',t:'Complementary',w:'Opposite hues',f:[0,180]},
 {k:'split',t:'Split complementary',w:'Opposite, split in two',f:[0,150,210]},
 {k:'tri',t:'Triadic',w:'Three even hues',f:[0,120,240]},
 {k:'tet',t:'Tetradic',w:'Two opposite pairs',f:[0,60,180,240]},
 {k:'sq',t:'Square',w:'Four even hues',f:[0,90,180,270]},
 {k:'even',t:'Even',w:'One hue per colour',f:null},
 {k:'custom',t:'Custom',w:'Your own shape',f:null}];
function fams(k,n){const h=HARM.find(x=>x.k===k);if(k==='even')return Array.from({length:n},(_,i)=>i*360/n);return h&&h.f?h.f:[0]}
/* DONUTHOMO core 2 of 5: the donut as shaders. Lifted unchanged from the Full Edition (gl2.js after the glazed round). */
const M4={
 mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
 persp(f,asp,n,fa){const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/asp;o[5]=t;o[10]=(fa+n)/(n-fa);o[11]=-1;o[14]=2*fa*n/(n-fa);return o},
 ortho(l,r,b,t,n,f){const o=new Float32Array(16);o[0]=2/(r-l);o[5]=2/(t-b);o[10]=-2/(f-n);o[12]=-(r+l)/(r-l);o[13]=-(t+b)/(t-b);o[14]=-(f+n)/(f-n);o[15]=1;return o},
 look(e,c,u){const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nr=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)},dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const z=nr(sub(e,c)),x=nr(cr(u,z)),y=cr(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dt(x,e),-dt(y,e),-dt(z,e),1])},
 inv(m){const o=new Float32Array(16),[a00,a01,a02,a03,a10,a11,a12,a13,a20,a21,a22,a23,a30,a31,a32,a33]=m;
  const b00=a00*a11-a01*a10,b01=a00*a12-a02*a10,b02=a00*a13-a03*a10,b03=a01*a12-a02*a11,b04=a01*a13-a03*a11,b05=a02*a13-a03*a12,b06=a20*a31-a21*a30,b07=a20*a32-a22*a30,b08=a20*a33-a23*a30,b09=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32;
  let d=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;if(!d)return o;d=1/d;
  o[0]=(a11*b11-a12*b10+a13*b09)*d;o[1]=(a02*b10-a01*b11-a03*b09)*d;o[2]=(a31*b05-a32*b04+a33*b03)*d;o[3]=(a22*b04-a21*b05-a23*b03)*d;
  o[4]=(a12*b08-a10*b11-a13*b07)*d;o[5]=(a00*b11-a02*b08+a03*b07)*d;o[6]=(a32*b02-a30*b05-a33*b01)*d;o[7]=(a20*b05-a22*b02+a23*b01)*d;
  o[8]=(a10*b10-a11*b08+a13*b06)*d;o[9]=(a01*b08-a00*b10-a03*b06)*d;o[10]=(a30*b04-a31*b02+a33*b00)*d;o[11]=(a21*b02-a20*b04-a23*b00)*d;
  o[12]=(a11*b07-a10*b09-a12*b06)*d;o[13]=(a00*b09-a01*b07+a02*b06)*d;o[14]=(a31*b01-a30*b03-a32*b00)*d;o[15]=(a20*b03-a21*b01+a22*b00)*d;return o},
 tx(m,v){const o=[0,0,0,0];for(let r=0;r<4;r++)o[r]=m[r]*v[0]+m[4+r]*v[1]+m[8+r]*v[2]+m[12+r]*v[3];return o}};
const GLC=`
const float CREF=${CREF.toFixed(3)};
vec3 lab2lin(float L,float a,float b){float l=L+.3963377774*a+.2158037573*b,m=L-.1055613458*a-.0638541728*b,s=L-.0894841775*a-1.291485548*b;l=l*l*l;m=m*m*m;s=s*s*s;
 return vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s);}
bool ing(vec3 c){return all(greaterThanEqual(c,vec3(-.0005)))&&all(lessThanEqual(c,vec3(1.0005)));}
float maxC(float L,float H){if(L<=0.||L>=1.)return 0.;float lo=0.,hi=.4;for(int i=0;i<16;i++){float m=(lo+hi)*.5;if(ing(lab2lin(L,m*cos(H),m*sin(H))))lo=m;else hi=m;}return lo;}
vec3 srgb(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
vec3 lchLin(float L,float C,float H){return clamp(lab2lin(L,C*cos(H),C*sin(H)),0.,1.);}`;
const GLM=`
uniform float uP[11];uniform vec3 uLight,uKey,uSky,uGnd;uniform float uAmb,uRaw,uMs,uLs;uniform vec4 uLv;uniform vec3 uFlipC,uKd;uniform float uLe;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 envc(vec3 d,float r){vec3 c=mix(uGnd,uSky,smoothstep(-.35,.55,d.y));c*=1.-mix(.5,.1,r)*exp(-pow(d.y*mix(7.,2.,r),2.));float rs=max(r,uLs*.8);float sb=pow(max(dot(d,normalize(uLight)),0.),mix(220.,5.,rs))*mix(1.,.35,uLs);vec3 l2=normalize(vec3(-uLight.x,.25,-uLight.z));float s2=pow(max(dot(d,l2),0.),mix(90.,4.,r));return c+uKey*sb*mix(2.6,.5,r)+uKey*s2*mix(.9,.15,r);}
/* base = exact linear colour. Returns linear colour + alpha. With uRaw=1 the exact colour is returned untouched. */
vec4 shade(vec3 base,vec3 N,vec3 V,vec3 W,vec3 Nflat){
 if(uRaw>.5)return vec4(base,1.);
 float rough=mix(.6,uP[0],uMs),metal=uP[1]*uMs,clr=uP[2]*uMs,trans=uP[3]*uMs,frost=uP[4]*uMs,pearl=uP[5]*uMs,irid=uP[6]*uMs,grain=uP[7]*uMs,emis=uP[8]*uMs,facet=uP[9]*uMs,bump=uP[10]*uMs;
 vec3 n=normalize(mix(N,Nflat,facet));
 if(bump>0.){vec3 q=W*26.;n=normalize(n+bump*.35*(vec3(vn(q),vn(q+7.1),vn(q+13.7))-.5));}
 float g=grain>0.?(h3(floor(W*260.))-.5)*grain*.32:0.;vec3 b=clamp(base*(1.+g),0.,1.);
 /* Phase D, Colour flip: uLv.x = amount, uLv.y = tilt of the view (radians about the vertical). Face-on = the saved colour, glancing = uFlipC */
 if(uLv.x>0.){float ca=cos(uLv.y),sa=sin(uLv.y);vec3 Yv=vec3(0.,1.,0.),Vt=V*ca+cross(Yv,V)*sa+Yv*dot(Yv,V)*(1.-ca);float f=pow(1.-max(dot(n,Vt),0.),1.4);b=mix(b,clamp(uFlipC*(1.+g),0.,1.),smoothstep(0.,1.,f)*uLv.x);}
 vec3 L=normalize(uLight),H=normalize(L+V);float NdL=max(dot(n,L),0.),NdV=max(dot(n,V),.001),NdH=max(dot(n,H),0.);
 float r=max(rough,.04),rl=max(r,uLs*.7),a=rl*rl,dd=NdH*NdH*(a*a-1.)+1.,D=a*a/(3.14159*dd*dd);
 vec3 F0=mix(vec3(.04),b,metal);float fv=pow(1.-NdV,5.);vec3 F=F0+(1.-F0)*fv;
 vec3 R=reflect(-V,n);vec3 env=envc(R,r);
 /* Phase D: the directly lit part now follows the light's intensity and colour temperature (uKd). uKd = 1,1,1 at Studio (5600 K, intensity 1), so Studio looks as it did */
 vec3 diff=b*(1.-metal)*(uAmb+.62*NdL*uKd)*(1.-trans*.5);
 vec3 spec=D*F*uKey*NdL*.18;
 vec3 col=diff+spec+env*F*(1.-r*.7)*(metal>.5?1.:.6);
 if(metal>0.)col=mix(col,b*env*(.55+.45*NdL)+spec,metal);
 if(trans>0.){vec3 tr=b*mix(envc(-V,frost),vec3(1),.35)*(.7+.3*NdV);col=mix(col,tr+env*F*.8,trans);}
 if(frost>0.)col=mix(col,mix(col,b*.85+vec3(dot(col,vec3(.33)))*.25,.5),frost*.6);
 if(clr>0.){float cd=pow(NdH,mix(180.,14.,uLs))*mix(1.6,.45,uLs);col+=clr*(uKey*cd*NdL+envc(R,.05)*.25*fv);}
 if(pearl>0.){vec3 pc=.5+.5*cos(6.2832*(NdV*1.2+vec3(0.,.33,.67)+dot(b,vec3(.2))));col=mix(col,col*.75+(mix(b,vec3(1),.55)*pc)*.45,pearl*.85);}
 if(irid>0.){vec3 ic=.5+.5*cos(6.2832*(NdV*2.2+vec3(0.,.33,.67)));col=mix(col,col*.6+ic*(.35+.4*(1.-NdV)),irid*.8);}
 /* Phase D, Shimmer: uLv.z = amount, uLv.w = twinkles so far. Half the flakes take part, each with its own phase, so the whole keeps its brightness */
 if(uLv.z>0.){vec3 q=floor(W*52.);float hh=h3(q),tw=pow(.5+.5*sin(6.2832*(hh+uLv.w)),36.),fl=step(.62,h3(q+3.7));col+=uKey*tw*fl*uLv.z*(.45+.9*NdL);}
 if(emis>0.)col+=b*emis*(1.1+.8*fv);
 if(uLe>0.)col+=b*uLe*(1.1+.8*fv);
 float alpha=1.-trans*.42*NdV;
 return vec4(col/(1.+col*.12),alpha);}`;
const ART0=[0,0,0,.86],ART0Z=[0,0,0,0];
const DNG=`
float dnWr(float x){return x-6.2831853*floor(x/6.2831853+.5);}
/* dough is never perfectly even: the crest rises and falls a little around the ring. artH in art.js uses the same sum, so markers stay on the surface */
float dnWob(float H){return uDq.z*(.5*sin(5.*H+1.1)+.5*sin(7.*H+2.7));}
const float DA[7]=float[7](.55,1.35,2.25,3.05,3.95,4.75,5.65);
const float DLn[7]=float[7](.13,.23,.1,.17,.26,.11,.2);
const float DR[7]=float[7](.1,.09,.105,.085,.095,.11,.088);
float dnSmin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
/* the icing on the side, as a shape. w: 0 = the edge of the colour map, 1 = right underneath. Returns [distance to the icing's edge
   (below 0 = under icing), distance below the sheet's own edge]. The sheet ends in a slow uneven line. Seven drips leave it: each is a
   stream of even width (its stem) ending in a round tip a little wider than the stem, as icing gathers at the end of a run; the joins are
   soft fillets. Two of the seven are only beginning (a bulge, no stem yet). Bakery keeps all seven; sculptural keeps four clean ones;
   inflated makes them fat. Lengths are along the side, widths around the ring, in the same unit, so the tips are round on the surface */
vec2 dnIce(float H,float w,float side){
 if(side<0.){float d=w-(.13+.03*sin(H*4.+1.3)+.02*sin(H*7.+.4));return vec2(d,d);}
 float v=uDn.z,wave=v>5.5?.5:v>4.5?.3:1.,len=v>5.5?1.05:v>4.5?1.1:1.,wid=v>5.5?1.3:v>4.5?.85:1.,fil=v>5.5?.1:v>4.5?.045:.075;
 float e=(v>5.5?.2:v>4.5?.125:.16)+wave*(.03*sin(H*3.+1.3)+.018*sin(H*7.+4.1)+(v>4.5?0.:.012*sin(H*13.+.7)));
 float sd=w-e;
 for(int i=0;i<7;i++){if(v>4.5&&v<5.5&&(i==0||i==2||i==5))continue;
  float a=dnWr(H-DA[i])*1.34,r=DR[i]*wid;if(abs(a)>r+fil*2.+.05)continue;
  float wy=w-(e+max(DLn[i]*len-r,0.)),ax=abs(a)-r*.78;
  float tip=length(vec2(a,wy))-r,stem=length(vec2(max(ax,0.),max(wy,0.)))+min(max(ax,wy),0.);
  sd=dnSmin(sd,dnSmin(tip,stem,r*.5),fil);}
 return vec2(sd,w-e);}`;
const DNL=`
float dnDough=0.;
vec3 dnLit(vec3 col,vec3 N,vec3 V){if(uRaw>.5)return col;vec3 L=normalize(uLight),Hh=normalize(L+V);float nl=dot(N,L),nv=max(dot(N,V),0.),nh=max(dot(N,Hh),0.),fr=pow(1.-nv,3.);
 if(uDn.z>3.5){float v=uDn.z;vec3 L2=normalize(vec3(.75,.5,-.4));float nh2=max(dot(N,normalize(L2+V)),0.);vec3 ic,dg;
  /* dough: matte, with a soft terminator; only the inflated one is shiny */
  float up=smoothstep(-.25,.9,N.y);
  dg=col*mix(.3,1.,smoothstep(-.35,.95,nl))*mix(.62,1.,up)+col*fr*.22;
  if(v>5.5)dg+=vec3(1.)*(pow(nh,260.)*.45+pow(nh2,140.)*.12)+vec3(.55)*pow(1.-nv,4.)*.2;else dg+=vec3(v>4.5?.05:.03)*pow(nh,12.);
  /* icing. bakery: a soft sheen and a small wet highlight. sculptural: one clean studio highlight, no edge glow.
     inflated: pin-sharp highlights from two lights and a bright edge, like a balloon */
  if(v>5.5)ic=col*mix(.7,1.,smoothstep(-.3,.8,nl))*mix(.66,1.,up)*(1.-.1*fr)+vec3(1.)*(pow(nh,700.)*1.3+pow(nh,40.)*.1+pow(nh2,320.)*.6)+vec3(.8,.86,1.)*pow(1.-nv,4.)*.42;
  else if(v>4.5)ic=col*mix(.5,1.,smoothstep(-.25,1.,nl))*mix(.6,1.,up)+vec3(1.)*pow(nh,110.)*.24;
  else ic=col*mix(.62,1.,smoothstep(-.1,.9,nl))*mix(.58,1.,up)+col*fr*.18+vec3(1.)*(pow(nh,48.)*.13+pow(nh,380.)*.5+pow(nh2,220.)*.1);
  return mix(ic,dg,dnDough);}
 if(uDn.z>2.5){float f=mix(.5,1.,smoothstep(-.3,1.,nl));return col*f+vec3(.07)*pow(nh,6.)+col*fr*.08;}
 if(uDn.z>1.5){vec3 L2=normalize(vec3(.7,.55,-.45));float f=mix(.78,1.,smoothstep(-.3,.9,nl)),s1=pow(nh,520.)*1.2+pow(nh,70.)*.08,s2=pow(max(dot(N,normalize(L2+V)),0.),240.)*.4;return col*f*(1.-.2*fr)+vec3(.86,.92,1.)*(s1+s2)+vec3(.6,.68,.86)*pow(1.-nv,5.)*.7;}
 float f=mix(.55,1.,smoothstep(.05,.95,nl));return col*(f+fr*.35)+vec3(pow(nh,64.))*.2+vec3(pow(nh,420.))*.3;}`;
const SH={
ringV:`#version 300 es
precision highp float;in vec2 aUV;uniform mat4 uVP;uniform float uL,uY,uRi,uRo,uTrue,uV0,uV1;uniform vec4 uDn,uDq;out vec2 vUV;out float vMC,vRaw,vPhi;out vec3 vW;${GLC}${DNG}
void main(){float H=aUV.x*6.2831853;float ph=mix(uDn.y,3.14159265-uDn.y,aUV.y),tq=uDn.x>0.?.5-.5*cos(ph)/cos(uDn.y):aUV.y;float v=mix(uV0,uV1,tq);float mc=maxC(uL,H);float C=v*mc;
 float r=mix(uRi+v*(uRo-uRi),uRi+C/CREF*(uRo-uRi),uTrue);vUV=vec2(aUV.x,v);vMC=mc;vRaw=tq;vPhi=ph;vec3 w=vec3(cos(H)*r,uY+uDn.x*(1.+dnWob(H))*(sin(ph)-sin(uDn.y)),-sin(H)*r);vW=w;gl_Position=uVP*vec4(w,1.);}`,
ringF:`#version 300 es
precision highp float;in vec2 vUV;in float vMC,vRaw,vPhi;in vec3 vW;uniform float uL,uA,uSoft,uEdge,uFrag,uDome,uRi,uRo;uniform vec4 uArt,uDn,uDq;uniform vec3 uEye;out vec4 o;${GLC}${GLM}${DNG}${DNL}
void main(){float H=vUV.x*6.2831853;float C=vUV.y*vMC;vec3 c=lchLin(uL,C,H);
 if(uFrag>0.){vec2 g=vec2(vUV.x*90.,vUV.y*7.);vec2 id=floor(g),f=fract(g)-.5;float rr=h3(vec3(id,3.));if(rr<uFrag*1.1-.05)discard;if(max(abs(f.x),abs(f.y))>.5-uFrag*.22)discard;}
 vec3 rd=normalize(vec3(vW.x,0.,vW.z));float tt=(vRaw-.5)*uDome*2.3;vec3 N=normalize(vec3(0,1,0)*cos(tt)+rd*sin(tt));if(uDn.x>0.)N=normalize(vec3(0,1,0)*((uRo-uRi)*.5/cos(uDn.y))*sin(vPhi)-rd*uDn.x*(1.+dnWob(H))*cos(vPhi));vec3 V=normalize(uEye-vW);
 vec4 s=shade(c,N,V,vW,vec3(0,1,0));
 vec3 col=mix(s.rgb,c,uArt.x)*(1.+uArt.z*(1.-uRaw));if(uDn.x>0.){if(uDn.z>1.5&&uDn.z<2.5&&uRaw<.5)col*=.9+.14*sin(vPhi)*sin(vPhi);col=dnLit(col,N,V);}
 if(uArt.y>.5){float q=vRaw*uArt.y*3.,fw=fwidth(q),gv=cos(q*6.2831853);col*=1.-.035*gv*(1.-smoothstep(.12,.45,fw));}
 float a=uA;if(uSoft>.0005){a*=1.-smoothstep(1.-uSoft,1.,vRaw);a*=mix(1.,smoothstep(0.,uSoft,vRaw),uEdge);}if(a<.003)discard;o=vec4(srgb(col),a*mix(1.,s.a,.6));}`,
wallV:`#version 300 es
precision highp float;in vec2 aUV;uniform mat4 uVP;uniform float uL,uY,uR0,uR1,uTrue,uSide,uTh,uV;uniform vec4 uArt,uDn,uDq;out float vH,vMC,vW2,vLw,vE;out vec3 vW,vN;${GLC}${DNG}
vec3 dnP(float H,float w){vec3 rd=vec3(cos(H),0.,-sin(H));float Aq=(uR1-uR0)*.5/cos(uDn.y),Rc=(uR1+uR0)*.5,ph=uSide>0.?(3.14159265-uDn.y)+w*(1.5707963+uDn.y):uDn.y-w*(1.5707963+uDn.y),sp=sin(ph),cp=cos(ph),Bt=uDn.x*(1.+dnWob(H)),Bq=sp>0.?Bt:uTh;
 vec3 p=rd*(Rc-Aq*cp)+vec3(0.,uY+Bq*sp-Bt*sin(uDn.y),0.),n=normalize(vec3(0,1,0)*Aq*sp-rd*Bq*cp);
 vec2 ic=dnIce(H,w,uSide);float sd=ic.x,k=smoothstep(-uDq.y,uDq.y*.35,sd),lump=uDq.z*.9*(.5*sin(H*5.+.4)+.5*sin(H*8.+2.2))*smoothstep(0.,.45,w)*(uSide>0.?1.:.4);
 float bead=uDq.w*exp(-pow((sd+uDq.y)/(uDq.y*.9),2.))*step(0.,uSide)*smoothstep(0.,.07,w);
 /* a run of icing stands fuller than the sheet it left, most at its round tip */
 float full=uDq.x*.3*smoothstep(0.,.085,-sd)*smoothstep(-.02,.07,ic.y)*step(0.,uSide);
 return p+n*(lump+bead+full-uDq.x*k);}
void main(){float H=aUV.x*6.2831853;float w=aUV.y;vE=0.;if(uDn.z>3.5)w*=.4+.6*w;float mc=maxC(uL,H);float C=uV*mc;float r=mix(uR0+uV*(uR1-uR0),uR0+C/CREF*(uR1-uR0),uTrue);
 vec3 rd=vec3(cos(H),0.,-sin(H));float bul=sin(w*3.14159)*uTh*.35*uSide;vec3 p=rd*(r+bul)+vec3(0.,uY-w*uTh,0.);float Lw=uL*(1.-uArt.w*w*w*(3.-2.*w));vLw=Lw;vH=H;vMC=maxC(Lw,H);vW2=w;vW=p;float an=.9775+(3.14159-.9775)*w;vN=normalize(rd*uSide*sin(an)+vec3(0,1,0)*cos(an));if(uDn.x>0.){float rO=mix(uR1,uR0+mc/CREF*(uR1-uR0),uTrue),Aq=(rO-uR0)*.5/cos(uDn.y),Rc=(rO+uR0)*.5,ph=uSide>0.?(3.14159265-uDn.y)+w*(1.5707963+uDn.y):uDn.y-w*(1.5707963+uDn.y),sp=sin(ph),Bq=sp>0.?uDn.x:uTh;p=rd*(Rc-Aq*cos(ph))+vec3(0.,uY+Bq*sp-uDn.x*sin(uDn.y),0.);vW=p;vN=normalize(vec3(0,1,0)*Aq*sp-rd*Bq*cos(ph));if(uDn.z>3.5){vec3 p0=dnP(H,w),nn=normalize(cross(dnP(H,w+.006)-p0,dnP(H+.003,w)-p0));if(dot(nn,vN)<0.)nn=-nn;p=p0;vW=p;vN=nn;}}gl_Position=uVP*vec4(p,1.);}`,
wallF:`#version 300 es
precision highp float;in float vH,vMC,vW2,vLw,vE;in vec3 vW,vN;uniform float uL,uV,uA,uSide;uniform vec4 uArt,uDn,uDq;uniform vec3 uEye;out vec4 o;${GLC}${GLM}${DNG}${DNL}
void main(){vec3 c=lchLin(vLw,uV*vMC,vH);vec3 V=normalize(uEye-vW);vec3 n=normalize(vN);vec4 s=shade(c,n,V,vW,normalize(cross(dFdx(vW),dFdy(vW))));
 vec3 col=uRaw>.5?c*(.55+.45*max(dot(n,normalize(vec3(-.4,.9,.5))),0.)):mix(s.rgb,c*(.62+.38*max(dot(n,normalize(vec3(-.4,.9,.5))),0.)),uArt.x*.8)*(1.+uArt.z);
 float ga=1.;
 if(uDn.x>0.&&(uRaw<.5||uDn.z>3.5)){vec3 ic=mix(s.rgb,c,uArt.x)*(1.+uArt.z*(1.-uRaw));
  if(uDn.z>3.5){/* icing over dough. Golden-brown: paler round the middle, where a fried ring stays out of the oil; charcoal: the same shape with no hue.
    bakery carries a faint crumb; the icing throws a soft shadow on the dough under its lip; the hole and the underside fall darker */
   float sd=dnIce(vH,vW2,uSide).x,fw=max(fwidth(vW2),1e-4),k=smoothstep(-fw,fw,sd),eq=uDn.y/(1.5707963+uDn.y);
   vec3 dg=uDn.w>.5?vec3(.05,.051,.058):vec3(.5,.215,.055),pale=uDn.w>.5?vec3(.1,.101,.112):vec3(.78,.5,.2);
   float band=exp(-pow((vW2-eq-.05)/.1,2.))*(uDn.z>5.5?.35:uDn.z>4.5?.2:.85)*step(0.,uSide);vec3 body=mix(dg,pale,band);
   if(uDn.z<4.5)body*=.9+.2*(vn(vW*46.)*.55+vn(vW*120.)*.45);
   body*=1.-.42*(1.-smoothstep(0.,.08,sd));if(uSide<0.)body*=1.-.5*smoothstep(.2,.85,vW2);body*=1.-.28*smoothstep(.6,1.,vW2);
   ic=mix(ic,body,k);dnDough=k;}
  else if(uDn.z>2.5){float e=uSide>0.?.25:.24,fw=max(fwidth(vW2),1e-4),k=smoothstep(e-fw,e+fw,vW2);ic=mix(ic*(1.-.12*smoothstep(e-.03,e,vW2)),vec3(.62,.63,.66),k);}
  else if(uDn.z>1.5){float d=smoothstep(.05,.6,vW2);ic=ic*(1.-.35*d)+ic*1.3*exp(-pow((vW2-.31)/.035,2.))*step(0.,uSide);ga=mix(.92,.1,smoothstep(.12,.5,vW2))+.5*exp(-pow((vW2-.31)/.035,2.))*step(0.,uSide);}
  else if(uDn.z>.5){float e=uSide>0.?.17+.05*sin(vH*4.+1.3)+.035*sin(vH*7.+4.1)+.02*sin(vH*11.+.7)+.13*pow(.5+.5*sin(vH*8.+2.),5.):.14+.03*sin(vH*4.+1.3),fw=max(fwidth(vW2),1e-4),k=smoothstep(e-fw,e+fw,vW2);
   vec3 body=vec3(.1,.103,.122)*(.5+.5*smoothstep(e,e+.06,vW2));ic=mix(ic*(1.-.22*smoothstep(e-.05,e,vW2)),body,k);}
  col=dnLit(ic,n,V);}
 if(uArt.y>.5){float q=vW2*uArt.y,fw=fwidth(q),gv=cos(q*6.2831853);col*=1.-.07*gv*(1.-smoothstep(.12,.45,fw));}
 if(uArt.y<-.5){float dg=vH*57.29578,d10=abs(fract(dg/10.+.5)-.5)*10.,d30=abs(fract(dg/30.+.5)-.5)*30.,fd=max(fwidth(dg),1e-4);
  float t=(1.-smoothstep(.6*fd,1.5*fd,d10))*step(.07,vW2)*(1.-step(.2,vW2))+(1.-smoothstep(.8*fd,1.8*fd,d30))*step(.07,vW2)*(1.-step(.34,vW2));
  col=mix(col,vLw>.6?vec3(0.):vec3(1.),clamp(t,0.,1.)*.5*(1.-smoothstep(.2,1.2,fd)));}
 o=vec4(srgb(col),uA*ga);}`};
/* DONUTHOMO core: the approved look as numbers (A realistic bakery donut, golden-brown dough, lit icing).
   Read from the running Full Edition by tools/capture.cjs, not typed by hand. */
const LOOK={"L":0.7,"Hs":1,"Ri":0.55,"Ro":1.8,"light":{"ls":0,"light":[-0.45,0.85,0.35],"key":[1.02,1,0.98],"sky":[0.46,0.47,0.54],"gnd":[0.07,0.07,0.09],"amb":0.42,"kd":[1,1,1]},"envMat":[0.85,0,0,0,0,0,0,0,0,0,0],"surfMs":0.75,"art":[0.9,0,0.1,0.03],"dn":[0.56,0.66,4,0],"dq":[0.05,0.05,0.03,0.022],"dome":0.85,"th":0.7,"fov":30,"yaw":-32,"pitch":46};
/* DONUTHOMO core 4 of 5: the icing as a surface. Lifted unchanged from the Full Edition (ui.js, art.js). Expects G, VP, IVP, W(), H(), artDnK(), artFi(), artP(). */
const lerp=(a,b,t)=>a+(b-a)*t;
const Rsec=L=>G.Hs*.5*Math.sqrt(Math.max(0,1-(2*L-1)**2));
function radialOf(L,C,H){const mc=maxC(L,H),s=mc>0?Math.min(1,C/mc):0,c=Math.min(C,mc);
 const rp=lerp(G.Ri+s*(G.Ro-G.Ri),s*Rsec(L),G.mar);return lerp(rp,G.Ri+c/CREF*(G.Ro-G.Ri),G.tr)}
function posOf(L,C,H){const r=radialOf(L,C,H);return [Math.cos(H*D2R)*r,(L-.5)*G.Hs+artH(r,H*D2R),-Math.sin(H*D2R)*r]}
function fromPlane(L,r,ang){const H=wrap(ang);if(G.tr>.5){const C=Math.max(0,(r-G.Ri)/(G.Ro-G.Ri||1)*CREF);return {L,C,H}}
 let s=G.mar>.5?r/(Rsec(L)||1):(r-G.Ri)/((G.Ro-G.Ri)||1);s=clamp(s,0,1);return {L,C:s*maxC(L,H),H}}
function proj(p){const c=M4.tx(VP,[p[0],p[1],p[2],1]);if(c[3]<=0)return null;return [(c[0]/c[3]+1)/2*W(),(1-c[1]/c[3])/2*H(),c[2]/c[3]]}
function ray(x,y){const nx=x/W()*2-1,ny=1-y/H()*2,a=M4.tx(IVP,[nx,ny,-1,1]),b=M4.tx(IVP,[nx,ny,1,1]);const A=a.slice(0,3).map(v=>v/a[3]),B=b.slice(0,3).map(v=>v/b[3]);return [A,[B[0]-A[0],B[1]-A[1],B[2]-A[2]]]}
function hitPlane(x,y,py){const [o,d]=ray(x,y);if(Math.abs(d[1])<1e-6)return null;const t=(py-o[1])/d[1];if(t<0)return null;const b=artDnK();if(b>0){/* between the level and the crest above it the ray meets the curve once: close in on it */let lo=(py+b-o[1])/d[1],hi=t;for(let i=0;i<18;i++){const m=(lo+hi)/2,px=o[0]+d[0]*m,pz=o[2]+d[2]*m;if(o[1]+d[1]*m-py-artH(Math.hypot(px,pz),Math.atan2(-pz,px))>0)lo=m;else hi=m}if(hi>0)return [o[0]+d[0]*hi,o[2]+d[2]*hi]}return [o[0]+d[0]*t,o[2]+d[2]*t]}
function artH(r,H){const b=artDnK();if(!b)return 0;const f=artFi(),lump=f.q&&H!==undefined?f.q[2]*(.5*Math.sin(5*H+1.1)+.5*Math.sin(7*H+2.7)):0,p=artP(),t=clamp((r-G.Ri)/((G.Ro-G.Ri)||1),0,1),c=(1-2*t)*Math.cos(p);return b*(1+lump)*(Math.sqrt(Math.max(0,1-c*c))-Math.sin(p))}
/* DONUTHOMO core 5 of 5: sprinkles. Lifted from the Full Edition (spr.js) with 2 option points, listed in the core README. */
const sprKind=e=>SPR.shape==='bead'?'bead':SPR.shape==='both'&&(tied(e)||e.recipe)?'bead':'long';
function sprHash(id){let h=2166136261;const s=String(id);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;return (h>>>0)/4294967296}
/* where a colour's sprinkle is on the screen: two ends (A, B), centre C, radius in pixels, and its footprint on the icing */
function sprShape(e,lift){const r=radialOf(e.L,e.C,e.H),a=e.H*D2R,y=(e.L-.5)*G.Hs,at=(rr,aa)=>[Math.cos(aa)*rr,y+artH(rr,aa),-Math.sin(aa)*rr];
 const P=at(r,a),Pr=at(r+.02,a),Pa=at(r,a+.02),q=proj(P);if(!q)return null;
 const nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l]},tr=nrm([Pr[0]-P[0],Pr[1]-P[1],Pr[2]-P[2]]),ta=nrm([Pa[0]-P[0],Pa[1]-P[1],Pa[2]-P[2]]);
 let n=nrm([tr[1]*ta[2]-tr[2]*ta[1],tr[2]*ta[0]-tr[0]*ta[2],tr[0]*ta[1]-tr[1]*ta[0]]);if(n[1]<0)n=[-n[0],-n[1],-n[2]];
 const qu=proj([P[0]+UP[0]*.1,P[1]+UP[1]*.1,P[2]+UP[2]*.1]);if(!qu)return null;const pxu=Math.hypot(qu[0]-q[0],qu[1]-q[1])*10;
 const kind=sprKind(e);let rad=(kind==='bead'?.068:.047)*(SPR.scale||1),hl=(kind==='bead'?0:.115)*(SPR.scale||1);const k=Math.max(1,(kind==='bead'?(ST.coarse?7.4:7):(ST.coarse?5.2:5))/(rad*pxu));rad*=k;hl*=k;
 /* it lies along the hue circle, turned a little, the same turn every time for the same colour */
 const th=((e.id!==undefined?sprHash(e.id):.5)-.5)*1.5,c=Math.cos(th),s=Math.sin(th),ax=[ta[0]*c+tr[0]*s,ta[1]*c+tr[1]*s,ta[2]*c+tr[2]*s];
 const h=rad*(1+(lift||0)*.9),C3=[P[0]+n[0]*h,P[1]+n[1]*h,P[2]+n[2]*h],pt=(o,sg)=>proj([o[0]+ax[0]*hl*sg,o[1]+ax[1]*hl*sg,o[2]+ax[2]*hl*sg]);
 const A=pt(C3,1),B=pt(C3,-1),C=proj(C3),gA=pt(P,1),gB=pt(P,-1);if(!A||!B||!C||!gA||!gB)return null;
 const v=nrm([EYE[0]-P[0],EYE[1]-P[1],EYE[2]-P[2]]),face=n[0]*v[0]+n[1]*v[1]+n[2]*v[2],ed=Math.hypot(EYE[0]-P[0],EYE[1]-P[1],EYE[2]-P[2]);
 return {kind,A,B,C,gA,gB,q,rs:rad*pxu,face,ed}}
const sprRGB=hx=>{const n=parseInt(hx.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
const sprMix=(c,t,k)=>'rgb('+c.map((v,i)=>Math.round(v+(t[i]-v)*k)).join(',')+')';
function sprPath(x,A,B,r){const f=Math.atan2(B[1]-A[1],B[0]-A[0]);x.beginPath();x.arc(A[0],A[1],r,f+Math.PI/2,f-Math.PI/2);x.arc(B[0],B[1],r,f-Math.PI/2,f+Math.PI/2);x.closePath()}
const sprLift=(act,sl,hv)=>act?.5:sl?.38:hv?.16:0;
/* one sprinkle. Selection is said three ways at once: it lifts, its shadow widens, and a fine double outline follows its shape */
function sprDraw(x,e,i,act,sl,hv,hx,I,ghost){const t0=performance.now(),lift=ghost?.3:sprLift(act,sl,hv),S=sprShape(e,lift);if(!S)return false;
 const d=x.getTransform().a||1,rs=S.rs,A=S.A,B=S.B,C=S.C,rgb=sprRGB(hx),lx=-.42,ly=-.9;x.save();
 if(S.face<.04)x.globalAlpha*=.3;if(ghost)x.globalAlpha*=.82;
 /* the marble stays in front of a sprinkle that is behind it */
 if(G.mar<.5&&!ST.gxOn){const m=marbleGeo(),ms=marbleScreen();if(ms){const md=Math.hypot(EYE[0]-m.c[0],EYE[1]-m.c[1],EYE[2]-m.c[2]);if(S.ed>md&&Math.hypot(C[0]-ms.x,C[1]-ms.y)<ms.r+rs*4){x.beginPath();x.rect(0,0,W(),H());x.arc(ms.x,ms.y,ms.r/1.05,0,TAU);x.clip('evenodd')}}}
 /* contact shadow on the icing: only the shadow is painted (the shape itself is drawn far off the canvas) */
 {const so=rs*(.3+lift*1.1);x.save();x.shadowColor='rgba(0,0,0,'+(.62-lift*.22).toFixed(2)+')';x.shadowBlur=(2.2+lift*9)*d;x.shadowOffsetX=(9000-lx*so)*d;x.shadowOffsetY=(-ly*so*.75)*d;x.translate(-9000,0);sprPath(x,S.gA,S.gB,rs*.96);x.fillStyle='#000';x.fill();x.restore()}
 const ux=B[0]-A[0],uy=B[1]-A[1],ul=Math.hypot(ux,uy);let px=lx,py=ly;if(S.kind!=='bead'&&ul>.5){px=-uy/ul;py=ux/ul;if(px*lx+py*ly<0){px=-px;py=-py}}
 sprPath(x,A,B,rs);let g;
 if(S.kind==='bead'||ul<=.5){g=x.createRadialGradient(C[0]+lx*rs*.38,C[1]+ly*rs*.38,rs*.08,C[0],C[1],rs);g.addColorStop(0,sprMix(rgb,[255,255,255],.34));g.addColorStop(.36,hx);g.addColorStop(.76,hx);g.addColorStop(1,sprMix(rgb,[0,0,0],.4))}
 else{g=x.createLinearGradient(C[0]-px*rs,C[1]-py*rs,C[0]+px*rs,C[1]+py*rs);g.addColorStop(0,sprMix(rgb,[0,0,0],.44));g.addColorStop(.3,hx);g.addColorStop(.66,hx);g.addColorStop(.86,sprMix(rgb,[255,255,255],.32));g.addColorStop(1,sprMix(rgb,[255,255,255],.1))}
 x.fillStyle=g;x.fill();x.lineWidth=.9;x.strokeStyle='rgba(0,0,0,.36)';x.stroke();
 if(S.kind==='bead'||ul<=.5){x.beginPath();x.ellipse(C[0]+lx*rs*.44,C[1]+ly*rs*.44,rs*.27,rs*.17,-.5,0,TAU);x.fillStyle='rgba(255,255,255,.5)';x.fill()}
 else{const ox=px*rs*.44,oy=py*rs*.44;x.beginPath();x.moveTo(A[0]-ux*.1+ox,A[1]-uy*.1+oy);x.lineTo(A[0]+ux*1.1+ox,A[1]+uy*1.1+oy);x.lineCap='round';x.lineWidth=Math.max(1,rs*.28);x.strokeStyle='rgba(255,255,255,.36)';x.stroke()}
 if(sl||hv||ghost||e._new){const o=rs+(act?3.6:3);sprPath(x,A,B,o);if(ghost||e._new)x.setLineDash([2,3]);x.lineWidth=(act?1.3:1)+1.4;x.strokeStyle='rgba(0,0,0,.42)';x.stroke();x.lineWidth=act?1.3:1;x.strokeStyle=I+(act?'.97)':sl?'.66)':'.5)');x.stroke();x.setLineDash([])}
 if(!ghost){const ex=Math.abs(A[0]-C[0])+rs,ey=Math.abs(A[1]-C[1])+rs;
  if(SPR.num!=='never'&&(SPR.num==='always'||sl||hv)){const tx=C[0],ty=C[1]+ey+11,t=String(i+1);x.font='500 10px '+artD().fm;const w=Math.max(15,x.measureText(t).width+9);x.beginPath();x.roundRect(tx-w/2,ty-7.5,w,15,7.5);x.fillStyle='rgba(5,5,9,.8)';x.fill();if(act){x.lineWidth=1;x.strokeStyle=I+'.7)';x.stroke()}x.fillStyle='rgba(240,242,250,'+(act||hv?1:.86)+')';x.textAlign='center';x.textBaseline='middle';x.fillText(t,tx,ty+.5)}
  sprBadges(x,e,C[0],C[1],ex,ey,I)}
 x.restore();SPR.draws++;SPR.ms+=performance.now()-t0;return true}
/* reference, lock and tie marks: the same three marks as before, each on a small dark backing so they read on bright icing */
function sprBadges(x,e,px,py,ex,ey,I){const bk=(cx,cy)=>{x.beginPath();x.arc(cx,cy,7.5,0,TAU);x.fillStyle='rgba(5,5,9,.8)';x.fill()};
 if(e.id===M.anchor){const cx=px,cy=py-ey-11;bk(cx,cy);x.save();x.translate(cx,cy);x.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?2:4.8;x.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}x.closePath();x.fillStyle=I+'.96)';x.fill();x.restore()}
 if(e.lock){const cx=px-ex-9,cy=py;bk(cx,cy);x.save();x.translate(cx,cy+.5);x.fillStyle=I+'.94)';x.fillRect(-3.2,-.6,6.4,5);x.beginPath();x.arc(0,-.6,2.1,Math.PI,0);x.strokeStyle=I+'.94)';x.lineWidth=1.2;x.stroke();x.restore()}
 if(tied(e)){const cx=px+ex+9,cy=py;tieMark(x,cx,cy,I,true)}}
/* how far a point of the screen is from a colour's marker, in the measure the hit tests already use.
   For a sprinkle that is its real outline, grown by 6 px for a mouse and 13 px for a finger */
function sprHitD(e,x,y,p){const d0=Math.hypot(p[0]-x,p[1]-y);if(!sprShown())return d0;const i=M.e.indexOf(e),S=sprShape(e,sprLift(i===sel,isSel(e),false));if(!S)return d0;
 const ax=S.B[0]-S.A[0],ay=S.B[1]-S.A[1],l2=ax*ax+ay*ay,t=l2?clamp(((x-S.A[0])*ax+(y-S.A[1])*ay)/l2,0,1):0,d=Math.hypot(x-S.A[0]-ax*t,y-S.A[1]-ay*t)-S.rs;return (ST.coarse?13:16)+d}
/* a press that lands inside one sprinkle means that sprinkle, even if a neighbour's margin reaches it. Two that truly overlap still give the pick list */
function sprNarrow(hits){if(!sprShown()||hits.length<2)return;const lim=ST.coarse?13:16,ins=hits.filter(h=>h.d<=lim);if(ins.length===1){hits.length=0;hits.push(ins[0])}}
/* the colour of the icing under a point of the screen, or null when the point is not on the icing */
/* ===== DONUTHOMO Café Edition: the shell =====
   Everything above this line is the shared core, the same code the Full Edition runs.
   This file is the only part that belongs to the Café Edition: one fixed view, five sprinkles, a small tray.
   It loads nothing and stores nothing while it runs, and it never reads the Esc key. */
const LIM=5,RED=29;                       /* five colours (Rin); 29 = the OKLCH hue of pure red */
const INK='rgba(255,255,255,';             /* the fine outline on the icing: light over dark, so it reads on any colour */
const O=Object.assign({palette:null,angle:null,tilt:null,size:null,reducedMotion:null,theme:'auto',tray:'below',shadow:true,copyFormat:'hex',sprinkleScale:1.5,actions:null,onChange:null},opts||{});
if(!host||!host.appendChild)throw Object.assign(new Error('DONUTHOMO: mount needs an element'),{code:'no-element'});

/* ---- what the core expects to find around it ---- */
const FIN={n:LOOK.dn[2],w:LOOK.art[3],b:LOOK.dn[0],th:LOOK.th,q:LOOK.dq};
const G={Hs:LOOK.Hs,Ri:LOOK.Ri,Ro:LOOK.Ro,tr:0,mar:0,Lsel:LOOK.L};
const ST={coarse:false,gxOn:false};
const SPR={shape:'long',num:'never',scale:+O.sprinkleScale||1,draws:0,ms:0};
const M={e:[],anchor:-1};
let sel=-1,selId=-1,VP,IVP,EYE,RT,UP,S=300;
const W=()=>S,H=()=>S;
const artFi=()=>FIN,artP=()=>LOOK.dn[1],artDnK=()=>FIN.b,artD=()=>({fm:'ui-monospace,Menlo,monospace'});
const sprShown=()=>true,tied=()=>false,tieMark=()=>{},marbleGeo=()=>({c:[0,0,0]}),marbleScreen=()=>null,isSel=e=>e.id===selId;
const Y0=(G.Lsel-.5)*G.Hs;

/* ---- the palette: what the visitor has picked. Stored colours are OKLCH; nothing drawn ever changes them ---- */
let PAL=[],dead=false,anim=null,ghost=null,hv=-1,drag=null,msg=null,msgT=0,armed=false;
const reduced=()=>O.reducedMotion==null?!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches):!!O.reducedMotion;
const HEX=e=>hexOf(e).toUpperCase();
const okl=e=>'oklch('+(+(e.L*100).toFixed(1))+'% '+(+dispC(e.L,e.C,e.H).toFixed(3))+' '+(+wrap(e.H).toFixed(1))+')';
const nameOf=e=>cname(e.L,e.C,wrap(e.H));
/* a sprinkle always lies on the icing: its place is its hue and how vivid it is. A colour of another lightness keeps its own colour and still sits on the surface */
const onIce=e=>({id:e.id,L:G.Lsel,C:share(e)*maxC(G.Lsel,e.H),H:e.H,_hex:hexOf(e)});
function view(now){let list=PAL.map(onIce);
 if(anim){const k=clamp((now-anim.t0)/anim.dur,0,1),t=k*k*(3-2*k);if(k>=1)anim=null;else list=list.map((e,i)=>{const f=anim.from[i];if(!f)return e;const Hh=wrap(f.H+hd(f.H,e.H)*t),s=f.s+((maxC(G.Lsel,e.H)?e.C/maxC(G.Lsel,e.H):0)-f.s)*t,L=f.L+(PAL[i].L-f.L)*t;
   return {id:e.id,L:G.Lsel,C:s*maxC(G.Lsel,Hh),H:Hh,_hex:lch2hex(L,s*maxC(L,Hh),Hh)}})}
 return list}
function sync(now){M.e=view(now||performance.now());sel=PAL.findIndex(e=>e.id===selId);if(sel<0)selId=-1}
function publicPalette(){return PAL.map(e=>({hex:HEX(e),oklch:okl(e),name:nameOf(e),L:+e.L.toFixed(4),C:+dispC(e.L,e.C,e.H).toFixed(4),H:+wrap(e.H).toFixed(2)}))}
function record(){return {kind:'un3.palette',v:1,from:'donuthomo-cafe',entries:PAL.map(e=>({id:e.id,hex:HEX(e),L:e.L,C:dispC(e.L,e.C,e.H),H:wrap(e.H)}))}}
const subs=new Set();
function emit(reason,live){const d={palette:publicPalette(),reason,live:!!live};
 subs.forEach(f=>{try{f(d)}catch(e){}});if(typeof O.onChange==='function'){try{O.onChange(d)}catch(e){}}
 try{host.dispatchEvent(new CustomEvent('donuthomo:change',{detail:d,bubbles:true}))}catch(e){}}
function parse(c){if(c==null)return null;
 if(typeof c==='string'){const s=c.trim();let m=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);if(m){const [L,C,Hh]=hex2lch(m[1]);return mk(L,C,Hh)}
  m=/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)(%?)\s+([-\d.]+)/i.exec(s);if(m){const L=clamp(m[2]?+m[1]/100:+m[1],0,1),C=m[4]?+m[3]/100*.4:+m[3],Hh=wrap(+m[5]);if([L,C,Hh].every(isFinite))return mk(L,C,Hh)}return null}
 if(typeof c==='object'){if(c.hex)return parse(c.hex);if(c.oklch)return parse(c.oklch);if([c.L,c.C,c.H].every(v=>typeof v==='number'&&isFinite(v)))return mk(clamp(c.L,0,1),Math.max(0,c.C),wrap(c.H))}return null}
function setPalette(list,quiet){const out=[];(Array.isArray(list)?list:[]).forEach(c=>{const e=parse(c);if(e&&out.length<LIM)out.push(e)});PAL=out;selId=-1;anim=null;changed();if(!quiet)emit('set');return publicPalette()}
function select(i){selId=PAL[i]?PAL[i].id:-1;msg=null;clearTimeout(msgT);changed()}
function remove(i,why){const e=PAL[i];if(!e)return false;PAL.splice(i,1);if(selId===e.id)selId=-1;say('Removed '+nameOf(e));changed();emit(why||'remove');return true}
function add(c,why){if(PAL.length>=LIM){say(FULL);return -1}let e=c?parse(c):null;
 if(!e){/* no colour given: the middle of the widest gap between the hues already there */let Hh=Math.random()*360;if(PAL.length){const hs=PAL.map(p=>wrap(p.H)).sort((a,b)=>a-b);let g=-1;hs.forEach((h,i)=>{const n=i+1<hs.length?hs[i+1]:hs[0]+360;if(n-h>g){g=n-h;Hh=wrap(h+(n-h)/2)}})}e=mk(G.Lsel,.85*maxC(G.Lsel,Hh),Hh)}
 PAL.push(e);selId=e.id;say('Added '+nameOf(e));changed();emit(why||'add');return PAL.length-1}
const FULL='Five sprinkles is a full donut. Remove one to add another.';
/* Randomize: one of the harmony shapes the Full Edition uses, started at a random hue, every colour taken from the icing as it is */
function randomize(){const kinds=['ana','comp','split','split','tri','tri','tet','tet','sq','sq','even','even','even'],from=M.e.map(e=>({H:e.H,s:maxC(G.Lsel,e.H)?e.C/maxC(G.Lsel,e.H):0,L:(PAL.find(p=>p.id===e.id)||e).L}));let best=null;
 for(let tries=0;tries<70;tries++){const k=kinds[Math.random()*kinds.length|0],F=fams(k,LIM),base=Math.random()*360,list=[];
  for(let j=0;j<LIM;j++){const f=j%F.length,vi=Math.floor(j/F.length),Hh=wrap(base+F[f]+(Math.random()-.5)*14+vi*(Math.random()<.5?-1:1)*12),s=vi?.45+Math.random()*.3:.72+Math.random()*.28;list.push({H:Hh,s})}
  /* no two sprinkles on top of each other */
  let near=9;for(let a=0;a<LIM;a++)for(let b=a+1;b<LIM;b++){const pa=posOf(G.Lsel,list[a].s*maxC(G.Lsel,list[a].H),list[a].H),pb=posOf(G.Lsel,list[b].s*maxC(G.Lsel,list[b].H),list[b].H);near=Math.min(near,Math.hypot(pa[0]-pb[0],pa[2]-pb[2]))}
  if(!best||near>best.near)best={near,list};if(near>.62)break}
 PAL=best.list.map(c=>mk(G.Lsel,c.s*maxC(G.Lsel,c.H),c.H));selId=-1;anim=reduced()?null:{t0:performance.now(),dur:460,from};say('A new batch of five');changed();emit('randomize');return publicPalette()}
/* Start again: an empty donut */
function reset(){const had=PAL.length>0;PAL=[];selId=-1;anim=null;ghost=null;hv=-1;armed=false;if(had)say('A fresh donut');changed();if(had)emit('reset');return publicPalette()}
/* The donut as a short piece of text, for a link. Per sprinkle: its own mark (which decides how it lies), its hue and how vivid it is,
   each in 1 679 615 steps, and its lightness in thousandths. Reading the text back gives the same places and the same hex codes:
   getState() settles each sprinkle onto those steps first, a move far smaller than a pixel. */
const B36=(n,w)=>{let s=n.toString(36);while(s.length<w)s='0'+s;return s};
const Q=1679615,stateOf=e=>{const l=Math.round(clamp(e.L,0,1)*1000),h=Math.round(wrap(e.H)/360*(Q+1))%(Q+1),s=Math.round(share(e)*Q);return {i:e.id%46656,h,s,l}};
function getState(){const q=PAL.map(stateOf);PAL.forEach((e,k)=>{const L=q[k].l/1000,Hh=q[k].h*360/(Q+1);e.L=L;e.H=Hh;e.C=q[k].s/Q*maxC(L,Hh)});changed();
 return '1'+q.map(v=>B36(v.i,3)+B36(v.h,4)+B36(v.s,4)+B36(v.l,2)).join('')}
function setState(t,quiet){if(typeof t!=='string')return false;const m=/^1((?:[0-9a-z]{13}){0,5})$/.exec(t.trim().toLowerCase());if(!m)return false;const list=[],seen=new Set();
 for(let k=0;k<m[1].length;k+=13){const q=m[1].substr(k,13),id=parseInt(q.slice(0,3),36),h=parseInt(q.slice(3,7),36),s=parseInt(q.slice(7,11),36),l=parseInt(q.slice(11,13),36);
  if(l>1000||seen.has(id))return false;seen.add(id);list.push({id,L:l/1000,H:h*360/(Q+1),s:s/Q})}
 PAL=list.map(c=>mk(c.L,c.s*maxC(c.L,c.H),c.H,{id:c.id}));PAL.forEach(e=>{if(e.id>=uid)uid=e.id+1});selId=-1;anim=null;ghost=null;hv=-1;changed();if(!quiet)emit('set');return true}
function text(kind){const p=publicPalette();if(kind==='oklch')return p.map(c=>c.oklch).join('\n');if(kind==='css')return ':root {\n'+p.map((c,i)=>'  --donut-'+(i+1)+': '+c.hex+';').join('\n')+'\n}';return p.map(c=>c.hex).join(', ')}
async function toClipboard(t,label,back){let ok=false;
 try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t);ok=true}}catch(e){}
 if(!ok&&ui.clip){/* the clipboard is closed to this page: put the text in a field, try the older way, and if that fails too leave the field for copying by hand */
  ui.clip.hidden=false;ui.clip.value=t;ui.clip.setAttribute('aria-label',label);try{ui.clip.focus();ui.clip.select();ok=document.execCommand('copy')}catch(e){}if(ok){ui.clip.hidden=true;if(back)back.focus()}}
 else if(ok&&ui.clip)ui.clip.hidden=true;
 return ok}
/* for the page around the donut: copy any short text (a link, say) the same way, with the same fallback */
async function copyText(t,done,label){const ok=await toClipboard(String(t),label||'Ready to copy',null);say(ok?(done||'Copied'):'It is in the box. Select it and copy.',ok?2600:6000);return ok}
async function copy(kind){if(!PAL.length){say('Nothing to copy yet. Pick a spot on the icing first.');return ''}const t=text(kind||O.copyFormat),ok=await toClipboard(t,'Your palette, ready to copy',ui.cpy);
 if(ok){say('Copied '+PAL.length+(PAL.length===1?' colour':' colours'));if(ui.cpyT){ui.cpyT.textContent='Copied';clearTimeout(copy.t);copy.t=setTimeout(()=>{if(ui.cpyT)ui.cpyT.textContent='Copy palette'},1600)}}
 else say('Your palette is in the box. Select it and copy.',6000);
 emit('copy');return t}

/* ---- the page parts: three stacked canvases for the donut, and the tray ---- */
const CSS=`
:host{all:initial;font-family:inherit}
.dh{position:absolute;inset:0;font-family:inherit;font-size:13px;font-weight:400;font-style:normal;letter-spacing:normal;text-transform:none;color:var(--ink);-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;
 --ink:var(--donuthomo-ink,#1d1c1b);--soft:var(--donuthomo-soft,rgba(29,28,27,.62));--paper:var(--donuthomo-paper,rgba(255,255,255,.82));--line:var(--donuthomo-line,rgba(29,28,27,.2))}
.dh[data-theme=dark]{--ink:var(--donuthomo-ink,#f1f1f4);--soft:var(--donuthomo-soft,rgba(241,241,244,.66));--paper:var(--donuthomo-paper,rgba(24,24,28,.78));--line:var(--donuthomo-line,rgba(241,241,244,.24))}
.dh.t{position:static;inset:auto}
.stage{position:absolute;touch-action:none}
canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.ov{outline:none;cursor:default}
.tray{position:absolute;left:50%;top:100%;transform:translateX(-50%);width:max-content;max-width:max(100%,280px);margin-top:10px;display:flex;flex-direction:column;align-items:center;gap:8px;font-size:13px;line-height:1.25;color:var(--ink)}
.dh.t .tray{position:static;transform:none;margin:0 auto;max-width:100%}
.row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 14px}
.slots{display:flex;gap:7px;padding:5px 8px;border-radius:999px;background:var(--paper);border:1px solid var(--line)}
.slot{position:relative;width:30px;height:30px;flex:none}
button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;-webkit-user-select:none;user-select:none}
button:focus-visible,.clip:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.chip{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;position:relative}
.chip i{display:block;width:24px;height:24px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.22);transition:transform .12s ease}
.chip[aria-pressed=true] i{transform:scale(.78)}
.chip[aria-pressed=true]::after,.chip.hv::after{content:"";position:absolute;inset:0;border-radius:50%;border:1.5px solid var(--ink)}
.chip.hv:not([aria-pressed=true])::after{border-style:dotted;opacity:.7}
.chip.empty{border:1.5px dashed var(--soft);width:27px;height:27px;margin:1.5px;color:var(--soft)}
.chip.empty.next{color:var(--ink);border-color:var(--ink)}
.chip.empty.pre{border-style:solid}
.chip.empty.pre i{width:19px;height:19px;opacity:.9}
.chip.empty:disabled{cursor:default;opacity:.5}
.chip svg,.act svg,.rm svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block}
.rm{position:absolute;right:-6px;top:-6px;width:17px;height:17px;border-radius:50%;background:var(--ink);color:var(--paper);display:none;place-items:center}
.rm svg{width:9px;height:9px;stroke-width:3;stroke:currentColor}
@media (hover:hover){.slot:hover .rm.on,.slot:focus-within .rm.on{display:grid}}
.acts{display:flex;gap:8px}
.act{display:inline-flex;align-items:center;gap:6px;padding:7px 12px 7px 10px;border-radius:999px;border:1px solid var(--line);background:var(--paper);white-space:nowrap;min-height:32px;box-sizing:border-box}
.act:hover{border-color:var(--ink)}
.act:active{transform:translateY(1px)}
.more{gap:2px 2px;margin-top:-2px}
.act.q{background:transparent;border-color:transparent;color:var(--soft);padding:7px 10px 7px 8px}
.act.q:hover,.act.q:focus-visible{color:var(--ink);border-color:var(--line)}
.info{display:flex;align-items:center;justify-content:center;gap:10px;min-height:22px;color:var(--soft);text-align:center;flex-wrap:wrap}
.say b{color:var(--ink);font-weight:600}
.say .hx{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;letter-spacing:.02em;color:var(--ink)}
.rmsel{padding:3px 10px;border-radius:999px;border:1px solid var(--line);color:var(--ink);background:var(--paper)}
.rmsel:hover{border-color:var(--ink)}
.clip{font:12px ui-monospace,Menlo,Consolas,monospace;color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:8px;padding:6px 8px;width:min(100%,300px);box-sizing:border-box;-webkit-user-select:text;user-select:text}
[hidden]{display:none!important}
.dh[data-still] *{transition:none!important}
@media (pointer:coarse){.slot,.chip{width:36px;height:36px}.chip i{width:28px;height:28px}.chip.empty{width:33px;height:33px}.act{min-height:40px;padding:9px 14px 9px 12px}.act.q{padding:9px 8px 9px 6px}}
@media (pointer:coarse) and (max-width:380px){.act.q{padding:9px 3px 9px 2px;gap:5px;font-size:12.5px}.rmsel{padding:7px 14px}}
`;
/* Lucide icons (ISC licence): dices, copy, x, plus */
const ICON={dice:'<rect width="12" height="12" x="2" y="10" rx="2" ry="2"/><path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"/><path d="M6 18h.01"/><path d="M10 14h.01"/><path d="M15 6h.01"/><path d="M18 9h.01"/>',
 copy:'<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',plus:'<path d="M5 12h14"/><path d="M12 5v14"/>'};
const svgI=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg>';
const el=(tag,cls,attrs)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(attrs)for(const k in attrs)n.setAttribute(k,attrs[k]);return n};
function shell(parent,extra){const box=el('div',null,{'data-donuthomo':VERSION});box.style.cssText=extra?'display:block':'position:absolute;inset:0;display:block';parent.appendChild(box);
 const sr=box.attachShadow({mode:'open'}),st=el('style');st.textContent=CSS;sr.appendChild(st);const root=el('div','dh'+(extra?' t':''));sr.appendChild(root);return {box,sr,root}}
let madeRel=false;if(getComputedStyle(host).position==='static'){host.style.position='relative';madeRel=true}
const A=shell(host,false),ui={roots:[A.root]};
const stage=el('div','stage'),cvS=el('canvas','sh',{'aria-hidden':'true'}),cvG=el('canvas','gl',{'aria-hidden':'true'}),cvO=el('canvas','ov',{role:'img','aria-label':'A donut with rainbow icing'});
stage.append(cvS,cvG,cvO);A.root.appendChild(stage);
let B=null;
function buildTray(){if(O.tray==='none'||O.tray===false)return;let root=A.root;if(O.tray&&O.tray.appendChild){B=shell(O.tray,true);root=B.root;ui.roots.push(root)}
 const tray=el('div','tray'),r1=el('div','row'),slots=el('div','slots',{role:'group','aria-label':'Your sprinkles, up to five'});ui.slots=[];
 for(let i=0;i<LIM;i++){const s=el('span','slot'),c=el('button','chip',{type:'button'}),sw=el('i'),rm=el('button','rm',{type:'button',tabindex:'-1'});rm.innerHTML=svgI('x');c.appendChild(sw);s.append(c,rm);slots.appendChild(s);ui.slots.push({s,c,sw,rm});
  c.addEventListener('click',()=>{if(i<PAL.length)select(i);else if(i===PAL.length)add()});
  c.addEventListener('pointerenter',()=>{if(i<PAL.length&&hv!==i){hv=i;kick()}});c.addEventListener('pointerleave',()=>{if(hv===i){hv=-1;kick()}});
  c.addEventListener('focus',()=>{if(i<PAL.length&&selId!==PAL[i].id&&c.matches(':focus-visible'))select(i)});
  c.addEventListener('keydown',ev=>chipKey(ev,i));rm.addEventListener('click',()=>{remove(i);focusSlot(Math.min(i,PAL.length))})}
 const acts=el('div','acts'),rnd=el('button','act rnd',{type:'button'}),cpy=el('button','act cpy',{type:'button'});
 rnd.innerHTML=svgI('dice')+'<span>Randomize</span>';cpy.innerHTML=svgI('copy')+'<span>Copy palette</span>';ui.cpy=cpy;ui.cpyT=cpy.querySelector('span');
 rnd.addEventListener('click',()=>randomize());cpy.addEventListener('click',()=>copy());acts.append(rnd,cpy);r1.append(slots,acts);
 /* buttons the page around the donut asks for (Start again, Save image and so on): same family, quieter */
 const r2=el('div','row more');ui.more={};(Array.isArray(O.actions)?O.actions:[]).forEach(a=>{if(!a||!a.label)return;const b=el('button','act q',{type:'button'});
  b.innerHTML=(a.icon?'<svg viewBox="0 0 24 24" aria-hidden="true">'+a.icon+'</svg>':'')+'<span></span>';b.lastChild.textContent=a.label;if(a.title)b.title=a.title;if(a.id){b.setAttribute('data-id',a.id);ui.more[a.id]=b}
  b.addEventListener('click',()=>{try{if(typeof a.run==='function')a.run(api,b)}catch(e){}});r2.appendChild(b)});
 const info=el('div','info'),sayEl=el('span','say',{role:'status','aria-live':'polite'}),rms=el('button','rmsel',{type:'button'});rms.textContent='Remove';rms.hidden=true;
 rms.addEventListener('click',()=>{const i=sel;if(i>=0){remove(i);focusSlot(Math.min(i,PAL.length))}});info.append(sayEl,rms);ui.say=sayEl;ui.rms=rms;
 const clip=el('input','clip',{readonly:'',type:'text','aria-label':'Your palette, ready to copy'});clip.hidden=true;ui.clip=clip;
 tray.append(r1,info,clip);if(r2.firstChild)tray.insertBefore(r2,info);root.appendChild(tray);ui.tray=tray}
function focusSlot(i){const s=ui.slots&&ui.slots[clamp(i,0,LIM-1)];if(s&&!s.c.disabled)s.c.focus()}
/* keys on a sprinkle in the tray: arrows move it round and in or out, Delete takes it away. Esc is left alone for the café */
function chipKey(ev,i){const e=PAL[i];if(!e)return;const k=ev.key;if(k==='Delete'||k==='Backspace'){ev.preventDefault();remove(i);focusSlot(Math.min(i,PAL.length));return}
 const dh=k==='ArrowLeft'?5:k==='ArrowRight'?-5:0,ds=k==='ArrowUp'?.06:k==='ArrowDown'?-.06:0;if(!dh&&!ds)return;ev.preventDefault();
 const s=clamp(share(e)+ds,0,1),Hh=wrap(e.H+dh*(ev.shiftKey?.2:1));e.H=Hh;e.C=s*maxC(e.L,Hh);selId=e.id;changed();emit('move')}
function say(t,ms){msg=t;clearTimeout(msgT);msgT=setTimeout(()=>{msg=null;paint()},ms||2600);paint()}
/* the tray and the one line of words under it */
function paint(){if(dead)return;const pre=ghost&&PAL.length<LIM?lch2hex(ghost.L,ghost.C,ghost.H):null;
 if(ui.slots)ui.slots.forEach((u,i)=>{const e=PAL[i],c=u.c;if(e){const on=e.id===selId;c.className='chip'+(hv===i?' hv':'');c.disabled=false;c.removeAttribute('aria-hidden');c.tabIndex=0;c.setAttribute('aria-pressed',on?'true':'false');
    c.setAttribute('aria-label','Sprinkle '+(i+1)+': '+nameOf(e)+', '+HEX(e)+(on?'. Arrow keys move it, Delete removes it':''));c.title=nameOf(e)+' · '+HEX(e);u.sw.hidden=false;u.sw.style.background=HEX(e);if(c._plus){c._plus.remove();c._plus=null}
    u.rm.className='rm on';u.rm.setAttribute('aria-label','Remove sprinkle '+(i+1)+', '+nameOf(e))}
   else{const next=i===PAL.length,show=next&&pre;c.className='chip empty'+(next?' next':'')+(show?' pre':'');c.removeAttribute('aria-pressed');c.title=next?'Add a sprinkle':'';u.rm.className='rm';
    if(next){c.disabled=false;c.tabIndex=0;c.removeAttribute('aria-hidden');c.setAttribute('aria-label','Add a sprinkle')}else{c.disabled=true;c.tabIndex=-1;c.setAttribute('aria-hidden','true');c.removeAttribute('aria-label')}
    u.sw.hidden=!show;if(show)u.sw.style.background=pre;if(next&&!show){if(!c._plus){const w=el('span');w.innerHTML=svgI('plus');c._plus=w.firstChild;c.appendChild(c._plus)}}else if(c._plus){c._plus.remove();c._plus=null}}});
 if(ui.say){const e=PAL[sel];let h;ui.rms.hidden=!(e&&!drag);
  if(armed)h='Let go to take it off the donut';
  else if(drag&&drag.k==='ice'&&ghost)h=null;
  else if(msg)h=msg;
  else if(e)h=null;
  else h=PAL.length===0?'Pick a spot on the icing to drop a sprinkle':PAL.length<LIM?PAL.length+' of 5. Pick another spot on the icing':'Five sprinkles. Drag one to change its colour';
  const g=drag&&drag.k==='ice'&&ghost?ghost:null,show=h==null?(g||e):null,key=h!=null?'t:'+h:'c:'+nameOf(show)+hexOf(show)+(g?'g':'');
  if(ui.say._k!==key){ui.say._k=key;ui.say.textContent='';if(h!=null)ui.say.textContent=h;else{const b=el('b');b.textContent=nameOf(show);const c=el('span','hx');c.textContent=lch2hex(show.L,show.C,show.H).toUpperCase();ui.say.append(b,' ',c,g?' · let go to drop it':'')}}}
 cvO.setAttribute('aria-label','A donut with rainbow icing. '+(PAL.length?PAL.length+' of 5 sprinkles: '+PAL.map(e=>nameOf(e)+' '+HEX(e)).join(', '):'No sprinkles yet')+'.')}

/* ---- the view: fixed. tilt = how far the plate leans away (0 = seen from straight above); angle = where red sits, clockwise from 12 o'clock ---- */
const cam={yaw:LOOK.yaw,pitch:LOOK.pitch,dist:10,ty:-.2,oy:0};
function setView(){cam.pitch=clamp(90-(O.tilt==null?90-LOOK.pitch:+O.tilt),10,89.4);cam.yaw=O.angle==null?LOOK.yaw:(+O.angle)-90+RED}
function camMats(){const y=cam.yaw*D2R,p=cam.pitch*D2R,t=[0,cam.ty,0];
 EYE=[t[0]+cam.dist*Math.cos(p)*Math.sin(y),t[1]+cam.dist*Math.sin(p),t[2]+cam.dist*Math.cos(p)*Math.cos(y)];
 const V=M4.look(EYE,t,[0,1,0]),Pm=M4.persp(LOOK.fov*D2R,1,.1,60),T=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,cam.oy,0,1]);
 VP=M4.mul(M4.mul(T,Pm),V);IVP=M4.inv(VP);RT=[V[0],V[4],V[8]];UP=[V[1],V[5],V[9]]}
/* the donut's own outline, from the same numbers the shader uses: icing, dough and underside */
function profile(){const pts=[],p=artP(),Rc=(G.Ro+G.Ri)/2,Aq=(G.Ro-G.Ri)/2/Math.cos(p),yb=Y0-FIN.b*Math.sin(p);
 for(let j=0;j<28;j++){const ph=j/28*TAU,sp=Math.sin(ph),r=Rc-Aq*Math.cos(ph)+(Math.cos(ph)<0?.07:0),yy=yb+(sp>0?FIN.b*1.04:FIN.th)*sp;for(let i=0;i<48;i++){const a=i/48*TAU;pts.push([Math.cos(a)*r,yy,-Math.sin(a)*r])}}return pts}
function bbox(){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;PROF.forEach(q=>{const s=proj(q);if(!s)return;x0=Math.min(x0,s[0]);x1=Math.max(x1,s[0]);y0=Math.min(y0,s[1]);y1=Math.max(y1,s[1])});return [x0,y0,x1,y1]}
let PROF=null,GEO=null;
function fit(){if(!PROF)PROF=profile();const pad=S*.07;cam.oy=0;let lo=3,hi=45;for(let i=0;i<22;i++){cam.dist=(lo+hi)/2;camMats();const b=bbox();if(b[2]-b[0]>S-2*pad||b[3]-b[1]>S-2*pad)lo=cam.dist;else hi=cam.dist}
 cam.dist=hi;camMats();let b=bbox();cam.oy=((b[1]+b[3])/2-S/2)/(S/2);camMats();b=bbox();
 const p=artP(),Rc=(G.Ro+G.Ri)/2,Aq=(G.Ro-G.Ri)/2/Math.cos(p),ye=Y0-FIN.b*Math.sin(p),c=proj([0,ye,0]),ring=r=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<72;i++){const a=i/72*TAU,s=proj([Math.cos(a)*r,ye,-Math.sin(a)*r]);x0=Math.min(x0,s[0]);x1=Math.max(x1,s[0]);y0=Math.min(y0,s[1]);y1=Math.max(y1,s[1])}return [(x1-x0)/2,(y1-y0)/2]},o=ring(Rc+Aq),n=ring(Rc-Aq);
 const yb=ye-FIN.th,fc=proj([0,yb,0]),ye0=ye;let fr;{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<72;i++){const a=i/72*TAU,s=proj([Math.cos(a)*Rc,yb,-Math.sin(a)*Rc]);x0=Math.min(x0,s[0]);x1=Math.max(x1,s[0]);y0=Math.min(y0,s[1]);y1=Math.max(y1,s[1])}fr=[(x1-x0)/2,(y1-y0)/2]}
 GEO={size:S,centre:[c[0]/S,c[1]/S],outer:[o[0]/S,o[1]/S],inner:[n[0]/S,n[1]/S],foot:{centre:[fc[0]/S,fc[1]/S],radius:[fr[0]/S,fr[1]/S]},box:b.map(v=>v/S),tilt:90-cam.pitch,angle:wrap(cam.yaw+90-RED)}}

/* ---- drawing ---- */
let donut=null,dpr=1,raf=0,glDirty=true;
function mkDonut(cv){const gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:false});if(!gl)return null;
/* DONUTHOMO core 3 of 5: drawing the donut. Lifted unchanged from the Full Edition (gl2.js). Expects gl, P, wallG, ONE3 around it. */
 const prog=(v,f)=>{const mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
  const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,v));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}return {p,u}};
 function grid(nu,nv,attr,pr){const v=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)v.push(i/nu,j/nv);
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,b,d,a,d,c)}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr.p,attr);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);gl.bindVertexArray(null);return {vao,n:ix.length}}
 function lightU(p,R,mat,ms,LL){const L=LL||R.light;if(p.u.uLs)gl.uniform1f(p.u.uLs,L.ls||0);gl.uniform3fv(p.u.uLight,L.light);gl.uniform3fv(p.u.uKey,L.key);gl.uniform3fv(p.u.uSky,L.sky);gl.uniform3fv(p.u.uGnd,L.gnd);gl.uniform1f(p.u.uAmb,L.amb);gl.uniform3fv(p.u.uKd,L.kd||ONE3);
  gl.uniform1f(p.u.uRaw,R.raw?1:0);gl.uniform1fv(p.u.uP,mat);gl.uniform1f(p.u.uMs,ms);if(p.u.uEye)gl.uniform3fv(p.u.uEye,R.eye)}
 function ring(R,o,g){const p=P.ring;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,R.VP);lightU(p,R,R.envMat,R.surfMs);
  gl.uniform1f(p.u.uL,o.L);gl.uniform1f(p.u.uY,o.y);gl.uniform1f(p.u.uRi,o.Ri);gl.uniform1f(p.u.uRo,o.Ro);gl.uniform1f(p.u.uTrue,o.tr);
  gl.uniform1f(p.u.uV0,o.v0);gl.uniform1f(p.u.uV1,o.v1);gl.uniform1f(p.u.uA,o.a);gl.uniform1f(p.u.uSoft,o.soft);gl.uniform1f(p.u.uEdge,o.edge);gl.uniform1f(p.u.uFrag,o.frag||0);gl.uniform1f(p.u.uDome,o.dome||0);gl.uniform4fv(p.u.uArt||null,R.art||ART0);gl.uniform4fv(p.u.uDn||null,R.dn||ART0Z);gl.uniform4fv(p.u.uDq||null,R.dq||ART0Z);
  gl.bindVertexArray(g.vao);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0)}
 function wall(R,o,side){const p=P.wall;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,R.VP);lightU(p,R,R.envMat,R.surfMs);
  gl.uniform1f(p.u.uL,o.L);gl.uniform1f(p.u.uY,o.y);gl.uniform1f(p.u.uR0,o.Ri);gl.uniform1f(p.u.uR1,o.Ro);gl.uniform1f(p.u.uTrue,o.tr);gl.uniform1f(p.u.uSide,side);gl.uniform1f(p.u.uTh,o.th);gl.uniform1f(p.u.uV,side>0?1:0);gl.uniform1f(p.u.uA,o.a);gl.uniform4fv(p.u.uArt||null,R.art||ART0);gl.uniform4fv(p.u.uDn||null,R.dn||ART0Z);gl.uniform4fv(p.u.uDq||null,R.dq||ART0Z);
  gl.bindVertexArray(wallG.vao);gl.drawElements(gl.TRIANGLES,wallG.n,gl.UNSIGNED_SHORT,0)}
 const P={ring:prog(SH.ringV,SH.ringF),wall:prog(SH.wallV,SH.wallF)},ringG=grid(360,20,'aUV',P.ring),wallG=grid(360,48,'aUV',P.wall),ONE3=[1,1,1];
 function draw(R){gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
  wall(R,R.main,1);wall(R,R.main,-1);ring(R,R.main,ringG)}
 return {gl,draw}}
function scene(){const a=(cam.yaw-LOOK.yaw)*D2R,c=Math.cos(a),s=Math.sin(a),l=LOOK.light.light;
 /* the light turns with the view, so the donut is lit as in the approved look wherever red is put */
 return {VP,eye:EYE,raw:false,envMat:LOOK.envMat,surfMs:LOOK.surfMs,art:LOOK.art,dn:LOOK.dn,dq:LOOK.dq,light:Object.assign({},LOOK.light,{light:[l[0]*c+l[2]*s,l[1],-l[0]*s+l[2]*c]}),
  main:{L:G.Lsel,y:Y0,Ri:G.Ri,Ro:G.Ro,tr:0,v0:0,v1:1,a:1,soft:0,edge:0,frag:0,dome:LOOK.dome,th:FIN.th}}}
/* a soft shadow where the donut meets the plate. Only the shadow is painted: the shape itself is drawn far off the canvas */
function plateShadow(){const x=cvS.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,S,S);if(!O.shadow)return;const p=artP(),yb=Y0-FIN.b*Math.sin(p)-FIN.th,Rc=(G.Ro+G.Ri)/2;
 const loop=(r,dx)=>{for(let i=0;i<=72;i++){const a=i/72*TAU,s=proj([Math.cos(a)*r,yb,-Math.sin(a)*r]);i?x.lineTo(s[0]+dx,s[1]):x.moveTo(s[0]+dx,s[1])}x.closePath()};
 [[Rc+.52,Rc-.5,S*.05,.34,S*.012],[Rc+.3,Rc-.3,S*.016,.4,0]].forEach(([ro,ri,blur,al,off])=>{x.save();x.shadowColor='rgba(20,14,10,'+al+')';x.shadowBlur=blur*dpr;x.shadowOffsetX=(9000+off)*dpr;x.shadowOffsetY=off*1.4*dpr;x.beginPath();loop(ro,-9000);loop(ri,-9000);x.fillStyle='#000';x.fill('evenodd');x.restore()})}
function drawBody(){camMats();plateShadow();if(donut)donut.draw(scene())}
/* the sprinkles. plain = at rest: nothing raised, outlined or about to be added */
function drawSprinkles(plain){const x=cvO.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,S,S);
 const order=M.e.map((e,i)=>{const q=proj(posOf(e.L,e.C,e.H));return {e,i,z:q?q[2]:0}}).sort((a,b)=>b.z-a.z);
 order.forEach(o=>{const on=!plain&&o.i===sel,off=!plain&&armed&&drag&&drag.i===o.i;sprDraw(x,o.e,o.i,on&&!off,on&&!off,!plain&&hv===o.i&&!on,o.e._hex,INK,off)});
 if(!plain&&ghost&&PAL.length<LIM)sprDraw(x,{id:uid,L:ghost.L,C:ghost.C,H:ghost.H,_new:true},-1,false,false,false,lch2hex(ghost.L,ghost.C,ghost.H),INK,true)}
function frame(){raf=0;if(dead)return;const now=performance.now();
 if(glDirty){glDirty=false;drawBody()}
 sync(now);drawSprinkles(false);
 if(anim)kick()}
/* A still picture of the donut as it stands: dough, icing, its shadow and the sprinkles at rest, nothing selected and nothing behind it.
   side = the picture's width and height in pixels. It is the same drawing as on the page, made larger, then the page is put back as it was. */
function picture(side){if(dead||!donut)return null;const gl=donut.gl,cvs=[cvS,cvG,cvO],was=cvs.map(c=>[c.width,c.height]),keep=dpr,held=anim,out=document.createElement('canvas');
 let n=clamp(Math.round(+side||1600),Math.round(S),Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)||2048,4096)),ok=false;
 const paintAt=px=>{dpr=px/S;cvs.forEach(c=>{c.width=px;c.height=px});drawBody();drawSprinkles(true)};
 try{anim=null;sync();paintAt(n);if(gl.drawingBufferWidth<n){n=gl.drawingBufferWidth;paintAt(n)}
  out.width=out.height=n;const x=out.getContext('2d');cvs.forEach(c=>x.drawImage(c,0,0));ok=!gl.isContextLost()}
 catch(e){ok=false}
 dpr=keep;cvs.forEach((c,k)=>{c.width=was[k][0];c.height=was[k][1]});anim=held;glDirty=false;sync();drawBody();drawSprinkles(false);if(anim)kick();
 return ok?out:null}
function kick(){if(!raf&&!dead)raf=requestAnimationFrame(frame)}
function changed(){sync();paint();kick()}
function resize(){if(dead)return;const r=host.getBoundingClientRect(),s=O.size?+O.size:Math.min(r.width,r.height);if(!(s>0))return;S=Math.max(120,Math.round(s));
 stage.style.cssText='left:'+Math.round(((O.size?r.width:r.width)-S)/2)+'px;top:'+Math.round((O.size?0:(r.height-S)/2))+'px;width:'+S+'px;height:'+S+'px';
 dpr=Math.min(window.devicePixelRatio||1,2,1800/S);[cvS,cvG,cvO].forEach(c=>{c.width=Math.round(S*dpr);c.height=Math.round(S*dpr)});setView();fit();glDirty=true;changed()}

/* ---- pointer: the icing gives a colour, a sprinkle can be moved, a sprinkle dragged off the donut is removed ---- */
const at=ev=>{const r=cvO.getBoundingClientRect();return [(ev.clientX-r.left)*S/(r.width||S),(ev.clientY-r.top)*S/(r.height||S)]};
function iceAt(x,y){const p=hitPlane(x,y,Y0);if(!p)return null;const r=Math.hypot(p[0],p[1]);if(r<G.Ri||r>G.Ro)return null;return fromPlane(G.Lsel,r,Math.atan2(-p[1],p[0])/D2R)}
function hitSpr(x,y){let best=-1,bd=1e9;const lim=(ST.coarse?13:16)+(ST.coarse?13:6);M.e.forEach((e,i)=>{const p=proj(posOf(e.L,e.C,e.H));if(!p)return;const d=sprHitD(e,x,y,p);if(d<=lim&&d<bd){bd=d;best=i}});return best}
function down(ev){if(ev.button||dead)return;ST.coarse=ev.pointerType!=='mouse';msg=null;clearTimeout(msgT);sync();const [x,y]=at(ev),i=hitSpr(x,y);try{cvO.setPointerCapture(ev.pointerId)}catch(e){}
 if(i>=0){const e=PAL[i],q=proj(posOf(M.e[i].L,M.e[i].C,M.e[i].H));selId=e.id;drag={k:'spr',i,id:ev.pointerId,x0:x,y0:y,dx:x-q[0],dy:y-q[1],was:{H:e.H,C:e.C},moved:false,slop:ST.coarse?8:3};ghost=null;hv=-1;cvO.style.cursor='grabbing';changed();return}
 const t=iceAt(x,y);if(t){drag={k:'ice',id:ev.pointerId};ghost=PAL.length<LIM?t:null;if(PAL.length>=LIM)say(FULL);changed();return}
 drag={k:'none',id:ev.pointerId};if(selId!==-1){selId=-1;changed()}}
function move(ev){if(dead)return;const [x,y]=at(ev);
 if(!drag){if(ev.pointerType!=='mouse')return;ST.coarse=false;const i=hitSpr(x,y),t=i<0&&PAL.length<LIM?iceAt(x,y):null,g=ghost;if(i!==hv||!!t!==!!g||(t&&g&&(t.H!==g.H||t.C!==g.C))){hv=i;ghost=t;cvO.style.cursor=i>=0?'grab':t?'copy':'default';paint();kick()}return}
 if(drag.id!==ev.pointerId)return;
 if(drag.k==='ice'){const t=PAL.length<LIM?iceAt(x,y):null;ghost=t;paint();kick();return}
 if(drag.k==='spr'){if(!drag.moved&&Math.hypot(x-drag.x0,y-drag.y0)<drag.slop)return;drag.moved=true;const e=PAL[drag.i];if(!e)return;const px=x-drag.dx,py=y-drag.dy,p=hitPlane(px,py,Y0),r=p?Math.hypot(p[0],p[1]):99;
  /* well clear of the donut: letting go there takes the sprinkle off */
  const far=Math.hypot(px-GEO.centre[0]*S,(py-GEO.centre[1]*S)*(GEO.outer[0]/Math.max(GEO.outer[1],1e-3)))>GEO.outer[0]*S*1.13;armed=!p||far;
  if(p&&!armed){const t=fromPlane(e.L,clamp(r,G.Ri,G.Ro),Math.atan2(-p[1],p[0])/D2R);e.H=t.H;e.C=t.C;emit('move',true)}changed()}}
function up(ev){if(!drag||drag.id!==ev.pointerId)return;const d=drag,cancel=ev.type==='pointercancel';drag=null;try{cvO.releasePointerCapture(ev.pointerId)}catch(e){}cvO.style.cursor='default';
 if(d.k==='ice'){const g=ghost;ghost=null;if(!cancel&&g&&PAL.length<LIM){const e=mk(g.L,g.C,g.H);PAL.push(e);selId=e.id;say('Added '+nameOf(e));changed();emit('add')}else changed();return}
 if(d.k==='spr'){const e=PAL[d.i],wasArmed=armed;armed=false;if(cancel&&e){e.H=d.was.H;e.C=d.was.C;changed();return}
  if(wasArmed&&e){remove(d.i,'remove');return}if(d.moved&&e)emit('move');changed();return}
 changed()}
function leave(){if(drag)return;if(hv!==-1||ghost){hv=-1;ghost=null;paint();kick()}}
cvO.addEventListener('pointerdown',down);cvO.addEventListener('pointermove',move);cvO.addEventListener('pointerup',up);cvO.addEventListener('pointercancel',up);cvO.addEventListener('pointerleave',leave);
const noMenu=ev=>ev.preventDefault();cvO.addEventListener('contextmenu',noMenu);
cvG.addEventListener('webglcontextlost',ev=>ev.preventDefault());cvG.addEventListener('webglcontextrestored',()=>{donut=mkDonut(cvG);glDirty=true;kick()});

/* ---- start ---- */
function theme(){const t=O.theme==='dark'||O.theme==='light'?O.theme:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');ui.roots.forEach(r=>{r.dataset.theme=t;if(reduced())r.dataset.still='1';else delete r.dataset.still})}
donut=mkDonut(cvG);
if(!donut){A.box.remove();if(madeRel)host.style.position='';throw Object.assign(new Error('DONUTHOMO: this browser cannot draw the donut (WebGL2 is missing)'),{code:'no-webgl2'})}
buildTray();theme();
const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>resize()):null;if(ro)ro.observe(host);else window.addEventListener('resize',resize);
if(O.palette)setPalette(O.palette,true);
resize();
const api={version:VERSION,edition:'cafe',
 getPalette:publicPalette,setPalette:l=>setPalette(l),getRecord:record,
 add:c=>add(c),remove:i=>remove(i),select,randomize,reset,copy,text,
 getState,setState:t=>setState(t),picture,
 say:(t,ms)=>{say(String(t),ms);return api},copyText,
 on(t,f){if(t==='change'&&typeof f==='function')subs.add(f);return api},off(t,f){subs.delete(f);return api},
 geometry:()=>JSON.parse(JSON.stringify(GEO)),
 /* where each hue sits on the ring, clockwise from 12 o'clock, for the café's own drawings of the donut */
 hueReference(step){const out=[],st=step||30;for(let h=0;h<360;h+=st)out.push({hue:h,clock:+wrap(GEO.angle+RED-h).toFixed(2),hex:lch2hex(G.Lsel,maxC(G.Lsel,h),h).toUpperCase(),name:cname(G.Lsel,maxC(G.Lsel,h),h)});return out},
 set(o){Object.assign(O,o||{});if(o&&('sprinkleScale' in o))SPR.scale=+O.sprinkleScale||1;theme();resize();return api},
 resize,
 destroy(){if(dead)return;dead=true;cancelAnimationFrame(raf);clearTimeout(msgT);clearTimeout(copy.t);if(ro)ro.disconnect();else window.removeEventListener('resize',resize);subs.clear();
  try{const x=donut.gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(e){}A.box.remove();if(B)B.box.remove();if(madeRel)host.style.position=''},
 /* for checks only */
 _t:{pal:()=>PAL.map(e=>({id:e.id,L:e.L,C:e.C,H:e.H,hex:HEX(e)})),spot:i=>{sync();const e=M.e[i];if(!e)return null;const S2=sprShape(e,0);return S2?[S2.C[0],S2.C[1]]:null},
  alphaAt:(px,py)=>{camMats();donut.draw(scene());const g=donut.gl,b=new Uint8Array(4);g.readPixels(Math.round(px*dpr),Math.round((S-py)*dpr),1,1,g.RGBA,g.UNSIGNED_BYTE,b);return Array.from(b)},anim:()=>!!anim,maxC,hex:t=>lch2hex(t.L,t.C,t.H).toUpperCase(),
  ice:(Hh,s)=>{const q=proj(posOf(G.Lsel,s*maxC(G.Lsel,Hh),Hh));return q?[q[0],q[1]]:null},iceAt,sel:()=>sel,cam:()=>Object.assign({},cam),size:()=>S,draws:()=>SPR.draws,stage:()=>stage,root:()=>A.root,tray:()=>ui.tray}};
return api;
}
root.DONUTHOMO={version:VERSION,edition:"cafe",supported:supported,mount:mount};
})(typeof window!=="undefined"?window:this);
