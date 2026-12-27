// The card table: a small WebGL renderer with no dependencies.
// It draws the shuffle, the deal and the flips as thin sheets that can bend.
// It is only for show. The cards themselves are chosen in app.js with crypto.getRandomValues.
(function () {
  'use strict';

  const N = 78;            // every card in the deck is drawn
  const H = 600 / 350;     // card height, when the width is 1
  const THICK = 0.0042;    // thickness of one card
  const CAMERA = 6.5;      // distance from the table, in card widths
  const REST_TILT = 0.34;
  const PLAY_TILT = 0.98;

  const clamp = t => Math.min(1, Math.max(0, t));
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const outCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const lerp = (a, b, t) => a + (b - a) * t;
  const phase = (t, start, length) => (t - start) / length;

  const VERTEX = `#version 300 es
  in vec3 a;                       // x, y, edge (0 face, 1 upper rim, 2 lower rim)
  uniform vec4 uPlace;             // x, y, z, scale
  uniform vec4 uTurn;              // turn over (y axis), spin (z axis), pivot side, view tilt
  uniform vec2 uBend;              // starting angle, curvature
  uniform vec4 uView;              // centre x, centre y, canvas width, canvas height (px)
  uniform float uUnit;             // px per card width
  out vec2 vUv; out vec3 vN; out vec3 vP; out float vEdge;
  void main() {
    float side = uTurn.z, k = uBend.y, b = uBend.x;
    if (abs(k) < 1e-4) k = 1e-4;
    float u = side == 0. ? a.x : .5 - side * a.x;
    float th = b + k * u;
    float X = (sin(th) - sin(b)) / k, Z = (cos(b) - cos(th)) / k;
    vec3 n;
    if (side == 0.) n = vec3(-sin(th), 0., cos(th));
    else { X = side * (.5 - X); n = vec3(side * sin(th), 0., cos(th)); }
    vec3 p = vec3(X, a.y, Z);
    if (a.z > 1.5) p -= n * ${THICK};
    float c = cos(uTurn.x), s = sin(uTurn.x);
    p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
    n = vec3(c * n.x + s * n.z, n.y, -s * n.x + c * n.z);
    c = cos(uTurn.y); s = sin(uTurn.y);
    p.xy = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
    n.xy = vec2(c * n.x - s * n.y, s * n.x + c * n.y);
    p = p * uPlace.w + uPlace.xyz;
    vUv = vec2(a.x + .5, .5 - a.y / ${H.toFixed(6)});
    vN = n; vP = p; vEdge = a.z > .5 ? 1. : 0.;
    c = cos(uTurn.w); s = sin(uTurn.w);
    vec3 q = vec3(p.x, p.y * c + p.z * s, -p.y * s + p.z * c);
    float D = ${CAMERA.toFixed(2)}, w = D - q.z;
    gl_Position = vec4(
      q.x * uUnit * D * 2. / uView.z + (2. * uView.x / uView.z - 1.) * w,
      q.y * uUnit * D * 2. / uView.w + (1. - 2. * uView.y / uView.w) * w,
      (31. / 29.) * w - 60. / 29., w);
  }`;

  const FRAGMENT = `#version 300 es
  precision highp float;
  in vec2 vUv; in vec3 vN; in vec3 vP; in float vEdge;
  uniform sampler2D uBack, uFront;
  uniform vec4 uLook;              // brightness, gloss, front (0 none, 1 upright, 2 reversed), rim shade
  uniform float uTilt;
  out vec4 o;
  const vec3 L = vec3(-.36, .46, .812);
  void main() {
    vec3 N = normalize(vN);
    bool under = !gl_FrontFacing;
    if (under) N = -N;
    vec3 V = normalize(vec3(0., -sin(uTilt), cos(uTilt)) * ${CAMERA.toFixed(2)} - vP);
    vec3 R = normalize(L + V);
    bool face = under && uLook.z > .5;
    float light = 1. + 1.05 * (dot(N, L) - L.z);
    light = face ? clamp(light, .5, 1.12) : clamp(light, .16, 1.35);
    float shine = pow(max(dot(N, R), 0.), 42.);
    vec3 col;
    if (vEdge > .01) {
      col = vec3(.80, .62, .30) * uLook.w;
    } else if (face) {
      vec2 uv = vec2(1. - vUv.x, vUv.y);
      if (uLook.z > 1.5) uv = 1. - uv;
      col = texture(uFront, uv).rgb * light + vec3(1., .95, .85) * shine * .16 * uLook.y;
    } else {
      vec3 t = texture(uBack, vUv).rgb;
      float gold = smoothstep(.22, .8, t.r);
      col = t * light + vec3(1., .84, .5) * gold * shine * .85 * uLook.y + vec3(.05, .042, .03) * shine * uLook.y;
    }
    o = vec4(col * uLook.x, uLook.x);
  }`;

  // One card: columns across the width so it can curl, with truly round corners and a rim.
  function cardMesh() {
    const r = 0.038, xs = [];
    for (let i = 0; i <= 6; i++) xs.push(-.5 + r * (1 - Math.cos(i / 6 * Math.PI / 2)));
    for (let i = 1; i < 24; i++) xs.push(-.5 + r + (1 - 2 * r) * i / 24);
    for (let i = 6; i >= 0; i--) xs.push(.5 - r * (1 - Math.cos(i / 6 * Math.PI / 2)));
    const top = x => {
      const d = Math.max(0, Math.abs(x) - (.5 - r));
      return H / 2 - r + Math.sqrt(Math.max(0, r * r - d * d));
    };
    const v = [];
    const quad = (p, q, s, t) => v.push(...p, ...q, ...s, ...q, ...t, ...s);
    for (let i = 0; i < xs.length - 1; i++) {
      const x = xs[i], X = xs[i + 1], y = top(x), Y = top(X);
      quad([x, -y, 0], [X, -Y, 0], [x, y, 0], [X, Y, 0]);
      quad([x, -y, 1], [X, -Y, 1], [x, -y, 2], [X, -Y, 2]);
      quad([x, y, 1], [X, Y, 1], [x, y, 2], [X, Y, 2]);
    }
    for (const x of [-.5, .5]) quad([x, -top(x), 1], [x, top(x), 1], [x, -top(x), 2], [x, top(x), 2]);
    return new Float32Array(v);
  }

  class Table {
    static create(canvas, backImage) {
      try { return new Table(canvas, backImage); }
      catch (error) { console.warn('Card table unavailable, using simple transitions.', error); return null; }
    }

    constructor(canvas, backImage) {
      const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
      if (!gl) throw Error('WebGL 2 is not supported');
      this.canvas = canvas; this.gl = gl; this.ok = true;
      const program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source); gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      this.u = {};
      for (const name of ['uPlace', 'uTurn', 'uBend', 'uView', 'uUnit', 'uBack', 'uFront', 'uLook', 'uTilt']) {
        this.u[name] = gl.getUniformLocation(program, name);
      }
      const mesh = cardMesh();
      this.count = mesh.length / 3;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
      const at = gl.getAttribLocation(program, 'a');
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 0, 0);
      gl.enable(gl.DEPTH_TEST);
      gl.uniform1i(this.u.uBack, 0); gl.uniform1i(this.u.uFront, 1);
      gl.activeTexture(gl.TEXTURE0);
      this.back = this.texture(backImage);
      gl.bindTexture(gl.TEXTURE_2D, this.back);
      this.fronts = [null, null, null];

      // Small, fixed imperfections so the deck looks handled rather than computed.
      this.cards = Array.from({ length: N }, () => ({
        jx: (Math.random() - .5) * .012, jy: (Math.random() - .5) * .012,
        jr: (Math.random() - .5) * .012, rim: .5 + Math.random() * .5
      }));
      this.view = { cx: 0, cy: 0, w: 1, h: 1, unit: 1, slots: [0, 0, 0], slotScale: 1 };
      this.tilt = REST_TILT; this.lift = 0;
      this.deck = { visible: true, z: 0, light: 1, pose: null };
      this.dealt = [null, null, null];
      this.jobs = new Set(); this.frame = 0;
      canvas.addEventListener('webglcontextlost', () => {
        this.ok = false;
        for (const job of this.jobs) job.done();
        this.jobs.clear();
        this.onlost?.();
      });
    }

    texture(image) {
      const gl = this.gl, t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const ext = gl.getExtension('EXT_texture_filter_anisotropic');
      if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      return t;
    }

    layout(view) {
      this.view = view;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(view.w * ratio), h = Math.round(view.h * ratio);
      if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
      this.gl.viewport(0, 0, w, h);
      this.draw();
    }

    // Runs step(seconds) every frame until `length` seconds have passed.
    play(length, step) {
      return new Promise(done => {
        if (!this.ok) return done();
        this.jobs.add({ start: null, length, step, done });
        if (!this.frame) this.frame = requestAnimationFrame(now => this.tick(now));
      });
    }

    tick(now) {
      this.frame = 0;
      const finished = [];
      for (const job of this.jobs) {
        job.start ??= now;
        const t = Math.min((now - job.start) / 1000, job.length);
        job.step(t);
        if (t >= job.length) { this.jobs.delete(job); finished.push(job); }
      }
      this.draw();
      for (const job of finished) job.done();
      if (this.jobs.size && !this.frame) this.frame = requestAnimationFrame(n => this.tick(n));
    }

    put(p) {
      const gl = this.gl, u = this.u;
      gl.uniform4f(u.uPlace, p.x, p.y, p.z, p.s ?? 1);
      gl.uniform4f(u.uTurn, p.ry || 0, p.rz || 0, p.side || 0, this.tilt);
      gl.uniform2f(u.uBend, p.a || 0, p.k || 0);
      gl.uniform4f(u.uLook, p.light ?? 1, p.gloss ?? 1, p.front || 0, p.rim ?? .9);
      gl.drawArrays(gl.TRIANGLES, 0, this.count);
    }

    draw() {
      if (!this.ok) return;
      const gl = this.gl, v = this.view;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // As the table tips back the view moves down a little, so raised cards stay clear of the title.
      const pan = .3 * v.unit * Math.max(0, (this.tilt - REST_TILT) / (PLAY_TILT - REST_TILT));
      gl.uniform4f(this.u.uView, v.cx, v.cy + pan, v.w, v.h);
      gl.uniform1f(this.u.uUnit, v.unit);
      gl.uniform1f(this.u.uTilt, this.tilt);
      const deck = this.deck;
      if (deck.visible && deck.light > .004) {
        for (let i = 0; i < N; i++) {
          const card = this.cards[i];
          const p = deck.pose ? deck.pose(i) : this.stacked(i);
          p.z += deck.z; p.light = deck.light; p.rim = card.rim;
          this.put(p);
        }
      }
      gl.activeTexture(gl.TEXTURE1);
      this.dealt.forEach((p, i) => {
        if (!p) return;
        gl.bindTexture(gl.TEXTURE_2D, this.fronts[i] || this.back);
        this.put(p);
      });
      gl.activeTexture(gl.TEXTURE0);
    }

    stacked(i) {
      const c = this.cards[i], near = Math.max(0, i - (N - 9)) / 8;   // the top few cards loosen on hover
      const e = this.lift * near * near;
      return { x: c.jx + e * .13, y: c.jy + e * .05, z: (i + 1) * THICK + e * .1, rz: c.jr - e * .09 };
    }

    hover(on) {
      const from = this.lift, to = on ? 1 : 0;
      this.hoverId = (this.hoverId || 0) + 1;
      const id = this.hoverId;
      this.play(.35, t => { if (id === this.hoverId) this.lift = lerp(from, to, outCubic(t / .35)); });
    }

    // One riffle: cut, lift the inner edges, let them fall alternately, bridge, collapse, square up.
    riffle(speed, tiltFrom) {
      const half = N / 2 + Math.round((Math.random() - .5) * 6);
      const plan = new Array(N);
      let left = 0, right = half, m = 0;
      while (left < half || right < N) {
        const a = half - left, b = N - right;
        const takeLeft = Math.random() * (a + b) < a;
        const i = takeLeft ? left++ : right++;
        plan[i] = { side: takeLeft ? -1 : 1, j: takeLeft ? i : i - half, m: m++ };
      }
      const LENGTH = 2.5;
      const pose = (i, t) => {
        const { side, j, m } = plan[i], c = this.cards[i], rel = m / (N - 1);
        const cut = smooth(phase(t, side > 0 ? 0 : .06, .42));
        const close = smooth(phase(t, .44, .26));
        const raise = smooth(phase(t, .42, .26));
        const drop = clamp(phase(t, .72 + .72 * rel, .13));
        const held = raise * (1 - drop * drop);
        const arch = smooth(phase(t, 1.6, .26));
        const fall = clamp(phase(t, 1.9 + .26 * rel, .24)), home = smooth(fall);
        const over = Math.sin(Math.PI * clamp(phase(t, 0, .42)));
        let reach = lerp(lerp(0, .64, cut), .435, close);
        reach = lerp(reach, .375, arch) * (1 - home);
        const slope = (m - j) * THICK * drop * (1 - home);
        const bridge = arch * (1 - home);
        const loose = 1 + 1.6 * Math.sin(Math.PI * clamp(phase(t, .1, 2.3)));
        const level = lerp(side > 0 ? lerp(j + half, j, cut) : j, m, home);
        return {
          x: side * reach + c.jx * loose,
          y: c.jy * loose,
          z: (level + 1) * THICK + (side > 0 ? over * .3 : 0),
          rz: side * -.1 * close * (1 - home) + c.jr * loose,
          side,
          a: held * (.1 + j * .0022) + slope + bridge * .6,
          k: held * .98 - bridge * .6
        };
      };
      return this.play(LENGTH / speed, seconds => {
        const t = seconds * speed;
        this.tilt = lerp(tiltFrom, PLAY_TILT, smooth(t / .6));
        this.deck.pose = i => pose(i, t);
        if (t >= LENGTH - 1e-6) {
          const old = this.cards.slice();
          plan.forEach((p, i) => { this.cards[p.m] = old[i]; });
          this.deck.pose = null;
        }
      });
    }

    async shuffle() {
      this.hover(false);
      await this.riffle(1.1, this.tilt);
      await this.riffle(1.4, this.tilt);
    }

    // Three cards leave the top of the deck; the rest sinks away behind the middle one.
    async deal() {
      const { slots, slotScale } = this.view;
      const tiltFrom = this.tilt, topZ = N * THICK;
      const order = [0, 2, 1], spin = [-.22, 0, .22];
      const START = .4, GAP = .26, EACH = .72, LENGTH = START + GAP * 2 + EACH + .12;
      this.dealt = [0, 1, 2].map(i => ({ x: 0, y: 0, z: topZ + (3 - order.indexOf(i)) * THICK, s: 1 }));
      await this.play(LENGTH, t => {
        this.tilt = lerp(tiltFrom, 0, smooth(t / .7));
        order.forEach((slot, turn) => {
          const p = phase(t, START + turn * GAP, EACH), e = outCubic(p), arc = Math.sin(Math.PI * clamp(p));
          const x = this.view.slots[slot];
          Object.assign(this.dealt[slot], {
            x: x * e, z: lerp(topZ + (3 - turn) * THICK, 0, smooth(p)) + arc * (slot === 1 ? .55 : .4),
            s: lerp(1, slotScale, e), rz: spin[slot] * arc, k: -arc * .38,
            ry: (slot - 1) * -.22 * arc, gloss: 1 - smooth(phase(p, .7, .3))
          });
        });
        const sink = smooth(phase(t, START + GAP * 2 - .05, .7));
        this.deck.z = -sink * 5; this.deck.light = 1 - smooth(sink * 1.25);
      });
      this.deck.visible = false;
    }

    clear(i) { this.dealt[i] = null; }

    setFront(i, image) {
      const gl = this.gl;
      gl.activeTexture(gl.TEXTURE1);
      if (this.fronts[i]) gl.deleteTexture(this.fronts[i]);
      this.fronts[i] = null;
      try { if (image && this.ok) this.fronts[i] = this.texture(image); } catch (e) { console.warn(e); }
      gl.activeTexture(gl.TEXTURE0);
      return !!this.fronts[i];
    }

    async flip(i, reversed) {
      const p = this.dealt[i] = { x: this.view.slots[i], y: 0, z: 0, s: this.view.slotScale, front: reversed ? 2 : 1, gloss: 0 };
      const LENGTH = .95;
      await this.play(LENGTH, t => {
        const u = t / LENGTH, e = smooth(u) * .55 + smooth(smooth(u)) * .45, arc = Math.sin(Math.PI * u);
        p.x = this.view.slots[i]; p.s = this.view.slotScale;
        p.ry = -Math.PI * e; p.z = arc * .62;
        p.k = Math.sin(2 * Math.PI * u) * .5 * arc + arc * .22;
        p.rz = arc * .05; p.gloss = arc;
      });
    }

    // The spread turns face down again and returns to the deck.
    async gather(faceUp) {
      const topZ = N * THICK, LENGTH = .95;
      this.tilt = 0; this.lift = 0;
      this.deck.visible = true; this.deck.pose = null;
      this.dealt = faceUp.map((state, i) => ({ x: this.view.slots[i], y: 0, z: 0, s: this.view.slotScale, front: state, ry: state ? -Math.PI : 0, gloss: 0 }));
      await this.play(LENGTH, t => {
        const rise = outCubic(phase(t, .1, .7));
        this.deck.z = -5 * (1 - rise); this.deck.light = smooth(phase(t, .1, .55));
        this.tilt = REST_TILT * smooth(phase(t, .4, .5));
        this.dealt.forEach((p, i) => {
          const u = clamp(phase(t, i * .07, .72)), e = smooth(u), arc = Math.sin(Math.PI * u);
          p.x = this.view.slots[i] * (1 - e);
          p.z = lerp(0, topZ + (i + 1) * THICK, e) + arc * (.5 + i * .12);
          p.s = lerp(this.view.slotScale, 1, e);
          if (p.front) p.ry = -Math.PI * (1 - e);
          p.k = arc * .3; p.gloss = arc;
        });
      });
      this.dealt = [null, null, null];
      this.deck.z = 0; this.deck.light = 1;
    }

    rest() {
      this.tilt = REST_TILT; this.dealt = [null, null, null];
      this.deck = { visible: true, z: 0, light: 1, pose: null };
      this.draw();
    }
  }

  window.ArcanaTable = Table;
})();
