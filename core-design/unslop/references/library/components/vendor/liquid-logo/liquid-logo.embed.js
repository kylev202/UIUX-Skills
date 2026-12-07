/*
  liquid-logo embed: runs Alan Ang's liquid-logo shader (MIT, see LICENSE.txt) on any canvas with your own logo.
  The fragment shader and presets below are copied unchanged from upstream/ (collidingScopes/liquid-logo @ c733c38).
  The runner around them (sizing, visibility pause, reduced motion) is ours, MIT.

  Usage:
    <canvas id="logo" width="640" height="640" aria-label="Acme logo" role="img"></canvas>
    <script src="liquid-logo.embed.js"></script>
    <script>liquidLogo(document.getElementById('logo'), { src: 'logo.png', preset: 'Glow' });</script>

  The logo must be a PNG with a transparent background: the effect only fills the opaque shape.
  Options: src, preset (one of liquidLogo.presets), overrides {speed, scale, ...}, maxSize (texture px, default 1024).
  Reduced motion renders one still frame. Pauses when off-screen or the tab is hidden.
*/
(function () {
  const FRAG = "precision highp float;\n\nuniform vec2 u_resolution;\nuniform float u_time;\n\n// UI Parameters\nuniform float u_speed;\nuniform float u_iterations;\nuniform float u_scale;\nuniform float u_dotFactor;\nuniform float u_vOffset;\nuniform float u_intensityFactor;\nuniform float u_expFactor;\nuniform vec3 u_colorFactors;\nuniform float u_colorShift;\nuniform float u_dotMultiplier;\nuniform float u_noiseIntensity;\n\n// Logo Parameters\nuniform sampler2D u_logoTexture;\nuniform float u_logoOpacity;\nuniform float u_logoScale;\nuniform float u_logoAspectRatio;\nuniform float u_logoInteractStrength;\nuniform int u_logoBlendMode;  // 0=Normal, 1=Multiply, 2=Screen, 3=Overlay\n\n// Pseudo-random function for noise generation\nfloat random(vec2 st) {\n    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);\n}\n\n// 3D Simplex noise functions\nvec3 mod289(vec3 x) {\n    return x - floor(x * (1.0 / 289.0)) * 289.0;\n}\n\nvec4 mod289(vec4 x) {\n    return x - floor(x * (1.0 / 289.0)) * 289.0;\n}\n\nvec4 permute(vec4 x) {\n    return mod289(((x*34.0)+1.0)*x);\n}\n\nvec4 taylorInvSqrt(vec4 r) {\n    return 1.79284291400159 - 0.85373472095314 * r;\n}\n\nfloat snoise(vec3 v) {\n    const vec2 C = vec2(1.0/6.0, 1.0/3.0);\n    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);\n\n    // First corner\n    vec3 i  = floor(v + dot(v, C.yyy));\n    vec3 x0 = v - i + dot(i, C.xxx);\n\n    // Other corners\n    vec3 g = step(x0.yzx, x0.xyz);\n    vec3 l = 1.0 - g;\n    vec3 i1 = min(g.xyz, l.zxy);\n    vec3 i2 = max(g.xyz, l.zxy);\n\n    //   x0 = x0 - 0.0 + 0.0 * C.xxx;\n    //   x1 = x0 - i1  + 1.0 * C.xxx;\n    //   x2 = x0 - i2  + 2.0 * C.xxx;\n    //   x3 = x0 - 1.0 + 3.0 * C.xxx;\n    vec3 x1 = x0 - i1 + C.xxx;\n    vec3 x2 = x0 - i2 + C.yyy; // 2.0*C.x = 1/3 = C.y\n    vec3 x3 = x0 - D.yyy;      // -1.0+3.0*C.x = -0.5 = -D.y\n\n    // Permutations\n    i = mod289(i);\n    vec4 p = permute(permute(permute(\n              i.z + vec4(0.0, i1.z, i2.z, 1.0))\n            + i.y + vec4(0.0, i1.y, i2.y, 1.0))\n            + i.x + vec4(0.0, i1.x, i2.x, 1.0));\n\n    // Gradients: 7x7 points over a square, mapped onto an octahedron.\n    // The ring size 17*17 = 289 is close to a multiple of 49 (49*6 = 294)\n    float n_ = 0.142857142857; // 1.0/7.0\n    vec3 ns = n_ * D.wyz - D.xzx;\n\n    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);  //  mod(p,7*7)\n\n    vec4 x_ = floor(j * ns.z);\n    vec4 y_ = floor(j - 7.0 * x_);    // mod(j,N)\n\n    vec4 x = x_ *ns.x + ns.yyyy;\n    vec4 y = y_ *ns.x + ns.yyyy;\n    vec4 h = 1.0 - abs(x) - abs(y);\n\n    vec4 b0 = vec4(x.xy, y.xy);\n    vec4 b1 = vec4(x.zw, y.zw);\n\n    //vec4 s0 = vec4(lessThan(b0,0.0))*2.0 - 1.0;\n    //vec4 s1 = vec4(lessThan(b1,0.0))*2.0 - 1.0;\n    vec4 s0 = floor(b0)*2.0 + 1.0;\n    vec4 s1 = floor(b1)*2.0 + 1.0;\n    vec4 sh = -step(h, vec4(0.0));\n\n    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;\n    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;\n\n    vec3 p0 = vec3(a0.xy, h.x);\n    vec3 p1 = vec3(a0.zw, h.y);\n    vec3 p2 = vec3(a1.xy, h.z);\n    vec3 p3 = vec3(a1.zw, h.w);\n\n    // Normalise gradients\n    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));\n    p0 *= norm.x;\n    p1 *= norm.y;\n    p2 *= norm.z;\n    p3 *= norm.w;\n\n    // Mix final noise value\n    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);\n    m = m * m;\n    return 42.0 * dot(m*m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));\n}\n\n// Edge detection for logo interaction\nfloat detectEdges(vec2 uv, float threshold) {\n    float dx = 1.0 / u_resolution.x;\n    float dy = 1.0 / u_resolution.y;\n    \n    vec4 center = texture2D(u_logoTexture, uv);\n    vec4 left = texture2D(u_logoTexture, uv - vec2(dx, 0.0));\n    vec4 right = texture2D(u_logoTexture, uv + vec2(dx, 0.0));\n    vec4 top = texture2D(u_logoTexture, uv - vec2(0.0, dy));\n    vec4 bottom = texture2D(u_logoTexture, uv + vec2(0.0, dy));\n    \n    // Calculate difference between neighboring pixels\n    float diff = length(center - left) + length(center - right) + \n                length(center - top) + length(center - bottom);\n    \n    // Return edge intensity\n    return smoothstep(0.0, threshold, diff);\n}\n\n// Liquid metal effect enhancement\nvec4 liquidMetalEffect(vec4 color, float edge, float time) {\n    // Create a metallic highlight that moves with time\n    float highlight = pow(0.5 + 0.5 * sin(time * 0.0 + edge * 6.0), 8.0) * edge;\n    \n    // Apply a slight chromatic shift for more realistic metal\n    vec4 metallic = vec4(\n        color.r + highlight * 0.4,\n        color.g + highlight * 0.3,\n        color.b + highlight * 0.5,\n        color.a\n    );\n    \n    // Add a subtle ripple effect\n    float ripple = sin(edge * 15.0 + time) * 0.00;\n    metallic.rgb += ripple;\n    \n    return clamp(metallic, 0.0, 1.0);\n}\n\n// Various blend modes for combining logo with animation\nvec4 applyBlendMode(vec4 base, vec4 blend, int mode, float opacity) {\n    vec4 result;\n    \n    if (mode == 1) {\n        // Multiply\n        result = base * blend;\n    } else if (mode == 2) {\n        // Screen\n        result = 1.0 - (1.0 - base) * (1.0 - blend);\n    } else if (mode == 3) {\n        // Overlay\n        vec4 check = step(0.5, base);\n        result = mix(2.0 * base * blend, 1.0 - 2.0 * (1.0 - base) * (1.0 - blend), check);\n    } else {\n        // Normal\n        result = blend;\n    }\n    \n    // Apply opacity\n    return mix(base, result, opacity);\n}\n\n// Apply 3D simplex noise distortion to UV coordinates\nvec2 applyNoiseDistortion(vec2 uv, float time, float strength) {\n    // Sample noise at different frequencies and amplitudes\n    float noise1 = snoise(vec3(uv * 3.0, time * 0.1)) * 0.01 * strength;\n    float noise2 = snoise(vec3(uv * 7.0, time * 0.2 + 100.0)) * 0.005 * strength;\n    \n    // Combine noise samples\n    vec2 offset = vec2(\n        noise1 + noise2 * 0.5,\n        noise1 * 0.8 + noise2\n    );\n    \n    return uv + offset;\n}\n\nvoid main() {\n    vec2 r = u_resolution;\n    vec2 FC = gl_FragCoord.xy;\n    float time = u_time * u_speed;\n    \n    // Calculate UV coordinates for logo texture\n    vec2 uv = FC.xy / r;\n\n    // Center logo based on scale factor\n    vec2 logoUV = (uv - 0.5) / u_logoScale + 0.5;\n\n    // Fix vertical flip for texture\n    logoUV.y = 1.0 - logoUV.y;\n\n    // Sample logo texture with original coordinates to keep edges sharp\n    vec4 logoColor = texture2D(u_logoTexture, logoUV);\n    float logoAlpha = logoColor.a;\n    \n    // Check if we're inside the logo shape\n    bool insideLogo = logoAlpha > 0.1;\n    \n    // If not inside logo, set pixel to transparent black (no animation outside logo)\n    if (!insideLogo && logoUV.x >= 0.0 && logoUV.x <= 1.0 && logoUV.y >= 0.0 && logoUV.y <= 1.0) {\n        gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);\n        return;\n    }\n    \n    // Edge detection for interaction - use original coordinates to keep edges sharp\n    float edge = detectEdges(logoUV, 0.2) * u_logoInteractStrength;\n    \n    // Original pattern calculation\n    vec2 p = (FC.xy*2.0-r)/r.y;\n    vec2 l = vec2(0.0);\n    float dotP = dot(p, p);\n    l.x += abs(u_dotFactor-dotP) * u_dotMultiplier;\n    \n    // Modify pattern based on logo edges\n    float edgeInfluence = edge * 20.0;\n    vec2 v = p*(1.0-l.x)/u_scale;\n    \n    // Apply edge interaction to vector field\n    v += vec2(sin(edge * 10.0), cos(edge * 8.0)) * edgeInfluence;\n    \n    // Add more pronounced noise-based movement to the vector field inside the logo\n    // This noise will affect the shader pattern inside the logo without distorting the edges\n    float noiseIntensity = insideLogo ? u_noiseIntensity : 0.1; // Stronger effect inside the logo\n    float flowNoise = snoise(vec3(p * 2.0, time * 0.15)) * noiseIntensity;\n    v += vec2(flowNoise, flowNoise * 0.7);\n    \n    // Original animation logic\n    vec4 o = vec4(0.0);\n    for(float i = 0.0; i < 16.0; i++) {\n        if (i >= u_iterations) break;\n        float idx = i + 1.0;\n        \n        // Make animation flow around logo edges\n        vec2 offset = cos(v.yx*idx+vec2(0.0,idx)+time)/idx+u_vOffset;\n        if (logoAlpha > 0.1 && edge > 0.1) {\n            // Deflect flow around logo edges\n            offset *= 1.0 + edge * 4.0;\n        }\n        \n        v += offset;\n        o += (sin(vec4(v.x,v.y,v.y,v.x))+1.0)*abs(v.x-v.y)*u_intensityFactor;\n    }\n    \n    // Apply color shift if requested\n    if (u_colorShift > 0.0) {\n        o = o.wxyz * u_colorShift + o * (1.0 - u_colorShift);\n    }\n    \n    // Apply tanh function (implemented manually)\n    vec4 expPy = exp(p.y*vec4(u_colorFactors.x, u_colorFactors.y, u_colorFactors.z, 0.0));\n    float expLx = exp(-u_expFactor*l.x);\n    vec4 ratio = expPy*expLx/o;\n    \n    vec4 exp2x = exp(2.0 * ratio);\n    o = (exp2x - 1.0) / (exp2x + 1.0);\n    \n    // Add film grain\n    vec2 noiseCoord = FC / 1.5;\n    float noise = random(noiseCoord + time * 0.0004) * 0.12 - 0.075;\n    o = o + vec4(noise);\n    \n    // Apply liquid metal effect\n    o = liquidMetalEffect(o, edge, time);\n    \n    // Clamp values to avoid artifacts\n    o = clamp(o, 0.0, 1.0);\n    \n    // Final output\n    if (logoUV.x >= 0.0 && logoUV.x <= 1.0 && logoUV.y >= 0.0 && logoUV.y <= 1.0) {\n        if (insideLogo) {\n            // Inside logo shape - keep animation \n            // Blend the logo with animation for liquid metal look\n            vec4 finalColor = mix(o, vec4(o.rgb * 0.8 + 0.2, logoAlpha), 0.3);\n            \n            // Apply metallic highlights along edges\n            float highlight = pow(edge * 1.2, 4.0);\n            finalColor.rgb += highlight * vec3(0.6, 0.7, 0.8);\n            finalColor.a = min(finalColor.a + 0.4, 1.0); //increase alpha for all pixels\n            gl_FragColor = finalColor;\n        } else {\n            // Outside logo shape - transparent\n            //gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);\n            discard;\n        }\n    } else {\n        // Completely outside logo bounds\n        //gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);\n        discard;\n    }\n}";
  const VERT = 'attribute vec2 aVertexPosition; void main(){ gl_Position = vec4(aVertexPosition, 0.0, 1.0); }';
  const presets = {
    'Glow': {
        speed: 0.34,
        iterations: 15,
        scale: 3.11,
        dotFactor: 0.66,
        dotMultiplier: 0.36,
        vOffset: 6.0,
        intensityFactor: 0.1,
        expFactor: 1.8,
        noiseIntensity: 0.5,
        redFactor: 0.2,
        greenFactor: 0.0,
        blueFactor: -0.2,
        colorShift: 0.5,
        logoInteractStrength: 0.66,
    },
    'Wisp': {
        speed: 0.7,
        iterations: 11,
        scale: 0.112,
        dotFactor: 0.28,
        vOffset: 0.0,
        intensityFactor: 0.12,
        expFactor: 0.1,
        redFactor: 1.5,
        greenFactor: 1.1,
        blueFactor: 1.0,
        colorShift: 0.8,
        logoInteractStrength: 0.5,
    },
    'Smoke': {
        speed: 1.42,
        iterations: 6,
        scale: 0.17,
        dotFactor: 0.27,
        dotMultiplier: 0.0,
        vOffset: 4.8,
        intensityFactor: 0.16,
        expFactor: 4.9,
        redFactor: -0.4,
        greenFactor: -0.3,
        blueFactor: 0.1,
        colorShift: 0.0,
        logoInteractStrength: 0.25,
    },
    'Oil Slick': {
        speed: 0.67,
        iterations: 8,
        scale: 0.22,
        dotFactor: 0.15,
        dotMultiplier: 0.79,
        vOffset: 6.3,
        intensityFactor: 0.2,
        expFactor: 0.1,
        redFactor: -0.9,
        greenFactor: -1.9,
        blueFactor: -0.2,
        colorShift: 2.0,
        logoInteractStrength: 0.35,
    },
    'Chrome': {
        speed: 0.4,
        iterations: 15,
        scale: 3.12,
        dotFactor: 0.04,
        dotMultiplier: 0.21,
        vOffset: 5.1,
        intensityFactor: 0.07,
        expFactor: 0.2,
        redFactor: 1.1,
        greenFactor: 0.7,
        blueFactor: 0.9,
        colorShift: 0.9,
        logoInteractStrength: 0.4,
    },
    'Rainbow': {
        speed: 0.56,
        iterations: 11,
        scale: 1.2,
        dotFactor: 0.699,
        dotMultiplier: 0.56,
        vOffset: 6.1,
        intensityFactor: 0.258,
        expFactor: 3.0,
        redFactor: -0.2,
        greenFactor: 1.1,
        blueFactor: -1.7,
        colorShift: 0,
        logoInteractStrength: 0.38,
    },
    'Liquid': {
        speed: 0.33,
        iterations: 14,
        scale: 1.49,
        dotFactor: 0.03,
        dotMultiplier: 0.66,
        vOffset: 0.1,
        intensityFactor: 0.07,
        expFactor: 3.5,
        redFactor: -1.2,
        greenFactor: 0.6,
        blueFactor: 0.6,
        colorShift: 0.2,
        // Logo 
        logoInteractStrength: 0.39,
    },
    'Magic': {
        speed: 0.5,
        iterations: 5,
        scale: 1.05,
        dotFactor: 0.269,
        dotMultiplier: 0.79,
        vOffset: 6.5,
        intensityFactor: 0.315,
        expFactor: 4.0,
        noiseIntensity: 1.7,
        redFactor: -0.1,
        greenFactor: 1.9,
        blueFactor: 0.2,
        colorShift: 0.3,
        logoInteractStrength: 0.5,
    },
    'Dusk': {
        speed: 0.45,
        iterations: 15,
        scale: 2.8,
        dotFactor: 0.02,
        dotMultiplier: 0.56,
        vOffset: 6.1,
        intensityFactor: 0.2,
        expFactor: 0.5,
        redFactor: 1.9,
        greenFactor: 0.3,
        blueFactor: 0.4,
        colorShift: 0.9,
        logoInteractStrength: 0.52,
    },
    'Galaxy': {
        speed: 0.44,
        iterations: 8,
        scale: 2.63,
        dotFactor: 0.03,
        dotMultiplier: 0.61,
        vOffset: 0.0,
        intensityFactor: 0.37,
        expFactor: 0.5,
        redFactor: 1.0,
        greenFactor: -0.3,
        blueFactor: 1.6,
        colorShift: 0.1,
        logoInteractStrength: 0.1,
    },
};
  const DEFAULTS = { speed: 2.2, iterations: 13, scale: 0.05, dotFactor: 0.1, vOffset: 6.4, intensityFactor: 0.23, expFactor: 0.6,
    dotMultiplier: 0.3, noiseIntensity: 4.0, redFactor: 0, greenFactor: 0, blueFactor: 0, colorShift: 0,
    logoOpacity: 1, logoScale: 1, logoInteractStrength: 0.4 };

  function liquidLogo(canvas, opts = {}) {
    const p = Object.assign({}, DEFAULTS, presets[opts.preset] || {}, opts.overrides || {});
    const gl = canvas.getContext('webgl', { premultipliedAlpha: false, alpha: true });
    if (!gl) return null;
    const compile = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog); gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 1, 1, 1, -1, -1, 1, -1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aVertexPosition'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(prog, n);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let tex = null, aspect = 1, raf = 0, visible = true, t0 = performance.now();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    function draw(now) {
      raf = 0;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U('u_resolution'), canvas.width, canvas.height);
      gl.uniform1f(U('u_time'), reduce ? 4000 / 1000 : (now - t0) / 1000);
      ['speed','iterations','scale','dotFactor','vOffset','intensityFactor','expFactor','colorShift','dotMultiplier','noiseIntensity']
        .forEach(k => gl.uniform1f(U('u_' + k), p[k]));
      gl.uniform3f(U('u_colorFactors'), p.redFactor, p.greenFactor, p.blueFactor);
      if (tex) {
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U('u_logoTexture'), 0);
        gl.uniform1f(U('u_logoOpacity'), p.logoOpacity); gl.uniform1f(U('u_logoScale'), p.logoScale);
        gl.uniform1f(U('u_logoAspectRatio'), aspect); gl.uniform1f(U('u_logoInteractStrength'), p.logoInteractStrength);
        gl.uniform1i(U('u_logoBlendMode'), 0);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduce && visible && !document.hidden) raf = requestAnimationFrame(draw);
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };

    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => {
      // centre the logo in a square texture, as upstream does
      const max = opts.maxSize || 1024; aspect = img.width / img.height;
      const w = aspect >= 1 ? Math.min(img.width, max) : Math.round(Math.min(img.height, max) * aspect);
      const h = aspect >= 1 ? Math.round(w / aspect) : Math.min(img.height, max);
      const s = Math.ceil(Math.max(w, h) / 4) * 4;
      const c = document.createElement('canvas'); c.width = c.height = s;
      c.getContext('2d').drawImage(img, (s - w) / 2, (s - h) / 2, w, h);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      kick();
    };
    img.src = opts.src;

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
    return { set(overrides) { Object.assign(p, overrides); kick(); }, stop() { cancelAnimationFrame(raf); visible = false; } };
  }
  liquidLogo.presets = presets;
  window.liquidLogo = liquidLogo;
})();
