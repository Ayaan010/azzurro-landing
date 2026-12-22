import { useEffect, useRef } from 'react';
import { WebGLRenderer, Scene, OrthographicCamera, PlaneGeometry, Mesh, ShaderMaterial, TextureLoader, LinearFilter, Vector2 } from 'three';
import { gsap } from '../lib/motion.js'; // shares the motion chunk
import { imageUrl } from './Img.jsx';

// WebGL renderer for the hero slider. The DOM slider owns the state (index, autoplay, controls);
// this only draws it. Each change draws the next photo across the frame like a pleated curtain:
// nine panels unfold left to right, each one squeezed into folds that flatten as it opens.
// Between changes the current photo zooms out slowly and drifts with the pointer.

const PANELS = 9;
const ZOOM_FROM = 1.08;

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform float uAspectA;
  uniform float uAspectB;
  uniform float uPlane;
  uniform float uProgress;
  uniform float uZoomA;
  uniform float uZoomB;
  uniform float uTime;
  uniform vec2 uShift;
  varying vec2 vUv;

  const float PANELS = ${PANELS.toFixed(1)};

  // object-fit: cover, scaled by zoom, with a margin so the parallax never reaches an edge
  vec2 coverUv(vec2 uv, float aspect, float zoom) {
    vec2 s = uPlane > aspect ? vec2(1.0, aspect / uPlane) : vec2(uPlane / aspect, 1.0);
    return (uv - 0.5) * s * (0.96 / zoom) + 0.5 + uShift;
  }

  void main() {
    float idx = floor(vUv.x * PANELS);
    float local = fract(vUv.x * PANELS);

    // Each panel starts a little after the one to its left, then eases open.
    float p = clamp((uProgress - idx / (PANELS - 1.0) * 0.45) / 0.55, 0.0, 1.0);
    p = p * p * (3.0 - 2.0 * p);

    // The leading edge ripples like hanging fabric while it moves.
    float edge = p + sin(vUv.y * 5.0 + uTime * 1.6 + idx * 1.3) * 0.07 * p * (1.0 - p);
    float covered = step(local, edge) * step(0.0001, p);

    // Incoming photo: compressed into the drawn part of the panel, with fold shading that fades as it opens.
    float unfold = clamp(local / max(edge, 0.0001), 0.0, 1.0);
    vec3 b = texture2D(uTexB, coverUv(vec2((idx + unfold) / PANELS, vUv.y), uAspectB, uZoomB)).rgb;
    float pleat = 0.5 + 0.5 * cos(unfold * 6.2831853 * 2.0);
    b *= 1.0 - (1.0 - p) * 0.4 * pleat;

    // Outgoing photo dims, with a soft shadow just ahead of each moving edge.
    vec3 a = texture2D(uTexA, coverUv(vUv, uAspectA, uZoomA)).rgb;
    float ahead = local - edge;
    a *= 1.0 - 0.28 * uProgress;
    a *= 1.0 - 0.4 * (1.0 - smoothstep(0.0, 0.14, ahead)) * step(0.0, ahead) * step(0.0001, p) * (1.0 - p);

    gl_FragColor = vec4(mix(a, b, covered), 1.0);
  }
`;

export default function HeroCurtain({ images, index, duration, onReady, onFail }) {
  const wrap = useRef(null);
  const goTo = useRef(null);
  const callbacks = useRef({ onReady, onFail });
  callbacks.current = { onReady, onFail };

  useEffect(() => {
    const el = wrap.current;
    const area = el.closest('.hero');
    let renderer;
    try {
      renderer = new WebGLRenderer({ antialias: false, powerPreference: 'low-power' });
    } catch {
      callbacks.current.onFail();
      return undefined;
    }
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const dpr = Math.min(window.devicePixelRatio, coarse ? 1.25 : 1.5);
    renderer.setPixelRatio(dpr);
    el.appendChild(renderer.domElement);

    const uniforms = {
      uTexA: { value: null },
      uTexB: { value: null },
      uAspectA: { value: 1 },
      uAspectB: { value: 1 },
      uPlane: { value: 1 },
      uProgress: { value: 0 },
      uZoomA: { value: ZOOM_FROM },
      uZoomB: { value: ZOOM_FROM },
      uTime: { value: 0 },
      uShift: { value: new Vector2() },
    };
    const geometry = new PlaneGeometry(2, 2);
    const material = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms });
    const scene = new Scene();
    scene.add(new Mesh(geometry, material));
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // Draws every frame while the hero is on screen (the zoom never stops); paused when it isn't.
    const tick = (time) => {
      if (!uniforms.uTexA.value) return;
      uniforms.uTime.value = time;
      renderer.render(scene, camera);
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)));
    io.observe(el);

    const ro = new ResizeObserver(() => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height);
      uniforms.uPlane.value = width / height;
    });
    ro.observe(el);

    // Reuse the exact file the browser already chose for the <img> (no second download) when it has one.
    const loader = new TextureLoader();
    const textures = new Map();
    const texture = (name) => {
      if (!textures.has(name)) {
        const img = document.querySelector(`.hero__slide[data-image="${name}"] img`);
        const url = img?.complete && img.currentSrc ? img.currentSrc : imageUrl(name, Math.min(1920, window.innerWidth * dpr));
        textures.set(
          name,
          loader.loadAsync(url).then((t) => {
            t.minFilter = LinearFilter;
            t.generateMipmaps = false;
            return t;
          }),
        );
      }
      return textures.get(name);
    };
    const setA = (t) => {
      uniforms.uTexA.value = t;
      uniforms.uAspectA.value = t.image.width / t.image.height;
      gsap.fromTo(uniforms.uZoomA, { value: ZOOM_FROM }, { value: 1, duration: duration / 1000 + 2, ease: 'none', overwrite: true });
    };

    // Transitions run one at a time; if the slide changes mid-way, the latest target runs next.
    let shown = null;
    let target = null;
    let busy = false;
    const run = async () => {
      if (busy || target === shown) return;
      busy = true;
      const name = target;
      let t;
      try {
        t = await texture(name);
      } catch {
        busy = false;
        if (!shown) callbacks.current.onFail();
        return;
      }
      if (!shown) {
        setA(t);
        shown = name;
        busy = false;
        gsap.to(el, { opacity: 1, duration: 0.6, ease: 'power2.out', onComplete: () => callbacks.current.onReady?.() });
        run();
        return;
      }
      uniforms.uTexB.value = t;
      uniforms.uAspectB.value = t.image.width / t.image.height;
      uniforms.uZoomB.value = ZOOM_FROM;
      gsap.fromTo(
        uniforms.uProgress,
        { value: 0 },
        {
          value: 1,
          duration: 1.7,
          ease: 'power1.inOut',
          onComplete: () => {
            setA(t);
            uniforms.uProgress.value = 0;
            shown = name;
            busy = false;
            run();
          },
        },
      );
    };
    goTo.current = (name) => {
      target = name;
      run();
    };

    // Pointer parallax (fine pointers only).
    let onMove;
    let onLeave;
    if (!coarse) {
      const shiftX = gsap.quickTo(uniforms.uShift.value, 'x', { duration: 1.4, ease: 'power3.out' });
      const shiftY = gsap.quickTo(uniforms.uShift.value, 'y', { duration: 1.4, ease: 'power3.out' });
      onMove = (e) => {
        shiftX((0.5 - e.clientX / window.innerWidth) * 0.024);
        shiftY((e.clientY / window.innerHeight - 0.5) * 0.024);
      };
      onLeave = () => {
        shiftX(0);
        shiftY(0);
      };
      area.addEventListener('pointermove', onMove);
      area.addEventListener('pointerleave', onLeave);
    }

    const onLost = (e) => {
      e.preventDefault();
      callbacks.current.onFail(); // the DOM slides underneath take over
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost);

    return () => {
      if (onMove) {
        area.removeEventListener('pointermove', onMove);
        area.removeEventListener('pointerleave', onLeave);
      }
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      gsap.ticker.remove(tick);
      gsap.killTweensOf([uniforms.uProgress, uniforms.uZoomA, uniforms.uShift.value, el]);
      io.disconnect();
      ro.disconnect();
      textures.forEach((p) => p.then((t) => t.dispose(), () => {}));
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      goTo.current = null;
    };
  }, [duration]);

  useEffect(() => {
    goTo.current?.(images[index]);
  }, [images, index]);

  return <div className="hero__gl" ref={wrap} aria-hidden="true" />;
}
