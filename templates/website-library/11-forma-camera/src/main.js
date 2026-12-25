// FORMA 35. One camera, two renders (ink lines and metal), one scroll position.
// The page scroll picks a pose; the composite shader decides, per pixel, whether you see ink or the object.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import glb from './camera.glb';                                   // inlined, so the page also opens from a double click

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>(t=clamp(t),t*t*t*(t*(6*t-15)+10));
const V=(x,y,z)=>new T.Vector3(x,y,z),C=V(.3,-.28,.85);           // C: lens axis where it meets the body

// ---------------------------------------------------------------- poses: where the camera looks from, what must fit, and in which part of the screen
// az, el in degrees; t = target; box = world units to fit; r = [x0,y0,x1,y1] of the viewport on wide and on narrow screens
const POSE={
  hero:   {az:-24,el:11,d:26,t:[.1,.15,.9],box:[8.6,5.2],r:[.41,.12,.97,.90],n:[.02,.10,.98,.62]},
  wipe:   {side:1,az:-33,el:14,d:26,t:[.1,.1,.9],box:[8.8,5.4],r:[.32,.10,.98,.90],n:[.02,.10,.98,.68]},
  parts:  {side:1,az:56,el:17,d:34,t:[-.2,1.0,4.0],box:[13.4,9.6],r:[.33,.08,.99,.97],n:[-.04,.09,1.04,.53]},
  lens:   {az:-14,el:5,d:30,t:[.3,-.28,2.2],box:[3.4,3.3],r:[.06,.12,.64,.92],n:[.08,.12,.92,.60]},
  leather:{az:-24,el:12,d:26,t:[0,.15,.4],box:[8.8,5.2],r:[.14,.09,.86,.74],n:[.02,.10,.98,.56]},
  shoot:  {side:1,az:-31,el:15,d:26,t:[.15,.1,.9],box:[8.8,5.4],r:[.32,.09,.99,.92],n:[.02,.09,.98,.57]}
};
const EX={body:[0,0,0],bottom:[0,-1.15,0],top:[0,1.75,0],dial:[0,2.75,0],button:[0,3.05,0],lever:[0,2.35,0],knob:[0,2.75,0],shoe:[0,2.45,0],can:[0,1.35,0],spool:[0,1.35,0],
  flange:[0,0,.7],rear:[0,0,1.5],iris:[0,0,2.4],barrel:[0,0,3.2],aper:[0,0,4],focus:[0,0,4.9],glassB:[0,0,4.75],front:[0,0,6.6],glassA:[0,0,7.6]};
const ORDER=Object.keys(EX),LENS=new Set(['flange','rear','iris','barrel','aper','focus','glassA','glassB','front']);
const GROUP={glass:['glassA','glassB'],focus:['focus'],aperture:['iris','aper'],mount:['flange','rear','barrel'],film:['can','spool'],top:['dial','button','lever','knob','shoe']};
const TEXT={glass:'Three glass elements in two groups. Each coating reflects its own colour.',focus:'Scalloped for grip and marked from 0.7 to 10 metres.',aperture:'Eight blades close together behind a ring marked f/2 to f/16.',
  mount:'Steel at the front, brass at the back, held to the body by four screws.',film:'An ISO 400 cartridge on one side winds onto the spool on the other.',top:'Shutter dial, release button, wind lever, rewind knob and flash shoe.'};
const STOPS=['2','2.8','4','5.6','8','11','16'];
const LEATHER={ember:['#D8431F','#1E6E78'],ink:['#20233F','#D9A441'],moss:['#47592B','#C98F86'],bone:['#CDBE9F','#3A4E86']};

// ---------------------------------------------------------------- state: `want` is set by the page, `now` eases toward it
const now={pos:0,sel:0,ap:.58,turn:0,split:.5,lx:0,ly:0,lr:0,px:0,py:0,draw:0,col:new T.Color(LEATHER.ember[0]),bg:new T.Color(LEATHER.ember[1])};
const want={...now,col:now.col.clone(),bg:now.bg.clone(),draw:1};
let sel=null,shot=0,quality=1,lock=/[?&]q=1/.test(location.search),W=1,H=1,narrow=false,secs=[],R,ready=false;

let gl;try{gl=new T.WebGLRenderer({canvas:$('#stage'),antialias:false,powerPreference:'high-performance'})}catch(e){}
if(!gl){fail()}else boot().catch(e=>{console.error(e);fail()});
function fail(){document.documentElement.classList.add('no3d');$('#stage').hidden=true;$('#dims').remove();$('#fallback').hidden=false;$('#load').textContent='This browser can’t show the 3D camera, so here is a picture of it.';
  $('#partText').textContent='Front glass, focus ring, aperture, lens mount, film and top controls.'}

async function boot(){
  gl.outputColorSpace=T.LinearSRGBColorSpace;gl.toneMapping=T.NoToneMapping;gl.autoClear=true;gl.setClearColor(0,0);
  gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.shadowMap.autoUpdate=false;
  const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
  const model=await loader.parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'');
  const scene=new T.Scene(),ink=new T.Scene(),cam=new T.PerspectiveCamera();

  // studio: big soft boxes, baked into one reflection map
  const st=new T.Scene();st.add(new T.Mesh(new T.SphereGeometry(40,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=normalize(p).y;gl_FragColor=vec4(mix(vec3(.05,.12,.14),vec3(.42,.47,.52),smoothstep(-.5,.9,h)),1.);}'})));
  const soft=(p,w,h,e,c='#fff')=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(e),side:T.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);st.add(m)};
  soft([-9,12,11],13,8,9,'#fff1df');soft([1,15,-3],18,7,6);soft([15,3,6],2.4,15,11,'#dfeaff');soft([-15,3,2],2,13,8,'#ffe6cc');soft([3,-4,16],10,2,1.6);soft([-2,5,20],3.4,3.4,9);soft([8,1,-15],12,5,3);
  const pm=new T.PMREMGenerator(gl);scene.environment=pm.fromScene(st,.015).texture;
  const key=new T.DirectionalLight('#fff0dc',1.7);key.position.set(-7,12,11);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:2,far:40});key.shadow.bias=-.0006;key.shadow.normalBias=.03;key.shadow.radius=5;scene.add(key);

  // materials: same names as in the modelling script
  const P=(c,metalness,roughness,o={})=>new T.MeshPhysicalMaterial({color:c,metalness,roughness,...o}),G=(c,k)=>new T.MeshStandardMaterial({color:new T.Color(c).multiplyScalar(k),metalness:1,roughness:.03,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false,envMapIntensity:.55});
  const M={sil:P('#E2E0DB',1,.29),sil2:P('#C6C3BD',1,.2),lea:P(LEATHER.ember[0],0,.55),blk:P('#17181B',0,.36,{clearcoat:.25,clearcoatRoughness:.2}),ink:P('#08090B',0,.6),bra:P('#C99A45',1,.24),org:P('#FF7A2A',0,.4,{emissive:'#FF7A2A',emissiveIntensity:.3}),wht:P('#F2EFE6',0,.45,{emissive:'#F2EFE6',emissiveIntensity:.25}),
    red:P('#E0301E',0,.35,{clearcoat:.5}),yel:P('#F2B01E',0,.35,{clearcoat:.4}),bld:P('#9A9CA3',.55,.42,{side:T.DoubleSide}),frost:P('#CFE3E6',0,.42,{clearcoat:.6}),film:P('#4A2A20',0,.25,{side:T.DoubleSide}),g1:G('#8F6BFF',.34),g2:G('#FFB45E',.2),g3:G('#5FE0B4',.2),gw:G('#BFDCFF',.16)};
  grain(M.lea,'leather');grain(M.sil,'metal');
  function grain(m,kind){m.customProgramCacheKey=()=>kind;m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW;
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float cell(vec3 p){vec3 i=floor(p),f=fract(p);float r=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z);vec3 d=g+h3(i+g)-f;r+=exp(-9.*dot(d,d));}return -log(max(r,1e-4))/9.;}
float val(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=0.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-f,f,g);a+=w.x*w.y*w.z*h3(i+g).x;}return a;}`)
    .replace('#include <normal_fragment_maps>',kind=='leather'?`{float e=.005;vec3 q=vW*34.;float c=cell(q);vec3 g=vec3(cell(q+vec3(e*34.,0,0))-c,cell(q+vec3(0,e*34.,0))-c,cell(q+vec3(0,0,e*34.))-c)/e;normal=normalize(normal+(viewMatrix*vec4(g,0.)).xyz*.026);}`:'')
    .replace('#include <roughnessmap_fragment>',kind=='leather'?'#include <roughnessmap_fragment>\nroughnessFactor+=.12*(val(vW*9.)-.5);':'#include <roughnessmap_fragment>\nroughnessFactor+=.05*(val(vW*4.)-.5)+.03*(val(vW*90.)-.5);')}}

  // ink pass: normal, part number and depth in one target, selection / coverage / distance from the lens in the other
  const inkMat=(id)=>new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,uniforms:{id:{value:id},sel:{value:0}},
    vertexShader:'centroid out vec3 n,w;centroid out float d;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalMatrix*normal;q=viewMatrix*q;d=-q.z;gl_Position=projectionMatrix*q;}',
    fragmentShader:'layout(location=0) out vec4 a;layout(location=1) out vec4 b;uniform float id,sel;centroid in vec3 n,w;centroid in float d;void main(){a=vec4(normalize(n).xy,id,d);b=vec4(sel,1.,length(w.xy-vec2(.3,-.28))/5.2,1.);}'});
  const parts={};for(const p of ORDER){parts[p]={a:new T.Group(),b:new T.Group(),m:[]};scene.add(parts[p].a);ink.add(parts[p].b)}
  let k=0;const put=(p,mn,mesh)=>{const a=mesh,b=new T.Mesh(mesh.geometry,inkMat((++k*.377)%1));a.material=M[mn];a.castShadow=!/^g/.test(mn);a.receiveShadow=true;if(/^g/.test(mn))a.renderOrder=2;b.position.copy(a.position);b.quaternion.copy(a.quaternion);b.scale.copy(a.scale);parts[p].a.add(a);parts[p].b.add(b);parts[p].m.push(b.material)};
  const list=[];model.scene.updateMatrixWorld(true);model.scene.traverse(o=>o.isMesh&&list.push(o));
  for(const o of list){const [p,mn]=(o.name.includes('|')?o.name:o.parent.name).split('|');const n=mn.replace(/_\d+$/,'');put(p,n,o);if(n=='lea'){const g=o.clone();g.scale.x*=.996;g.scale.z*=.99;put(p,n,g);k--;parts[p].m.at(-1).uniforms.id.value=parts[p].m.at(-2).uniforms.id.value}}   // a second skin closes hairline gaps
  // eight aperture blades, reshaped live
  const NB=8,NP=20,ig=new T.BufferGeometry(),ip=new Float32Array(NB*NP*3),idx=[];for(let i=0;i<NB;i++)for(let j=1;j<NP-1;j++)idx.push(i*NP,i*NP+j,i*NP+j+1);
  ig.setAttribute('position',new T.BufferAttribute(ip,3));ig.setAttribute('normal',new T.BufferAttribute(new Float32Array(NB*NP*3),3));ig.setIndex(idx);const im=new T.Mesh(ig);im.frustumCulled=false;put('iris','bld',im);
  function iris(a){let n=0;for(let i=0;i<NB;i++){const t=i/NB*Math.PI*2+a*1.1,r=.79,x=Math.sqrt(r*r-a*a),q0=Math.atan2(x,a),c=Math.cos(t),s=Math.sin(t);for(let j=0;j<NP;j++){const q=mix(-q0,q0,j/(NP-1)),px=r*Math.cos(q),py=r*Math.sin(q);ip[n++]=C.x+px*c-py*s;ip[n++]=C.y+px*s+py*c;ip[n++]=C.z+.30+.045*py}}ig.attributes.position.needsUpdate=true;ig.computeVertexNormals()}

  // floor: contact shadow plus the key light's shadow
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;const cx=cv.getContext('2d');cx.filter='blur(16px)';cx.fillStyle='rgba(0,0,0,.85)';cx.beginPath();cx.roundRect(76,96,360,84,42);cx.fill();cx.filter='blur(26px)';cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(272,170,90,56,0,0,7);cx.fill();
  const contact=new T.Mesh(new T.PlaneGeometry(10.2,5.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false})),cast=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.34,depthWrite:false}));
  for(const f of[contact,cast]){f.rotation.x=-Math.PI/2;f.position.y=-1.81;f.renderOrder=-1;scene.add(f)}contact.position.y=-1.8;cast.receiveShadow=true;contact.position.z=.12;
  const turnable=new T.Group();for(const o of[...ORDER.map(p=>parts[p].a),contact])turnable.add(o);scene.add(turnable);const turn2=new T.Group();ORDER.forEach(p=>turn2.add(parts[p].b));ink.add(turn2);

  // targets + composite
  const opt={type:T.HalfFloatType,samples:4,minFilter:T.LinearFilter,magFilter:T.LinearFilter},real=new T.WebGLRenderTarget(4,4,opt),gb=new T.WebGLRenderTarget(4,4,{...opt,count:2});
  const U={real:{value:real.texture},ga:{value:gb.textures[0]},gb:{value:gb.textures[1]},res:{value:new T.Vector2()},dpr:{value:1},wipe:{value:0},loupe:{value:new T.Vector3()},draw:{value:0},sel:{value:0},bg:{value:now.bg},bok:{value:0},ap:{value:1},floorY:{value:.4},time:{value:0},gridO:{value:1}};
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
precision highp float;uniform sampler2D real,ga,gb;uniform vec2 res;uniform float dpr,wipe,draw,sel,bok,ap,floorY;uniform vec3 loupe,bg;
const vec3 PAPER=vec3(.902,.922,.914),INK=vec3(.09,.086,.169),ACC=vec3(.933,.329,.149);
float h1(float n){return fract(sin(n*91.17)*43758.5453);}
vec3 tone(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float d=.24,n=1.-d*d/(p+d-.76);c*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(c,vec3(n),g);}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
vec3 room(vec2 uv){vec2 q=uv-vec2(.56,floorY+.05);q.x*=res.x/res.y;float f=smoothstep(floorY+.16,floorY-.22,uv.y);vec3 c=bg*mix(.62,1.25,f)*mix(1.25,.34,smoothstep(.0,1.15,length(q)));
  if(bok>.001){c*=mix(1.,.16,bok);float A=res.x/res.y,s=min(1.,A*.8);for(int i=0;i<30;i++){float n=float(i);vec2 p=vec2(h1(n+.3)*A,h1(n+7.1)*1.02);vec2 d=uv*vec2(A,1.)-p;float r=(.007+ap*(.052+.055*h1(n+3.3)))*s,a=.39+ap*.6;
    vec2 e=abs(mat2(cos(a),-sin(a),sin(a),cos(a))*d);float o=max(max(e.x,e.y),(e.x+e.y)*.7071),k=1.-smoothstep(r-1.6*dpr/res.y,r,o);float rim=mix(.72,1.,smoothstep(r*.72,r,o));vec3 t=mix(vec3(1.,.55,.22),mix(vec3(1.,.86,.62),vec3(.45,.86,.9),step(.72,h1(n+5.))),step(.4,h1(n+2.)));c+=bok*k*rim*t*mix(1.4,.20+.16*h1(n+9.),smoothstep(0.,.35,ap));}}
  return c;}
void main(){vec2 px=gl_FragCoord.xy,uv=px/res;
  vec3 back=room(uv);vec4 r=texture2D(real,uv);vec3 obj=srgb(tone(r.rgb+back*(1.-r.a)));obj+=(fract(sin(dot(px,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
  // ink or metal?
  float slope=.22,L=(px.x-(px.y-res.y*.5)*slope)/res.x,w0=.5*slope*res.y/res.x+.01,edge=mix(1.+w0,-w0,wipe),dw=(L-edge)*res.x;
  float dl=loupe.z-length(px-loupe.xy),m=max(smoothstep(-.7,.7,dw),smoothstep(-.7,.7,dl));vec4 g1=texture2D(gb,uv);
  if(sel>.001)m=min(m,mix(1.,g1.x,sel));
  vec3 col=obj;
  if(m<.999){
    vec4 c0=texture2D(ga,uv);float w1=0.,w2=0.,e;
    for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 d=vec2(cos(a),sin(a));vec2 o=uv+d*.62*dpr/res;vec4 s=texture2D(ga,o);vec4 t=texture2D(gb,o);
      e=max(smoothstep(.22,.6,length(s.xy-c0.xy)),smoothstep(.01,.05,abs(s.z-c0.z))*min(t.y,g1.y));w1+=e;
      o=uv+d*1.45*dpr/res;s=texture2D(ga,o);t=texture2D(gb,o);w2+=max(abs(t.y-g1.y),smoothstep(.45,.9,abs(s.w-c0.w))*min(t.y,g1.y));}
    w1=smoothstep(.7,2.4,w1)*step(w1,7.2);w2=smoothstep(.7,2.4,w2)*step(w2,7.2);   // one lone tap is noise, all eight is a pinhole
    float cov=g1.y,nz=clamp(dot(vec3(c0.xy,sqrt(max(0.,1.-dot(c0.xy,c0.xy)))),normalize(vec3(-.55,.62,.55))),-1.,1.);
    float hp=(px.x+px.y)/dpr,hatch=1.-smoothstep(.35,.95,abs(mod(hp,6.)-3.));hatch*=smoothstep(.34,.18,nz)*cov*.42;
    float pen=draw*1.5-g1.z,done=smoothstep(0.,.05,pen),shade=smoothstep(.25,.5,pen);
    vec2 g=abs(mod(px/dpr,32.)-16.);float grid=smoothstep(15.2,15.8,max(g.x,g.y))*.055;
    vec3 paper=PAPER-grid*vec3(1.,.8,.6);vec3 lb=srgb(tone(back));paper=mix(paper,lb,sel);
    vec3 line=mix(INK,vec3(.80,.92,.92),sel);vec3 fill=mix(vec3(.957,.969,.961),lb*.86,sel);
    vec3 d=mix(paper,fill,cov*shade*.9);d=mix(d,line,hatch*shade*mix(1.,.5,sel));d=mix(d,line,max(w1*.72,w2)*done*mix(1.,.75,sel));
    d=mix(d,ACC,smoothstep(.03,.0,abs(pen))*cov*step(draw,.99)*max(w1,w2));
    col=mix(d,obj,m);
  }
  float ln=max((1.-smoothstep(1.4*dpr,2.4*dpr,abs(dw)))*step(.001,wipe)*step(wipe,.999),(1.-smoothstep(1.4*dpr,2.4*dpr,abs(dl)))*step(1.,loupe.z));
  gl_FragColor=vec4(mix(col,ACC,ln*(1.-sel)),1.);}`}));quad.frustumCulled=false;const fs=new T.Scene();fs.add(quad);const fc=new T.Camera();

  // ---------------------------------------------------------------- page → state
  const names=$$('section').map(s=>s.dataset.s);
  function size(){W=innerWidth;H=$('#stage').clientHeight||innerHeight;narrow=W<=760||H>W*1.1;const dpr=clamp(devicePixelRatio||1,W*H>2.2e6?1.2:1.5,W*H>2.2e6?1.25:W<=760?2:1.75)*quality;gl.setPixelRatio(dpr);gl.setSize(W,H,false);const w=Math.round(W*dpr),h=Math.round(H*dpr);real.setSize(w,h);gb.setSize(w,h);U.res.value.set(gl.domElement.width,gl.domElement.height);U.dpr.value=dpr;
    secs=$$('section').map(s=>({a:s.offsetTop,b:s.offsetTop+s.offsetHeight-innerHeight}));read();if(!now.lr)Object.assign(now,{lx:want.lx,ly:want.ly});}
  // pos = section index + how far through its hold; whole numbers + .5..1 is travel to the next one
  function read(){const y=scrollY;let i=secs.findIndex((s,j)=>y<(secs[j+1]?.a??1e9));i=Math.max(i,0);const s=secs[i],n=secs[i+1];want.pos=i+(y<=s.b||!n?.5*clamp((y-s.a)/Math.max(1,s.b-s.a)):.5+.5*clamp((y-s.b)/(n.a-s.b)));if(still.matches){const i2=Math.round(want.pos-.25);want.pos=clamp(i2,0,names.length-1)+.5}wake()}
  addEventListener('scroll',read,{passive:true});addEventListener('resize',size);still.addEventListener('change',read);
  const over=e=>e.target.closest?.('.intro,.block,header');
  addEventListener('pointermove',e=>{want.px=e.clientX/W-.5;want.py=e.clientY/H-.5;if(over(e)){home();return}lens(e)},{passive:true});addEventListener('pointerdown',e=>{if(!over(e))lens(e)},{passive:true});
  let held=false;function lens(e){held=true;want.lx=e.clientX;want.ly=e.clientY;wake()}function home(){held=false;wake()}
  document.addEventListener('pointerleave',home);

  const choose=id=>{sel=id;$$('.list button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===id));$('#partText').textContent=id?TEXT[id]:'Choose a part. It stays solid while everything else goes back to ink.';if(id)for(const p of ORDER)parts[p].m.forEach(m=>m.uniforms.sel.value=+GROUP[id].includes(p));want.sel=id?1:0;wake()};
  $$('.list button').forEach(b=>{b.setAttribute('aria-pressed','false');b.onclick=()=>choose(sel===b.dataset.p?null:b.dataset.p)});
  $('#f').oninput=e=>{const f=STOPS[e.target.value];$('#fOut').textContent='f/'+f;e.target.setAttribute('aria-valuetext','f/'+f);want.ap=.58*2/f;$('#fText').textContent=f<4?'Wide open, distant lights melt into big soft shapes.':f<11?'Part closed, the lights take the shape of the eight blades.':'Nearly shut, every light pulls back to a sharp point.';wake()};
  $$('[name=c]').forEach(r=>r.onchange=()=>{want.col.set(LEATHER[r.value][0]);want.bg.set(LEATHER[r.value][1]);wake()});
  $('#turn').oninput=e=>{want.turn=+e.target.value;wake()};
  let from=null;const dr=$('#drag');dr.addEventListener('pointerdown',e=>{if(e.target.closest('.block'))return;from=[e.clientX,want.turn];dr.setPointerCapture(e.pointerId)});dr.addEventListener('pointermove',e=>{if(!from)return;let t=from[1]+(e.clientX-from[0])*.45;t=((t+180)%360+360)%360-180;want.turn=t;if(Math.abs(now.turn-t)>180)now.turn+=now.turn<t?360:-360;$('#turn').value=t;wake()});for(const n of['pointerup','pointercancel'])dr.addEventListener(n,()=>from=null);
  $('#split').oninput=e=>{want.split=1-e.target.value/100;wake()};
  let armed=false;$('#shutter').onclick=()=>{if(shot||armed)return;armed=true;wake()};
  const close=()=>{$('#print').hidden=true;$('#shutter').focus()};$('#again').onclick=close;addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#print').hidden)close()});

  // two dry clicks and a small spring: the curtain opening and closing
  let ac;function click(){try{ac??=new AudioContext();const t=ac.currentTime,n=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate),d=n.getChannelData(0);for(const[o,g,k]of[[0,.9,260],[.085,.7,190]])for(let i=0,s=o*ac.sampleRate|0;s+i<d.length;i++)d[s+i]+=(Math.random()*2-1)*g*Math.exp(-i/k)+Math.sin(i*.09)*.35*g*Math.exp(-i/600);const b=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();b.buffer=n;f.type='bandpass';f.frequency.value=2300;f.Q.value=.6;v.gain.value=.55;b.connect(f).connect(v).connect(ac.destination);b.start(t)}catch(e){}}
  function photo(){const c=document.createElement('canvas');c.width=1600;c.height=1200;const x=c.getContext('2d'),s=gl.domElement,r=rect(POSE.shoot),px=s.width/W,rw=(r[2]-r[0])*W*px,rh=(r[3]-r[1])*H*px,w=Math.min(s.width,Math.max(rw,rh*4/3)),h=Math.min(s.height,w*.75),ww=h/.75,cx=(r[0]+r[2])/2*s.width,cy=(r[1]+r[3])/2*s.height;
    x.drawImage(s,clamp(cx-ww/2,0,s.width-ww),clamp(cy-h/2,0,s.height-h),ww,h,0,0,1600,1200);const u=c.toDataURL('image/jpeg',.92),f=$('#print');f.querySelector('img').src=u;f.querySelector('a').href=u;f.hidden=false;f.querySelector('a').focus({preventScroll:true})}

  // ---------------------------------------------------------------- state → picture
  const rect=p=>{if(narrow)return p.n;const r=[...p.r];if(p.side)r[0]=Math.max(r[0],480/W);if(p===POSE.leather)r[3]=Math.min(r[3],1-(W<=1180?232:160)/H);return r};
  let slow=0,last=0,running=false,exWas=-1,apWas=-1,turnWas=1e9;
  function wake(){if(!running&&ready){running=true;last=performance.now();requestAnimationFrame(tick)}}
  const tmp=V(),dir=V(),tgt=V();
  function proj(v){tmp.copy(v).project(cam);return[(tmp.x*.5+.5)*W,(.5-tmp.y*.5)*H]}
  function tick(t){const raw=t-last,dt=clamp(raw/1000,0,.1);if(!lock&&raw<400){slow=raw>30?slow+1:Math.max(0,slow-1);if(slow>24&&quality>.55){quality*=.82;slow=0;size()}}last=t;let busy=false;const k=r=>still.matches?1:1-Math.exp(-dt*r);
    const go=(n,r,eps)=>{const d=want[n]-now[n];if(Math.abs(d)<eps)now[n]=want[n];else{now[n]+=d*k(r);busy=true}};
    go('pos',9,2e-4);go('sel',10,.002);go('ap',12,2e-4);go('turn',12,.02);go('split',16,5e-4);
    if(!still.matches){go('px',5,.001);go('py',5,.001)}
    if(want.draw>now.draw){now.draw=still.matches?1:Math.min(1,now.draw+dt/1.9);busy=true}
    for(const c of['col','bg']){const d=Math.abs(want[c].r-now[c].r)+Math.abs(want[c].g-now[c].g)+Math.abs(want[c].b-now[c].b);if(d>.002){now[c].lerp(want[c],k(8));busy=true}else now[c].copy(want[c])}
    const i=Math.min(names.length-1,Math.floor(now.pos)),fr=now.pos-i,hold=clamp(fr*2),go2=names[i+1]?ease((fr-.5)*2):0,A=POSE[names[i]],B=POSE[names[Math.min(i+1,names.length-1)]],at=n=>{const j=names.indexOf(n);return i===j?1-go2:i===j-1?go2:0},hd=n=>{const j=names.indexOf(n);return now.pos>=j+.5?1:i===j?hold:0};
    const L=(a,b)=>mix(a,b,go2),ra=rect(A),rb=rect(B),r=ra.map((v,j)=>L(v,rb[j])),box=[L(A.box[0],B.box[0]),L(A.box[1],B.box[1])],D=L(A.d,B.d);
    const swing=at('wipe')*mix(9,0,ease(hold*(names[i]=='wipe')+(i>1))),az=(L(A.az,B.az)+swing+(at('hero')+at('shoot'))*now.px*7+at('lens')*now.px*10)*Math.PI/180,el=(L(A.el,B.el)-at('lens')*now.py*8)*Math.PI/180;
    tgt.set(L(A.t[0],B.t[0]),L(A.t[1],B.t[1]),L(A.t[2],B.t[2]));dir.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));cam.position.copy(tgt).addScaledVector(dir,D);cam.lookAt(tgt);
    const rw=(r[2]-r[0])*W,rh=(r[3]-r[1])*H,s=Math.min(rw/box[0],rh/box[1]);cam.aspect=W/H;cam.fov=2*Math.atan(H/s/2/D)*180/Math.PI;cam.near=D-14;cam.far=D+40;cam.setViewOffset(W,H,(.5-(r[0]+r[2])/2)*W,(.5-(r[1]+r[3])/2)*H,W,H);cam.updateMatrixWorld();
    // parts leave in order and return in order
    const e=names[i]=='wipe'?0:names[i]=='parts'?(fr<.5?ease(hold*2.4):1-ease((fr-.5)*2.6)):0;
    const off=ease(at('lens')*1.25);if(e+off*10!==exWas){exWas=e+off*10;ORDER.forEach((p,j)=>{const u=ease(clamp(e*1.5-(j%6)*.1)),x=EX[p];const o=LENS.has(p)?0:off;parts[p].a.position.set(x[0]*u,x[1]*u-o*9,x[2]*u-o*3);parts[p].a.visible=parts[p].b.visible=o<.999;parts[p].b.position.copy(parts[p].a.position)});contact.material.opacity=1-clamp(e*4+off*3);cast.material.opacity=.34*(1-clamp(e*4+off*3));gl.shadowMap.needsUpdate=true}
    const tn=now.turn*Math.PI/180*(at('leather'));if(tn!==turnWas){turnWas=tn;turnable.rotation.y=turn2.rotation.y=tn;gl.shadowMap.needsUpdate=true}
    if(armed){busy=true;if(Math.abs(want.pos-now.pos)<.01){armed=false;shot=t;click()}}
    let ap=mix(.42,now.ap,at('lens'));
    if(shot){const q=t-shot;ap=mix(ap,.07,clamp(q/90)*(q<260?1:clamp(1-(q-260)/200)));busy=true;if(!still.matches)$('#flash').style.opacity=q<90?0:clamp(1-(q-90)/420)*.9;if(q>520){shot=0;$('#flash').style.opacity=0;want.snap=true}}
    if(ap!==apWas){apWas=ap;iris(ap)}
    M.lea.color.copy(now.col);
    // loupe rests on the lens until a pointer takes it
    if(!held){const q=proj(V(.3,-.28,2.9));want.lx=q[0];want.ly=q[1]}
    if(!held&&!now.lr){now.lx=want.lx;now.ly=want.ly}
    go('lx',14,.3);go('ly',14,.3);const full=1.35*s;now.lr=full*at('hero')*clamp(1-hold*1.4*(names[i]=='hero'))*ease(clamp(now.draw*3-2));
    const wipe=names[i]=='hero'?0:names[i]=='wipe'?ease(clamp(hold*1.15))*(fr<.5?1:1)||0:names[i]=='leather'?mix(1,now.split,go2):names[i]=='shoot'?now.split:1;
    U.wipe.value=wipe;U.draw.value=now.draw;U.sel.value=now.sel*at('parts')*clamp(e*3-1);U.bok.value=at('lens');U.ap.value=clamp((now.ap-.0725)/(.58-.0725));
    const pr=U.dpr.value;U.loupe.value.set(now.lx*pr,(H-now.ly)*pr,now.lr*pr);U.floorY.value=1-proj(V(0,-1.8,-6))[1]/H;
    const needInk=wipe<1||U.sel.value>.001,needReal=wipe>0||now.lr>1;
    if(needReal){gl.setRenderTarget(real);gl.render(scene,cam)}if(needInk){gl.setRenderTarget(gb);gl.render(ink,cam)}gl.setRenderTarget(null);gl.render(fs,fc);
    if(want.snap){want.snap=false;photo()}
    dims(at('hero')*clamp(1-hold*3*(names[i]=='hero'))*clamp(now.draw*4-3));
    if(busy||now.pos!==want.pos)requestAnimationFrame(tick);else running=false}
  const dv=$('#dims'),pth=(a,b,c,d)=>`M${a}L${b}M${c}L${d}`;
  function dims(o){dv.style.opacity=o;if(o<=0)return;const z=.85,a=proj(V(-3.5,-1.8,z)),b=proj(V(3.5,-1.8,z)),a2=proj(V(-3.5,-2.35,z)),b2=proj(V(3.5,-2.35,z)),a3=proj(V(-3.5,-2.5,z)),b3=proj(V(3.5,-2.5,z));
    $('#dw').setAttribute('d',`M${a}L${a3}M${b}L${b3}M${a2}L${b2}`);let m=[(a2[0]*.3+b2[0]*.7),(a2[1]*.3+b2[1]*.7)],an=Math.atan2(b2[1]-a2[1],b2[0]-a2[0])*57.3;$('#tw').setAttribute('transform',`translate(${m[0]} ${m[1]+20}) rotate(${an})`);
    const c=proj(V(3.6,-1.8,0)),d=proj(V(3.6,2.05,0)),c2=proj(V(4.35,-1.8,0)),d2=proj(V(4.35,2.05,0)),c3=proj(V(4.5,-1.8,0)),d3=proj(V(4.5,2.05,0));$('#dh').setAttribute('d',`M${c}L${c3}M${d}L${d3}M${c2}L${d2}`);$('#th').setAttribute('transform',`translate(${mix(c2[0],d2[0],.27)-8} ${mix(c2[1],d2[1],.27)}) rotate(-90)`)}
  iris(.42);size();now.pos=want.pos;gl.compile(scene,cam);ready=true;$('#load').hidden=true;document.documentElement.classList.add('ready');wake();
  document.fonts?.ready.then(size);
  addEventListener('load',()=>{const h=location.hash&&$(location.hash);if(h)h.scrollIntoView({behavior:'instant'})});
}
