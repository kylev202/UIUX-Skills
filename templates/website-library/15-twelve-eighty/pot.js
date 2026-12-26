/* The pot: one WebGL2 canvas, no library. Pot.create(canvas, { tex }) gives { draw(scene, W, H), paint(which, fn) }.
   A scene is plain numbers, so the page and the film draw the same thing:
   x y      where the middle of the pot is, in pixels        r       pixels for one unit (the widest part is about 2 units across)
   pitch    how far we look down, in radians                 form    [jar, bowl, cup] weights
   turn     how far the wheel has turned (1 = once round)    smear   blur along the turn, as a slow shutter would see it
   paint    0..1 brushwork laid on    coat  0..1 white glaze poured over    blue  0..1 fired    heat  degrees    light  room light 0..1
   word 0..1 the headline written on the shoulder, wordAt how far it has turned with the pot (see words())
   own      0 river painting, 1 the visitor's    crack 0..1 fine crackle    room  [r,g,b] colour reflected from around it    wheel 0..1 */
(function (root) {
  const TAU = Math.PI * 2, SEG = 144, OUT = 96, IN = 26, mix = (a, b, t) => a + (b - a) * t;
  const FORMS = [
    [[.50, 1.27], [.52, 1.23], [.475, 1.15], [.50, 1.07], [.72, .95], [.93, .70], [1.01, .36], [1.0, .04], [.92, -.34], [.77, -.70], [.63, -.96], [.575, -1.08], [.59, -1.15]],
    [[1.32, .52], [1.33, .48], [1.31, .40], [1.27, .28], [1.19, .10], [1.06, -.08], [.88, -.25], [.70, -.37], [.56, -.44], [.51, -.49], [.50, -.55], [.51, -.60], [.52, -.63]],
    [[.72, .86], [.735, .83], [.72, .76], [.71, .62], [.71, .42], [.71, .20], [.71, -.04], [.70, -.28], [.68, -.48], [.62, -.64], [.53, -.72], [.50, -.76], [.51, -.80]]];
  function profile(w) {     // blended, smoothed, then spaced evenly along its length
    const p = FORMS[0].map((_, i) => [0, 1].map((k) => FORMS.reduce((a, f, j) => a + f[i][k] * w[j], 0))), c = [];
    for (let i = 0; i < p.length - 1; i++) { const q = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]]; for (let j = 0; j < 16; j++) { const t = j / 16; c.push([0, 1].map((k) => .5 * (2 * q[1][k] + (q[2][k] - q[0][k]) * t + (2 * q[0][k] - 5 * q[1][k] + 4 * q[2][k] - q[3][k]) * t * t + (3 * q[1][k] - q[0][k] - 3 * q[2][k] + q[3][k]) * t ** 3))); } } c.push(p[p.length - 1]);
    const L = [0]; for (let i = 1; i < c.length; i++) L.push(L[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); const len = L[L.length - 1], o = []; let i = 0;
    for (let k = 0; k <= OUT; k++) { const d = len * k / OUT; while (i < L.length - 2 && L[i + 1] < d) i++; const t = (d - L[i]) / (L[i + 1] - L[i] || 1); o.push([mix(c[i][0], c[i + 1][0], t), mix(c[i][1], c[i + 1][1], t)]); } return { o, len };
  }
  const VS = `#version 300 es
  layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform vec2 size, mid; uniform float r, pitch; out vec3 N, P, O; out vec2 uv; flat out int kind;
  void main(){ float c=cos(a.x*6.2831853), s=sin(a.x*6.2831853), cp=cos(pitch), sp=sin(pitch); vec3 p=vec3(s*a.y,a.z,c*a.y), n=vec3(s*b.x,b.y,c*b.x); O=p;
    p=vec3(p.x,p.y*cp-p.z*sp,p.y*sp+p.z*cp); n=vec3(n.x,n.y*cp-n.z*sp,n.y*sp+n.z*cp); N=n; P=p; uv=vec2(a.x,a.w); kind=int(b.z+.5);
    float k=1./(1.-p.z/8.5); vec2 q=(mid+vec2(p.x,-p.y)*r*k)/size*2.-1.; gl_Position=vec4(q.x,-q.y,-p.z/12.,1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec3 N,P,O; in vec2 uv; flat in int kind; out vec4 col;
  uniform sampler2D river, mine, words; uniform float word, wordAt, kind0, turn, smear, laid, coat, blue, heat, light, own, crack, wheel; uniform vec3 room;
  float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
  float fb(vec2 p){ return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15; }
  vec2 h2(vec2 p){ return vec2(h1(p),h1(p+17.7)); }
  float ink(vec2 q,float l){ return mix(texture(river,q,l).a,texture(mine,q,l).a,own); }
  float box(vec2 p,vec2 c,vec2 s,float e){ vec2 d=abs(p-c)-s; return smoothstep(e,-e,max(d.x,d.y)); }
  // the studio: a tall window to the left, a thin strip to the right, soft light above
  vec3 env(vec3 d){ vec3 c=mix(room*.35,room*.95,smoothstep(-.6,.9,d.y)); vec2 p=vec2(atan(d.x,d.z),asin(clamp(d.y,-1.,1.)));
    float w=box(p,vec2(-1.02,.42),vec2(.30,.50),.05)*(1.-.75*box(p,vec2(-1.02,.42),vec2(.012,.6),.01))*(1.-.75*box(p,vec2(-1.02,.50),vec2(.4,.012),.01));
    c+=vec3(1.,.98,.95)*(w*5.5+box(p,vec2(1.32,.12),vec2(.055,.85),.05)*2.6+smoothstep(.75,1.,d.y)*1.2); return c; }
  vec3 body(float t){ // colour of something at t degrees, by eye
    float x=clamp((t-450.)/830.,0.,1.); return vec3(1.35*pow(x,1.5), .95*pow(x,4.2), .62*pow(x,8.5))*(.55+1.15*x); }
  void main(){
    vec3 n=normalize(N), V=normalize(vec3(0.,0.,8.5)-P); if(dot(n,V)<0.) n=-n; vec2 q=vec2(uv.x+turn,uv.y); vec3 c; float gloss=0.; vec3 hot=body(heat);
    float key=max(0.,dot(n,normalize(vec3(-.62,.55,.56)))), wrap=max(0.,(dot(n,normalize(vec3(-.55,.42,.72)))+.35)/1.35), back=max(0.,dot(n,normalize(vec3(.9,.1,-.1))));
    vec3 lit=vec3(1.,.985,.96)*(key*.55+wrap*.62)+room*(.34+.22*n.y)+room*back*.35;
    if(kind==2){ // wheel head
      float rr=length(O.xz), g=.5+.5*sin(rr*150.)*.35; c=vec3(.16,.17,.18)*(.8+.4*g)*lit; c*=mix(.22,1.,smoothstep(.45,1.15,rr)); c+=env(reflect(-V,n))*.05*light; c=c*light+hot*.42; col=vec4(pow(1.-exp(-c*1.25),vec3(1./2.2)),1.)*wheel*smoothstep(-1.85,-1.38,O.y+kind0); return; }
    vec2 cell=vec2(q.x*6.2831853,uv.y*2.95); float gr=fb(cell*26.);
    if(kind==1){ vec3 w=mix(vec3(.60,.52,.48),vec3(.80,.85,.90),max(blue,coat)); c=w*lit*light*mix(.75,.10,smoothstep(0.,.55,uv.y)); c+=hot*1.15; col=vec4(pow(1.-exp(-c*1.25),vec3(1./2.2)),1.); return; }
    float d; if(smear>.0005){ d=0.; float j=h1(gl_FragCoord.xy); for(int i=0;i<14;i++) d+=ink(q+vec2((float(i)+j-7.)/14.*smear,0.),1.); d/=14.; } else { vec2 dx=dFdx(uv),dy=dFdy(uv); d=mix(textureGrad(river,q,dx,dy).a,textureGrad(mine,q,dx,dy).a,own); }
    float halo=ink(q,4.5), wrote=0.;
    // the brush goes round and down
    if(word>.001){ // the headline: same brush, same cobalt, so it is buried and fired like the rest
      vec2 w=vec2((fract(uv.x+.5-wordAt)-.5)/.40+.5,(uv.y-.187)/.285); if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){ vec2 k=vec2(1./.40,1./.285); float at=(floor(w.y*2.)+w.x)*.5, up=1.-smoothstep(word*1.05-.03,word*1.05,at+gr*.012); wrote=textureGrad(words,w,dFdx(uv)*k,dFdy(uv)*k).a*up; } }
    float path=(uv.y*6.+fract(q.x))/7., on=1.-smoothstep(laid*1.06-.05,laid*1.06,path+gr*.03); d*=on; halo*=on; d=max(d,wrote*.97);
    d*=.72+.55*gr;                                              // cobalt settles unevenly
    // clay with throwing rings
    float ringN=sin(uv.y*210.+sin(uv.y*37.)*3.)*.5+.5; vec3 clay=vec3(.60,.515,.475)*(.90+.12*ringN)*(.93+.14*fb(cell*vec2(9.,60.)))*(1.-.10*step(.93,h1(floor(cell*190.))));
    vec3 raw=clay*exp(-d*vec3(2.35,2.30,2.12));
    // poured white coat, running down in tongues
    float edge=coat*1.32-.12+(fb(vec2(q.x*22.,1.))-.5)*.24*smoothstep(0.,.2,coat)*(1.-smoothstep(.85,1.,coat)), cov=smoothstep(edge+.006,edge-.006,uv.y), lipE=smoothstep(.035,0.,abs(uv.y-edge+.018))*cov*step(coat,.97);
    vec3 flour=vec3(.88,.885,.875)*(.965+.05*fb(cell*40.))*(1.-d*.055); raw=mix(raw,flour,cov); 
    // fired: white glass over cobalt. Thin is bright, thick is nearly black
    float k=pow(d,1.3)*1.85+halo*.10; vec3 fired=vec3(.985,.995,1.)*exp(-k*vec3(4.1,2.75,.80)); fired=mix(fired,vec3(.008,.02,.15),smoothstep(.80,1.12,d)*.6);
    float front=smoothstep(0.,.22,blue*1.24-(1.-uv.y)*.7-gr*.3), f=front;
    if(crack>.001){ vec2 g=cell*8.5+vec2(fb(cell*5.),fb(cell*5.+4.))*1.3, ip=floor(g), fp=fract(g); float a1=9.,a2=9.; vec2 id; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y); vec2 e=o+h2(ip+o)-fp; float l=length(e); if(l<a1){a2=a1;a1=l;id=ip+o;}else if(l<a2)a2=l; } float ln=smoothstep(.030,.004,a2-a1)*smoothstep(0.,.08,crack-h1(id+3.)); fired*=1.-ln*vec3(.20,.17,.12)*f; }
    vec3 al=mix(raw,fired,f); gloss=f; c=al*mix(lit,lit*1.12+.05,f)*light; 
    float nv=max(0.,dot(n,V)); vec3 nn=normalize(n+vec3(vn(cell*3.)-.5,vn(cell*3.+9.)-.5,0.)*.018); vec3 R=reflect(-V,nn); float F=.045+.80*pow(1.-nv,5.);
    c+=env(R)*F*gloss*light*(1.25-1.15*wrote); c+=lipE*.05*light; c+=al*(1.-gloss)*pow(1.-nv,3.)*room*.25*light;
    // heat: the whole body glows; cobalt glows a little more; edges a little less
    float g0=mix(1.10,.40,pow(1.-nv,1.5))*(.84+.24*uv.y)*(1.+d*.10*(1.-f)-d*.42*f)*(.96+.08*gr); c+=hot*g0*1.15;
    c=1.-exp(-c*mix(1.25,2.05,f)); col=vec4(pow(c,vec3(1./2.2)),1.);
  }`;
  function create(canvas, { tex = 4096, anti = true } = {}) {
    const gl = canvas.getContext('webgl2', { antialias: anti, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    const U = {}; for (const n of ['size', 'mid', 'r', 'pitch', 'river', 'mine', 'words', 'word', 'wordAt', 'turn', 'smear', 'laid', 'coat', 'blue', 'heat', 'light', 'own', 'crack', 'wheel', 'room', 'kind0']) U[n] = gl.getUniformLocation(pr, n);
    tex = Math.min(tex, gl.getParameter(gl.MAX_TEXTURE_SIZE)); const max = gl.getExtension('EXT_texture_filter_anisotropic');
    const T = {}; ['river', 'mine', 'words'].forEach((n, i) => { const t = T[n] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (max) gl.texParameterf(gl.TEXTURE_2D, max.TEXTURE_MAX_ANISOTROPY_EXT, 4); gl.uniform1i(U[n], i); });
    const cv = document.createElement('canvas'), vb = gl.createBuffer(), ib = gl.createBuffer(); let key = '', count = 0, foot = 0;
    gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
    function build(w) {
      const { o, len } = profile(w), rows = [];                                   // u, radius, y, v | normal r, normal y, kind
      const add = (list, kind, vOf, flip) => list.forEach((p, i) => { const a = list[Math.max(0, i - 1)], b = list[Math.min(list.length - 1, i + 1)], dr = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dr, dy) || 1; rows.push([p[0], p[1], vOf(i), -dy / d * flip, dr / d * flip, kind, i === 0]); });
      add(o, 0, (i) => i / OUT, 1); const inn = []; for (let i = 0; i <= IN; i++) { const q = o[Math.min(OUT, Math.round(i * OUT * .8 / IN))], e = Math.min(1, i / 3); inn.push([Math.max(.02, q[0] - .055 * Math.sin(e * Math.PI / 2)), q[1] + (i ? .0 : 0) + .02 * Math.sin(e * Math.PI)]); } add(inn, 1, (i) => i / IN, -1);
      const y = o[OUT][1]; foot = -1.15 - y; add([[.02, y - .005], [1.28, y - .005], [1.31, y - .02]], 2, () => 0, -1); add([[1.32, y - .03], [1.32, y - .15], [1.28, y - .18]], 2, () => 0, 1); add([[1.28, y - .18], [.24, y - .22]], 2, () => 0, 1); add([[.2, y - .2], [.2, y - 5]], 2, () => 0, 1);
      const v = new Float32Array(rows.length * (SEG + 1) * 8), ix = []; rows.forEach((p, j) => { for (let i = 0; i <= SEG; i++) v.set([i / SEG + .5, p[0], p[1], p[2], p[3], p[4], p[5], 0], (j * (SEG + 1) + i) * 8); if (j && !p[6]) for (let i = 0; i < SEG; i++) { const a = (j - 1) * (SEG + 1) + i, b = a + SEG + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } });
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix), gl.DYNAMIC_DRAW); count = ix.length;
      return len;
    }
    return { gl,
      words(lines, font = 'Fondamento') { const c = document.createElement('canvas'), W = c.width = 2048, H = c.height = 760, g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; lines.forEach((l, i) => { let s = 372; g.font = `${s}px ${font}`; s *= Math.min(1, (i ? 1690 : 1760) / g.measureText(l).width); g.font = `${s}px ${font}`; g.fillText(l, W / 2, H * (i + .5) / lines.length + s * .27); g.lineWidth = s * .018; g.lineJoin = 'round'; g.strokeText(l, W / 2, H * (i + .5) / lines.length + s * .27); });
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T.words); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); },
      paint(which, fn, form = [1, 0, 0]) { const aspect = (tex / 2 / profile(form).len) / (tex / TAU); cv.width = tex; cv.height = tex / 2; fn(cv, aspect); const i = which === 'river' ? 0 : 1; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[which]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); },
      draw(s, W, H) { const f = s.form || [1, 0, 0], k = f.map((x) => x.toFixed(3)).join(); if (k !== key) { key = k; build(f); }
        gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform2f(U.size, W, H); gl.uniform2f(U.mid, s.x, s.y); gl.uniform1f(U.kind0, foot); gl.uniform3fv(U.room, s.room || [.5, .55, .7]);
        const v = { r: s.r, pitch: s.pitch ?? .12, turn: s.turn || 0, smear: s.smear || 0, laid: s.paint ?? 1, coat: s.coat ?? 1, blue: s.blue ?? 1, heat: s.heat ?? 20, light: s.light ?? 1, own: s.own || 0, word: s.word || 0, wordAt: s.wordAt || 0, crack: s.crack || 0, wheel: s.wheel ?? 1 }; for (const n in v) gl.uniform1f(U[n], v[n]); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0); } };
  }
  root.Pot = { create, FORMS, profile };
})(window);
