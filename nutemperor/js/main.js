import * as THREE from 'three';

/* =========================================================================
   NUTEMPEROR — 78 engraved spheres (A–Z three times)
   Front: polished/scratched metal. Click: the sphere flips and shows its
   letter engraved (displaced + normal-perturbed) into the back face.
   ========================================================================= */

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const FONT_STACK = '"Cinzel", "Times New Roman", serif';

// 78 spheres: A–Z three times over. Textures live in assets/tex (512 px, CGAxis + Poliigon).
// Futuristic and neutral: machined and mirror metals, sci-fi hull panels, technical plastics,
// carbon fibre, glass, ceramic and lacquer, plus a few raw rocks graded grey like moon dust.
// rep   = how many times the texture wraps around the sphere (higher = finer pattern)
// env   = reflection strength
// disp  = displacement depth (sphere radius = 1); omit for smooth surfaces
// fixed = colour set by hand (tint, sat) instead of the automatic grading below
// tint  = colour multiplied over the texture
// rough = roughness multiplier (1 = as the texture says)
// coat  = clear lacquer on top;  glass = see-through;  irid = thin-film sheen (pearl, holographic)

// textured surfaces: graded automatically into an even spread of greys
const TEXTURED = [
  { key: 'sf_grey_floor',  rep: 2, env: 1.0 },
  { key: 'sf_white_hex',   rep: 2, env: 1.0 },
  { key: 'sf_white_tri',   rep: 2, env: 1.0 },
  { key: 'sf_white_tri2',  rep: 2, env: 1.0 },
  { key: 'sf_foil',        rep: 2, env: 1.1 },
  { key: 'sf_foil_black',  rep: 2, env: 1.1 },
  { key: 'sf_padded',      rep: 2, env: 1.0 },
  { key: 'sf_grate',       rep: 2, env: 1.0 },
  { key: 'sf_diag',        rep: 2, env: 1.0 },
  { key: 'sf_diag2',       rep: 2, env: 1.0 },
  { key: 'sf_plates',      rep: 2, env: 1.0 },
  { key: 'sf_ceiling',     rep: 2, env: 1.0 },
  { key: 'sf_hatches',     rep: 2, env: 1.0 },
  { key: 'sf_alien',       rep: 2, env: 1.0 },
  { key: 'sf_alien_grate', rep: 2, env: 1.0 },
  { key: 'sf_white_46',    rep: 2, env: 1.0 },
  { key: 'sf_engine',      rep: 2, env: 1.0 },
  { key: 'pl_carbon',      rep: 3, env: 1.0 },
  { key: 'pl_hex_black',   rep: 2, env: 1.0 },
  { key: 'pl_hex_white',   rep: 2, env: 1.0 },
  { key: 'pl_hex_tiles',   rep: 2, env: 1.0 },
  { key: 'pl_voronoi',     rep: 2, env: 1.0 },
  { key: 'pl_ribbed',      rep: 2, env: 1.0 },
  { key: 'pl_perforated',  rep: 2, env: 1.0 },
  { key: 'pl_liquid',      rep: 2, env: 1.1 },
  { key: 'pl_black_foil',  rep: 2, env: 1.0 },
  { key: 'pl_white_skin',  rep: 2, env: 1.0 },
  { key: 'pl_black_pat',   rep: 2, env: 1.0 },
  { key: 'pl_white_pat',   rep: 2, env: 1.0 },
  { key: 'mt_brushed',     rep: 2, env: 1.1 },
  { key: 'mt_hex_tiles',   rep: 2, env: 1.1 },
  { key: 'mt_tri_tiles',   rep: 2, env: 1.1 },
  { key: 'mt_knurled',     rep: 3, env: 1.1 },
  { key: 'mt_braided',     rep: 2, env: 1.1 },
  { key: 'mt_foil',        rep: 2, env: 1.1 },
  { key: 'mt_graphite',    rep: 2, env: 1.1 },
  { key: 'mt_mirror',      rep: 2, env: 1.2 },
  { key: 'mt_matte',       rep: 2, env: 1.0 },
  { key: 'mt_diamond',     rep: 3, env: 1.1 },
  { key: 'mt_silver_foil', rep: 2, env: 1.1 },
  { key: 'mt_liquid',      rep: 2, env: 1.2 },
  { key: 'chrome',         rep: 2, env: 1.2 },
  { key: 'satin_silver',   rep: 2, env: 1.0 },
  { key: 'aluminium',      rep: 2, env: 1.0 },
  { key: 'machined',       rep: 3, env: 1.0 },
  // raw rock, drained of colour: lunar / planetary surfaces
  { key: 'gravel',         rep: 2, env: 0.8, disp: 0.09, moon: 1 },
  { key: 'river_pebble',   rep: 3, env: 0.9, disp: 0.08, moon: 1 },
  { key: 'cracked_earth',  rep: 2, env: 0.7, disp: 0.06, moon: 1 },
  { key: 'sand_ripple',    rep: 2, env: 0.8, disp: 0.07, moon: 1 },
  { key: 'coral',          rep: 3, env: 0.8, disp: 0.06, moon: 1 },
  { key: 'stone_chips',    rep: 2, env: 0.8, disp: 0.09, moon: 1 },
];

// hand-set finishes: lacquer, ceramic, glass, special metals
const FINISHES = [
  { key: 'paint', rep: 2, env: 1.0, fixed: 1, coat: 1, tint: 0x111214 },              // piano black
  { key: 'paint', rep: 2, env: 1.0, fixed: 1, coat: 1, tint: 0xf2f2f0 },              // piano white
  { key: 'paint', rep: 2, env: 0.8, fixed: 1, rough: 2.6, tint: 0xe6e6e3 },           // matte white ceramic
  { key: 'paint', rep: 2, env: 0.7, fixed: 1, rough: 3.0, tint: 0x2a2a2c },           // matte black rubber
  { key: 'paint', rep: 2, env: 1.0, fixed: 1, rough: 1.6, tint: 0x5c5f64 },           // satin graphite
  { key: 'paint', rep: 2, env: 0.8, fixed: 1, rough: 2.4, tint: 0xb8b9bb },           // light grey ceramic
  { key: 'paint', rep: 2, env: 1.0, fixed: 1, coat: 1, tint: 0x7c7e82 },              // mid grey gloss
  { key: 'paint', rep: 2, env: 1.0, fixed: 1, coat: 1, irid: 0.5, tint: 0xe9e7e2 },   // pearl
  { key: 'paint', rep: 2, env: 1.0, fixed: 1, glass: 1, tint: 0xffffff, rough: 0.2 }, // clear glass
  { key: 'paint', rep: 2, env: 1.0, fixed: 1, glass: 1, tint: 0x3a3d42, rough: 0.3 }, // smoked glass
  { key: 'gl_frosted',   rep: 2, env: 1.0, fixed: 1, glass: 1, tint: 0xf4f6f8 },      // frosted glass
  { key: 'gl_patterned', rep: 2, env: 1.0, fixed: 1, glass: 1, tint: 0xd9dde2 },      // satin glass
  { key: 'chrome',       rep: 2, env: 1.3, fixed: 1, sat: 0, rough: 0.2 },            // liquid mercury
  { key: 'chrome',       rep: 2, env: 1.1, fixed: 1, sat: 0, tint: 0x6f747a },        // smoked chrome
  { key: 'chrome',       rep: 2, env: 1.1, fixed: 1, sat: 0, tint: 0x2a2c30 },        // black chrome
  { key: 'chrome',       rep: 2, env: 1.2, fixed: 1, sat: 0, irid: 0.45 },            // holographic silver
  { key: 'satin_silver', rep: 2, env: 1.0, fixed: 1, sat: 0, tint: 0xa8a49c },        // titanium
  { key: 'satin_silver', rep: 2, env: 1.0, fixed: 1, sat: 0, tint: 0x8c8880 },        // warm titanium
  { key: 'aluminium',    rep: 2, env: 1.0, fixed: 1, sat: 0, tint: 0xb5ab98 },        // champagne titanium
  { key: 'aluminium',    rep: 2, env: 0.9, fixed: 1, sat: 0, rough: 2.2 },            // bead-blasted aluminium
  { key: 'mt_brushed',   rep: 2, env: 1.1, fixed: 1, sat: 0, tint: 0x7a7e84 },        // gunmetal brushed
  { key: 'mt_hex_tiles', rep: 2, env: 1.1, fixed: 1, sat: 0, tint: 0x9a9da2 },        // light hex armour
  { key: 'mt_knurled',   rep: 3, env: 1.1, fixed: 1, sat: 0, tint: 0x8a8d92 },        // bright knurl
  { key: 'pl_carbon',    rep: 3, env: 1.0, fixed: 1, sat: 0, coat: 1 },               // lacquered carbon
  { key: 'sf_white_hex', rep: 2, env: 1.0, fixed: 1, sat: 0, coat: 1 },               // glossed white hex
  { key: 'pl_voronoi',   rep: 2, env: 0.9, fixed: 1, sat: 0, tint: 0xf0f0ee },        // white ceramic cells
  { key: 'sf_foil',      rep: 2, env: 1.2, fixed: 1, sat: 0, tint: 0xc8ccd2 },        // silver faceted foil
];

// mix the three families with a fixed shuffle, so the page looks the same on every visit
function shuffled(list, seed) {
  const a = list.slice();
  let x = seed;
  const rnd = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const MATERIALS = shuffled([...TEXTURED, ...FINISHES], 20161);
const COUNT = MATERIALS.length;                  // 78
const LETTER_OF = (i) => LETTERS[i % LETTERS.length];

const RADIUS = 1;
const SPACING = 2.5;

/* ---------- renderer / scene ---------- */
const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, window.innerWidth / window.innerHeight, 0.1, 200);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(makeStudio(), 0.0).texture;

scene.environmentIntensity = 1.0;
// flat 20% grey backdrop (#cccccc); the studio above only lights and reflects
const BACKDROP = 0xcccccc;
scene.background = new THREE.Color(BACKDROP);

// Mid-grey studio with bright softboxes: polished stone keeps its own colour and
// shows crisp window highlights, like a product shot.
function makeStudio() {
  const env = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(50, 64, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `varying vec3 vP;
        void main(){
          float y = normalize(vP).y;
          vec3 top = vec3(0.62, 0.64, 0.67), mid = vec3(0.42, 0.44, 0.47), low = vec3(0.30, 0.31, 0.33);
          vec3 c = y > 0.0 ? mix(mid, top, smoothstep(0.0, 0.7, y)) : mix(mid, low, smoothstep(0.0, -0.6, y));
          gl_FragColor = vec4(c, 1.0);
        }`,
    })
  );
  env.add(dome);
  const box = (w, h, x, y, z, k, col = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  box(26, 12, -18, 22, 22, 6.0);           // key softbox, upper left front
  box(8, 30, 30, 4, 8, 3.5, 0xeef4ff);     // cool strip, right
  box(36, 6, 0, 30, -10, 2.5);             // overhead
  box(20, 10, 8, -6, 30, 1.2);             // low fill from the front
  box(6, 40, -30, 0, -14, 0.4, 0x6b7380);  // grey flag, left back
  box(6, 40, 24, 0, -26, 0.45, 0x6b7380);  // grey flag, right back
  return env;
}

// A raking key light makes the engraving read; a cool rim separates spheres from the bg.
const key = new THREE.DirectionalLight(0xf4f8ff, 2.2);
key.position.set(-6, 8, 9);
scene.add(key);
const rim = new THREE.DirectionalLight(0xb9c8ff, 1.0);
rim.position.set(7, -3, -6);
scene.add(rim);
scene.add(new THREE.AmbientLight(0xffffff, 0.08));

/* ---------- loading ---------- */
const manager = new THREE.LoadingManager();
const loaderBar = document.getElementById('loaderBar');
manager.onProgress = (_, loaded, total) => { loaderBar.style.width = `${(loaded / total) * 100}%`; };
// resolves once every texture is in, however long the font takes to arrive
const texturesReady = new Promise((resolve) => { manager.onLoad = resolve; });
const texLoader = new THREE.TextureLoader(manager);
const maxAniso = renderer.capabilities.getMaxAnisotropy();

function loadSet(spec) {
  const base = `assets/tex/${spec.key}/`;
  const t = {};
  const maps = ['diffuse', 'normal', 'roughness', 'metalness', 'ao'];
  if (spec.disp) maps.push('height');
  for (const m of maps) {
    const tex = texLoader.load(base + m + '.jpg');
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = maxAniso;
    if (m === 'diffuse') tex.colorSpace = THREE.SRGBColorSpace;
    t[m] = tex;
  }
  return t;
}
const sets = {};
for (const m of MATERIALS) if (!sets[m.key] || (m.disp && !sets[m.key].height)) sets[m.key] = loadSet(m);

/* ---------- letter height maps ---------- */
const LETTER_RES = 512;
function makeLetterTexture(ch) {
  const S = LETTER_RES;
  // 1) glyph as pure alpha (works even if a colour font paints coloured glyphs)
  const g = document.createElement('canvas'); g.width = g.height = S;
  const gc = g.getContext('2d');
  gc.font = `500 ${S * 0.8}px ${FONT_STACK}`;
  gc.textAlign = 'center';
  gc.textBaseline = 'alphabetic';
  const m = gc.measureText(ch);
  const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
  const left = m.actualBoundingBoxLeft, right = m.actualBoundingBoxRight;
  const x = S / 2 + (left - right) / 2;
  const y = S / 2 + (asc - desc) / 2;
  gc.fillStyle = '#fff';
  gc.fillText(ch, x, y);
  gc.globalCompositeOperation = 'source-in';
  gc.fillRect(0, 0, S, S);

  // 2) height field: soft blur gives a chiselled bevel, a tighter copy keeps the floor crisp
  const c = document.createElement('canvas'); c.width = c.height = S;
  const cc = c.getContext('2d');
  cc.fillStyle = '#000'; cc.fillRect(0, 0, S, S);
  cc.filter = 'blur(5px)'; cc.globalAlpha = 0.65; cc.drawImage(g, 0, 0);
  cc.filter = 'blur(1.6px)'; cc.globalAlpha = 0.5; cc.drawImage(g, 0, 0);
  cc.filter = 'none'; cc.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = maxAniso;
  return tex;
}

/* ---------- engraving shader patch ---------- */
const ENGRAVE_COMMON = /* glsl */`
  uniform sampler2D uLetter;
  uniform float uLetterSize;
  uniform float uDepth;
  vec2 letterUV(vec3 p) {
    vec3 n = normalize(p);
    return vec2(-n.x, n.y) / (2.0 * uLetterSize) + 0.5;
  }
  float backMask(vec3 p) {
    return smoothstep(-0.30, -0.55, normalize(p).z);
  }
  float letterAt(vec2 uv) {
    vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
    return texture2D(uLetter, uv).r * inside.x * inside.y;
  }
`;

function patchEngrave(material, letterTex, spec) {
  const uniforms = {
    uGrade: { value: new THREE.Vector3(...(spec.grade || [1, 1, 1])) },
    uSat: { value: spec.satKeep ?? 1 },
    uLetter: { value: letterTex },
    uLetterSize: { value: 0.54 },
    uDepth: { value: 0.11 },               // engraving depth (sphere radius = 1)
    uBump: { value: 1.0 },
    uSeed: { value: Math.random() * 100 }, // each sphere wears differently
  };
  material.userData.engrave = uniforms;
  material.customProgramCacheKey = () => 'engrave-v4';
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        ${ENGRAVE_COMMON}
        varying vec3 vObjPos;
        varying vec3 vTu;
        varying vec3 vTv;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vObjPos = position;
        float hV = letterAt(letterUV(position)) * backMask(position);
        transformed -= objectNormal * uDepth * hV;
        vTu = normalize(mat3(modelViewMatrix) * vec3(-1.0, 0.0, 0.0));
        vTv = normalize(mat3(modelViewMatrix) * vec3(0.0, 1.0, 0.0));`);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        ${ENGRAVE_COMMON}
        uniform float uBump;
        uniform float uSeed;
        uniform vec3 uGrade;
        uniform float uSat;
        varying vec3 vObjPos;
        varying vec3 vTu;
        varying vec3 vTv;
        float gCav;   // 0..1 how deep we are inside the letter
        float gGold;  // 0..1 silver leaf coverage
        float gWear;  // fine noise reused for the gold's roughness

        float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vnoise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x),
                     mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        float fbm(vec2 p) {
          float v = 0.0, a = 0.5;
          for (int i = 0; i < 5; i++) { v += a * vnoise(p); p = p * 2.03 + 17.0; a *= 0.5; }
          return v;
        }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          // colour grading: drain most of the texture's own colour, then tint and set brightness
          float L0 = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
          diffuseColor.rgb = mix(vec3(L0), diffuseColor.rgb, uSat) * uGrade;
        }
        gCav = letterAt(letterUV(vObjPos)) * backMask(vObjPos);
        {
          // Silver leaf laid into the engraving, worn unevenly:
          //  - it reaches up the walls only so far, and that line wanders (broad noise)
          //  - small flakes are missing here and there, more of them near the rim
          vec2 luv = letterUV(vObjPos);
          float broad = fbm(luv * 9.0 + uSeed);
          float flakes = fbm(luv * 46.0 + uSeed * 1.7);
          gWear = fbm(luv * 120.0 + uSeed * 0.3);
          float reach = clamp(0.34 + (broad - 0.5) * 0.8, 0.15, 0.7); // where the leaf stops on the wall
          float g = smoothstep(reach - 0.03, reach + 0.03, gCav);
          float rim = 1.0 - smoothstep(0.55, 0.95, gCav);         // 1 near the edge, 0 on the floor
          g *= 1.0 - smoothstep(0.66 - rim * 0.12, 0.70 - rim * 0.12, flakes); // chipped flakes
          gGold = g;
        }
        // Silver leaf that reads on any surface: the paler the stone, the darker the silver
        // (a polished gunmetal-silver), and on dark stone it is bright. The engraved walls are
        // darkened more on pale stone, which draws a fine outline round every letter.
        float baseL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        float pale = smoothstep(0.12, 0.55, baseL);
        diffuseColor.rgb *= mix(1.0, mix(0.8, 0.45, pale), gCav);
        vec3 silver = mix(vec3(0.97, 0.97, 0.99), vec3(0.36, 0.37, 0.39), pale);
        silver *= mix(0.9, 1.05, gWear);               // slight unevenness, like hand-laid leaf
        diffuseColor.rgb = mix(diffuseColor.rgb, silver, gGold);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, max(roughnessFactor, 0.68), gCav);
        roughnessFactor = mix(roughnessFactor, 0.22 + gWear * 0.22, gGold);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        metalnessFactor = mix(metalnessFactor, 1.0, gGold);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec2 luv = letterUV(vObjPos);
          float e = 1.25 / ${LETTER_RES}.0;
          float hx = letterAt(luv + vec2(e, 0.0)) - letterAt(luv - vec2(e, 0.0));
          float hy = letterAt(luv + vec2(0.0, e)) - letterAt(luv - vec2(0.0, e));
          float span = 2.0 * e * 2.0 * uLetterSize;           // uv step -> object units
          vec2 slope = uDepth * vec2(hx, hy) / span * backMask(vObjPos) * uBump;
          vec3 tu = normalize(vTu - normal * dot(normal, vTu));
          vec3 tv = normalize(vTv - normal * dot(normal, vTv));
          normal = normalize(normal + slope.x * tu + slope.y * tv);
        }`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        // cavity occlusion on the engraved walls
        reflectedLight.indirectDiffuse *= mix(1.0, 0.45, gCav);
        reflectedLight.indirectSpecular *= mix(1.0, 0.75, gCav * (1.0 - gGold * 0.5));`);
  };
}

/* ---------- soft shadow (white backdrop needs grounding) ---------- */
function makeShadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(24,32,44,0.55)');
  g.addColorStop(0.45, 'rgba(24,32,44,0.22)');
  g.addColorStop(1, 'rgba(24,32,44,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const shadowTex = makeShadowTexture();
const shadowGeo = new THREE.PlaneGeometry(2.6, 1.3);

/* ---------- spheres ---------- */
const geometry = new THREE.SphereGeometry(RADIUS, 192, 128);   // dense enough for crisp engraved walls
const geometryHi = new THREE.SphereGeometry(RADIUS, 256, 176); // enough vertices for real displacement
const letterTextures = {};

/* ---------- colour grading: greys, browns, olive browns and metals only ---------- */
// Every textured material is pulled into one of a few earthy families (its own hue decides
// which), keeps only a trace of its original colour, and gets its own brightness: the
// materials are ranked dark→light and spread evenly from deep to pale, so no two share a tone.
const LUMA = [0.2126, 0.7152, 0.0722];
const FAMILY = {
  grey:  [1.00, 1.00, 1.00],
  cool:  [0.93, 1.00, 1.09],
  warm:  [1.07, 1.00, 0.90],
  taupe: [1.13, 0.99, 0.84],
  brown: [1.26, 0.97, 0.70],
  umber: [1.34, 0.94, 0.62],
  olive: [1.06, 1.05, 0.68],
  moss:  [0.93, 1.08, 0.70],
};
for (const k in FAMILY) {          // normalise: tint changes hue, not brightness
  const f = FAMILY[k], y = f[0] * LUMA[0] + f[1] * LUMA[1] + f[2] * LUMA[2];
  FAMILY[k] = f.map(v => v / y);
}
const KEEP_COLOUR = 0.06;          // share of the texture's own colour that survives
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const lumOf = (rgb) => rgb[0] * LUMA[0] + rgb[1] * LUMA[1] + rgb[2] * LUMA[2];
const lstarToY = (L) => Math.pow((L + 16) / 116, 3);
const yToLstar = (Y) => 116 * Math.cbrt(Y) - 16;

const avgCache = {};
function averageColour(key) {        // linear RGB average of a diffuse map
  if (avgCache[key]) return avgCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 16;
  const x = c.getContext('2d');
  x.drawImage(sets[key].diffuse.image, 0, 0, 16, 16);
  const d = x.getImageData(0, 0, 16, 16).data;
  const sum = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += toLin(d[i + k] / 255);
  return (avgCache[key] = sum.map(v => v / 256));
}

function familyFor(rgbLin, i) {
  const [r, g, b] = rgbLin.map(v => Math.pow(v, 1 / 2.2));
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx > 0 ? (mx - mn) / mx : 0;
  if (sat < 0.1) return ['grey', 'cool', 'warm'][i % 3];
  let h = 0;
  if (mx === r) h = (60 * ((g - b) / (mx - mn)) + 360) % 360;
  else if (mx === g) h = 60 * ((b - r) / (mx - mn)) + 120;
  else h = 60 * ((r - g) / (mx - mn)) + 240;
  // futuristic palette: neutral greys only, leaning slightly warm or cool with the texture
  return h >= 170 && h < 300 ? 'cool' : 'warm';
}

// grade = colour multiplier for the shader, sat = how much original colour survives,
// look = final average colour (for keeping similar tones apart in the layout)
function gradeMaterials() {
  const graded = [];
  MATERIALS.forEach((spec, i) => {
    const avg = averageColour(spec.key);
    if (spec.fixed) {
      const t = spec.tint ? new THREE.Color(spec.tint) : new THREE.Color(1, 1, 1); // linear
      const sat = spec.sat ?? 1;
      const L = lumOf(avg);
      const base = avg.map(v => L + (v - L) * sat);
      spec.grade = [1, 1, 1]; spec.satKeep = sat;
      spec.look = [base[0] * t.r, base[1] * t.g, base[2] * t.b];
      if (spec.key === 'paint') spec.look = [t.r, t.g, t.b];
    } else {
      spec.family = spec.moon ? ['grey', 'cool'][i % 2] : familyFor(avg, i);
      graded.push(spec);
    }
  });
  graded.sort((a, b) => lumOf(averageColour(a.key)) - lumOf(averageColour(b.key)));
  graded.forEach((spec, rank) => {
    const Lt = 34 + (rank / Math.max(1, graded.length - 1)) * 58;     // L* 34 → 92
    const avg = averageColour(spec.key);
    const k = THREE.MathUtils.clamp(lstarToY(Lt) / Math.max(1e-4, lumOf(avg)), 0.3, 3.0);
    const f = FAMILY[spec.family];
    spec.grade = f.map(v => v * k);
    spec.satKeep = KEEP_COLOUR;
    const L = lumOf(avg);
    spec.look = avg.map((v, c) => (L + (v - L) * KEEP_COLOUR) * f[c] * k);
  });
}

// Reorder so neighbours (left/right, and above/below for the usual column counts) never
// look alike: start from a shuffle, then keep swapping pairs whenever that lowers the total
// "look-alike" penalty. This balances the whole sheet instead of leaving the leftovers at the end.
const NEIGHBOUR_STEP = [1, 6, 7, 8, 9, 12];
function spreadLooks() {
  const lab = (rgb) => {
    const L = yToLstar(Math.min(1, lumOf(rgb)));
    const s = rgb[0] + rgb[1] + rgb[2] + 1e-4;
    return [L, (rgb[0] / s - 1 / 3) * 400, (rgb[1] / s - 1 / 3) * 400];
  };
  const n = MATERIALS.length;
  const c = MATERIALS.map(m => lab(m.look));
  const order = shuffled([...Array(n).keys()], 78);
  const pen = (a, b) => {
    const d = Math.hypot(c[a][0] - c[b][0], c[a][1] - c[b][1], c[a][2] - c[b][2]);
    return Math.exp(-d / 12);                     // close colours cost a lot, distant ones ~0
  };
  const local = (i) => {                          // penalty of position i against its neighbours
    let p = 0;
    for (const k of NEIGHBOUR_STEP) {
      if (i - k >= 0) p += pen(order[i], order[i - k]);
      if (i + k < n) p += pen(order[i], order[i + k]);
    }
    return p;
  };
  const rnd = rng(2016);
  for (let it = 0; it < 30000; it++) {
    const i = Math.floor(rnd() * n), j = Math.floor(rnd() * n);
    if (i === j) continue;
    const before = local(i) + local(j);
    [order[i], order[j]] = [order[j], order[i]];
    if (local(i) + local(j) > before) [order[i], order[j]] = [order[j], order[i]]; // undo
  }
  const sorted = order.map(k => MATERIALS[k]);
  sorted.forEach((m, i) => { MATERIALS[i] = m; });
}
const spheres = [];

function buildSpheres() {
  MATERIALS.forEach((spec, i) => {
    const ch = LETTER_OF(i);
    const src = sets[spec.key];
    // per-sphere texture clones with a random offset so no two balls look identical
    const off = new THREE.Vector2(Math.random(), Math.random());
    const clone = (t) => {
      const c = t.clone();
      c.repeat.set(spec.rep, spec.rep / 2); // sphere UVs are 2:1, keep texels square
      c.offset.copy(off);
      return c;
    };

    const physical = spec.coat || spec.glass || spec.irid;
    const Mat = physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
    const mat = new Mat({
      map: spec.glass ? null : clone(src.diffuse),
      normalMap: clone(src.normal),
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: clone(src.roughness),
      roughness: spec.rough ?? 1.0,
      metalnessMap: clone(src.metalness),
      metalness: 1.0,
      aoMap: clone(src.ao),
      aoMapIntensity: 1.0,
      envMapIntensity: spec.env,
    });
    if (spec.tint) mat.color.set(spec.tint);
    if (spec.coat) { mat.clearcoat = 1.0; mat.clearcoatRoughness = 0.04; }
    if (spec.irid) { mat.iridescence = spec.irid; mat.iridescenceIOR = 1.3; mat.iridescenceThicknessRange = [180, 420]; }
    if (spec.glass) {
      mat.color.set(0xffffff);
      mat.metalness = 0; mat.metalnessMap = null;
      mat.transmission = 1; mat.thickness = 1.4; mat.ior = 1.5;
      mat.attenuationColor = new THREE.Color(spec.tint ?? 0xffffff);
      mat.attenuationDistance = 1.2;
    }
    if (spec.disp) {
      mat.displacementMap = clone(src.height);
      mat.displacementScale = spec.disp;
      mat.displacementBias = -spec.disp * 0.5; // keep the average surface on the sphere
    }
    patchEngrave(mat, letterTextures[ch] ||= makeLetterTexture(ch), spec);

    const flip = new THREE.Mesh(spec.disp ? geometryHi : geometry, mat);   // rotates on click
    const sway = new THREE.Group();               // follows the pointer
    const holder = new THREE.Group();             // grid position + float
    sway.add(flip); holder.add(sway); scene.add(holder);
    const shadow = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({
      map: shadowTex, transparent: true, depthWrite: false, toneMapped: false,
    }));
    shadow.renderOrder = -1;
    scene.add(shadow);
    flip.userData.index = i;

    spheres.push({
      ch, holder, sway, flip, mat, shadow,
      home: new THREE.Vector3(),
      flipped: false,
      dwell: 0, away: 0,
      angle: 0, angleVel: 0,            // flip spring
      rx: 0, ry: 0, rxv: 0, ryv: 0,     // sway spring
      hover: 0,
      lift: 0,
      appear: 0,
      phase: Math.random() * Math.PI * 2,
      delay: 0,
    });
  });
}

/* ---------- layout: regular grid, column count follows the window ---------- */
// Every row holds the same number of spheres (only the last row can be shorter).
// The column count is whichever gives the largest spheres for the current window.
const USABLE_W = 0.92, USABLE_H = 0.80; // share of the window the grid may use (header/footer)

function pickColumns() {
  const W = window.innerWidth * USABLE_W, H = window.innerHeight * USABLE_H;
  let best = 3, bestSize = 0;
  for (let c = 6; c <= 22; c++) {
    const rows = Math.ceil(COUNT / c);
    const size = Math.min(W / c, H / rows);
    if (size >= bestSize - 0.5) { best = c; bestSize = Math.max(bestSize, size); }
  }
  return best;
}

// Phones: the grid fills the whole screen, edge to edge, like a poster. The column count
// is the one that gives the biggest spheres while all 78 still fit; the cells left over
// stay empty, scattered in small clusters, so the page reads as one full sheet.
const MOBILE_MAX_W = 720;
const MOBILE_PAD = { top: 58, bottom: 10, side: 4 };   // CSS px around the grid
const MOBILE_CELL = 2.16;     // cell size in world units (sphere diameter 2 + a hairline gap)
const MOBILE_MIN_GAPS = 0.20; // leave at least this share of cells empty

function rng(seed) {
  let x = seed >>> 0;
  return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// pick `count` empty cells in a cols×rows grid: small clusters (1–3 cells), spread evenly.
// The grid is cut into horizontal bands, one cluster per band, and the clusters step across
// the columns in a shuffled order, so the holes cover the whole sheet instead of bunching up.
function pickGaps(cols, rows, count) {
  const rnd = rng(cols * 131 + rows * 7 + 2016);
  const sizes = [];
  for (let left = count; left > 0;) {
    const n = Math.min(left, 1 + Math.floor(rnd() * 3));
    sizes.push(n); left -= n;
  }
  const colOrder = [];
  while (colOrder.length < sizes.length) {
    const row = [...Array(cols).keys()];
    for (let i = row.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [row[i], row[j]] = [row[j], row[i]]; }
    colOrder.push(...row);
  }
  const empty = new Set();
  const free = (r, c) => r >= 0 && r < rows && c >= 0 && c < cols && !empty.has(r * cols + c);
  // a cell is "lonely" if no other cluster's hole touches it, so clusters stay apart
  const near = (r, c, mine) => {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const k = (r + dr) * cols + (c + dc);
      if (r + dr >= 0 && r + dr < rows && c + dc >= 0 && c + dc < cols && empty.has(k) && !mine.has(k)) return true;
    }
    return false;
  };
  sizes.forEach((size, j) => {
    const r0 = Math.floor((j * rows) / sizes.length);
    const r1 = Math.max(r0 + 1, Math.floor(((j + 1) * rows) / sizes.length));
    let r = r0 + Math.floor(rnd() * (r1 - r0)), c = colOrder[j];
    const mine = new Set();
    for (let tries = 0; tries < 40 && (!free(r, c) || near(r, c, mine)); tries++) {
      r = r0 + Math.floor(rnd() * (r1 - r0)); c = Math.floor(rnd() * cols);
    }
    for (let k = 0; k < size; k++) {
      if (!free(r, c)) break;
      empty.add(r * cols + c); mine.add(r * cols + c);
      const steps = [[0, 1], [0, -1], [1, 0], [-1, 0]].filter(([dr, dc]) => free(r + dr, c + dc) && !near(r + dr, c + dc, mine));
      if (!steps.length) break;
      const [dr, dc] = steps[Math.floor(rnd() * steps.length)];
      r += dr; c += dc;
    }
  });
  // top up if a cluster got cut short: take free cells away from other holes, spread by row
  for (let t = 0; empty.size < count && t < 5000; t++) {
    const r = Math.floor(rnd() * rows), c = Math.floor(rnd() * cols);
    if (free(r, c) && (t > 2000 || !near(r, c, new Set()))) empty.add(r * cols + c);
  }
  return empty;
}

function mobileGrid() {
  const W = window.innerWidth - MOBILE_PAD.side * 2;
  const H = window.innerHeight - MOBILE_PAD.top - MOBILE_PAD.bottom;
  const need = Math.ceil(COUNT * (1 + MOBILE_MIN_GAPS));
  let best = null;
  for (let cols = 4; cols <= 16; cols++) {
    const cw = W / cols;
    for (let rows = Math.ceil(need / cols); rows <= Math.ceil(need / cols) + 8; rows++) {
      const ch = H / rows;
      const ratio = ch / cw;
      if (ratio < 0.86 || ratio > 1.16) continue;     // cells stay close to square
      const size = Math.min(cw, ch);
      if (!best || size > best.size + 0.01) best = { cols, rows, cw, ch, size };
    }
  }
  if (best) return best;
  const cols = 9, cw = W / cols;                       // odd screen shapes: plain grid
  return { cols, rows: Math.ceil(COUNT / cols), cw, ch: cw };
}

function layout() {
  const aspect = window.innerWidth / window.innerHeight;
  const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);

  if (window.innerWidth < MOBILE_MAX_W) {
    const { cols, rows, cw, ch } = mobileGrid();
    const perPx = MOBILE_CELL / Math.min(cw, ch);      // world units per CSS pixel
    const sx = cw * perPx, sy = ch * perPx;
    const gaps = pickGaps(cols, rows, cols * rows - COUNT);
    let i = 0;
    for (let cell = 0; cell < cols * rows && i < spheres.length; cell++) {
      if (gaps.has(cell)) continue;
      const r = Math.floor(cell / cols), c = cell % cols;
      spheres[i].home.set((c - (cols - 1) / 2) * sx, ((rows - 1) / 2 - r) * sy, 0);
      spheres[i].delay = r * 0.06 + c * 0.03;
      i++;
    }
    // camera straight on, scaled so the grid spans the screen; shifted to sit under the header
    const camZ = (perPx * window.innerHeight) / (2 * tanH);
    const offY = ((MOBILE_PAD.top - MOBILE_PAD.bottom) / 2) * perPx;
    camera.position.set(0, offY, camZ);
    camera.lookAt(0, offY, 0);
    return;
  }

  // desktop / tablet: regular grid that fits the window
  const cols = pickColumns();
  const rows = Math.ceil(COUNT / cols);
  spheres.forEach((s, i) => {
    const r = Math.floor(i / cols), c = i % cols;
    s.home.set((c - (cols - 1) / 2) * SPACING, ((rows - 1) / 2 - r) * SPACING, 0);
    s.delay = r * 0.1 + c * 0.04;
  });
  const gridW = cols * SPACING, gridH = rows * SPACING;
  const distH = (gridH / USABLE_H) / 2 / tanH;
  const distW = (gridW / USABLE_W) / 2 / (tanH * aspect);
  camera.position.set(0, -SPACING * 0.04, Math.max(distH, distW) + RADIUS);
  camera.lookAt(0, -SPACING * 0.04, 0);
}

/* ---------- pointer ---------- */
const pointer = new THREE.Vector2(0, 0);       // NDC
const pointerSmooth = new THREE.Vector2(0, 0);
const raycaster = new THREE.Raycaster();
let hovered = null;
let pointerInside = false;

function setPointer(e) {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  pointerInside = true;
}
window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') setPointer(e); });
window.addEventListener('pointerleave', () => { pointerInside = false; });
document.addEventListener('mouseleave', () => { pointerInside = false; });

function pick() {
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(spheres.map(s => s.flip), false);
  return hits.length ? spheres[hits[0].object.userData.index] : null;
}

const revealEl = document.getElementById('reveal');
let revealTimer;
const HOVER_TO_FLIP = 0;     // seconds the cursor rests on a sphere before it turns (0 = instantly)
const AWAY_TO_RETURN = 1.2;  // seconds after the cursor leaves before it turns back
const SHOW_ALL = new URLSearchParams(location.search).has('letters'); // ?letters: every sphere shows its letter

function setFlip(s, on) {
  if (s.flipped === on) return;
  s.flipped = on;
  s.angleVel += on ? 2.5 : -2.5; // a little kick so it feels struck
  if (on) {
    revealEl.textContent = s.ch;
    revealEl.classList.add('on');
    clearTimeout(revealTimer);
    revealTimer = setTimeout(() => revealEl.classList.remove('on'), 1800);
  }
}

// Mouse: hover to flip (handled in tick). Touch/pen has no hover, so a tap toggles.
// A tap is a short press that didn't move; a scroll cancels the pointer and never counts.
let tapStart = null;
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse') tapStart = { x: e.clientX, y: e.clientY, t: performance.now() };
});
canvas.addEventListener('pointercancel', () => { tapStart = null; });
canvas.addEventListener('pointerup', (e) => {
  if (e.pointerType === 'mouse' || !tapStart) return;
  const moved = Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y);
  const quick = performance.now() - tapStart.t < 600;
  tapStart = null;
  if (moved > 10 || !quick) return;
  setPointer(e);
  const s = pick();
  pointerInside = false;
  if (s) { setFlip(s, !s.flipped); s.away = -3; }
});

/* ---------- phone tilt (gyroscope) ---------- */
// Tilting the phone makes every sphere lean and turn with it. The "neutral" angle slowly
// follows how the phone is being held, so it only reacts to movement, not to posture.
const tilt = { active: false, b: 0, g: 0, b0: null, g0: null, x: 0, y: 0 };
function onOrientation(e) {
  if (e.beta == null || e.gamma == null) return;
  let b = e.beta, g = e.gamma;
  const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  if (ang === 90) [b, g] = [-g, b]; else if (ang === -90 || ang === 270) [b, g] = [g, -b];
  if (tilt.b0 === null) { tilt.b0 = b; tilt.g0 = g; }
  tilt.b = b; tilt.g = g; tilt.active = true;
}
let tiltListening = false;
function listenTilt() {
  if (tiltListening) return;
  tiltListening = true;
  window.addEventListener('deviceorientation', onOrientation);
}
const D = window.DeviceOrientationEvent;
if (D && typeof D.requestPermission === 'function') {
  // iOS: permission can only be asked inside a user gesture, so ask on the first touch
  window.addEventListener('touchend', () => {
    D.requestPermission().then((r) => { if (r === 'granted') listenTilt(); }).catch(() => {});
  }, { once: true });
} else if (D) {
  listenTilt(); // Android and others: no prompt needed
}

/* ---------- animation ---------- */
const clock = new THREE.Clock();
const tmp = new THREE.Vector3();
let started = false;
let startTime = 0;

function spring(x, v, target, k, d, dt) {
  const a = -k * (x - target) - d * v;
  v += a * dt;
  x += v * dt;
  return [x, v];
}

function tick() {
  const dt = Math.min(clock.getDelta(), 1 / 30);
  const t = clock.elapsedTime;

  if (tilt.active) {
    const k = 1 - Math.exp(-dt / 3.5);                    // neutral drifts toward current pose
    tilt.b0 += (tilt.b - tilt.b0) * k;
    tilt.g0 += (tilt.g - tilt.g0) * k;
    tilt.x = THREE.MathUtils.clamp((tilt.b - tilt.b0) / 22, -1, 1);
    tilt.y = THREE.MathUtils.clamp((tilt.g - tilt.g0) / 22, -1, 1);
  }

  pointerSmooth.lerp(pointerInside ? pointer : new THREE.Vector2(0, 0), 1 - Math.pow(0.0015, dt));

  // hover detection
  const h = pointerInside ? pick() : null;
  if (h !== hovered) {
    hovered = h;
    canvas.style.cursor = h ? 'pointer' : 'default';
  }

  // world position of the pointer on the z=0 plane
  raycaster.setFromCamera(pointerSmooth, camera);
  const ray = raycaster.ray;
  const tPlane = -ray.origin.z / ray.direction.z;
  const pWorld = tmp.copy(ray.direction).multiplyScalar(tPlane).add(ray.origin);

  for (const s of spheres) {
    // entrance
    const local = started ? Math.max(0, (t - startTime - s.delay) / 1.4) : 0;
    s.appear = local >= 1 ? 1 : 1 - Math.pow(1 - local, 3);

    // sway: lean toward the cursor, stronger when close
    const dx = pWorld.x - s.home.x;
    const dy = pWorld.y - s.home.y;
    const dist = Math.hypot(dx, dy);
    const fall = 1 / (1 + dist * 0.35);
    let targetRy = THREE.MathUtils.clamp(dx * 0.11, -0.45, 0.45) * (0.5 + fall);
    let targetRx = THREE.MathUtils.clamp(-dy * 0.11, -0.45, 0.45) * (0.5 + fall);
    if (tilt.active) {
      const v = 0.8 + 0.2 * Math.sin(s.phase);            // each sphere answers a little differently
      targetRy = tilt.y * 0.75 * v;
      targetRx = tilt.x * 0.75 * v;
    }
    [s.ry, s.ryv] = spring(s.ry, s.ryv, targetRy, 30, 7, dt);
    [s.rx, s.rxv] = spring(s.rx, s.rxv, targetRx, 30, 7, dt);

    // idle breathing
    const bob = Math.sin(t * 0.8 + s.phase) * 0.035;
    const idleY = Math.sin(t * 0.37 + s.phase) * 0.06;

    s.sway.rotation.set(s.rx + Math.sin(t * 0.5 + s.phase) * 0.03, s.ry + idleY, 0);

    // flip spring (slightly under-damped → a soft settle)
    // hover dwell → flip; leave → flip back after a pause
    if (hovered === s) {
      s.dwell += dt; s.away = 0;
      if (!s.flipped && s.dwell >= HOVER_TO_FLIP) setFlip(s, true);
    } else if (!SHOW_ALL) {
      s.dwell = 0;
      if (s.flipped) { s.away += dt; if (s.away >= AWAY_TO_RETURN) setFlip(s, false); }
    }

    const target = s.flipped ? Math.PI : 0;
    [s.angle, s.angleVel] = spring(s.angle, s.angleVel, target, 38, 7.5, dt);
    s.flip.rotation.y = s.angle;

    // lift toward the camera mid-flip, and on hover
    const midFlip = Math.sin(THREE.MathUtils.clamp(s.angle, 0, Math.PI));
    s.hover += ((hovered === s ? 1 : 0) - s.hover) * (1 - Math.pow(0.002, dt));
    const lift = midFlip * 0.9 + s.hover * 0.25;

    const scale = (0.0001 + s.appear) * (1 + s.hover * 0.035);
    s.holder.scale.setScalar(scale);
    s.holder.position.set(
      s.home.x + tilt.y * 0.12,                            // a touch of parallax when tilting
      s.home.y + bob - (1 - s.appear) * 0.8 - tilt.x * 0.08,
      s.home.z + lift
    );
    // shadow sits on a wall behind, below-right of the key light; softens as the ball lifts
    s.shadow.position.set(s.home.x + 0.25, s.home.y - 0.95 + bob * 0.3, -1.4);
    s.shadow.scale.setScalar(s.appear * (1 + lift * 0.25));
    s.shadow.material.opacity = s.appear * (0.85 - lift * 0.35);
  }

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

/* ---------- boot ---------- */
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  layout();
});

async function boot() {
  // make sure the brand font is ready before glyphs are rasterised into height maps
  try {
    await document.fonts.load(`500 100px "Cinzel"`, 'ABCXYZ');
    await document.fonts.ready;
  } catch (_) { /* fall back silently */ }
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = '500 100px "Cinzel", monospace'; const a = probe.measureText('NUTEMPEROR').width;
  probe.font = '100px monospace'; const b = probe.measureText('NUTEMPEROR').width;
  const usingTrajan = Math.abs(a - b) > 1;
  console.info('[NUTEMPEROR] Cinzel loaded:', usingTrajan);

  await texturesReady;   // build after textures exist (avoids empty-texture warnings)
  gradeMaterials();
  spreadLooks();
  buildSpheres();
  layout();
  // compile everything up front so the first flip doesn't hitch
  renderer.compile(scene, camera);
  document.getElementById('loader').classList.add('done');
  started = true;
  startTime = clock.elapsedTime + 0.3;
  if (SHOW_ALL) spheres.forEach((s) => setFlip(s, true));

  tick();
}
boot();
