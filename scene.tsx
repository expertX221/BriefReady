import { parts } from "./folio";
import React, { useEffect, useRef } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const vert = `
varying vec3 n;varying vec3 eye;varying vec2 v;
void main(){v=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);eye=-p.xyz;gl_Position=projectionMatrix*p;}`;
const frag = `
varying vec3 n;varying vec3 eye;varying vec2 v;
uniform float time;
void main(){
vec3 N=normalize(n),V=normalize(eye),R=reflect(-V,N);
float f=pow(1.-abs(dot(N,V)),2.2);
float q=R.y*.72+R.x*.38+sin(R.z*4.+time*.6)*.23;
float h=.5+.5*sin(v.x*12.566+time*.36+R.z*2.);
vec3 a=mix(vec3(.04,.90,.78),vec3(.46,.37,1.),smoothstep(.22,.95,h));
a=mix(a,vec3(.95,.55,.93),pow(h,7.));
float l=.18+.45*pow(abs(q),2.)+.44*smoothstep(.1,.8,R.z);
l+=.4*pow(.5+.5*sin(q*10.+1.),4.);
float s=.92*exp(-abs(q-.48)*22.)+.8*exp(-abs(q+.65)*18.)+.52*exp(-abs(q-.79)*50.);
float lines=pow(.5+.5*cos(6.28318*v.y*38.),8.);
vec3 col=a*l+vec3(.79,.98,1.)*s+a*f*1.1;
col+=lines*(.04+.15*f)+pow(.5+.5*cos(6.28318*v.y*6.),140.)*.44;
col+=vec3(.12,.55,.56)*pow(.5+.5*sin(v.x*37.7-time*2.),32.)*.48;
gl_FragColor=vec4(col,1.);}`;

export function Scene({
  mode = 0,
  paused = false,
}: {
  mode?: number;
  paused?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null),
    freeze = useRef(paused);
  freeze.current = paused;
  useEffect(() => {
    const host = ref.current!,
      canvas = document.createElement("canvas");
    const compact = mode === 1 || mode === 3 || mode === 4,
      pages = mode === 2;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      host.classList.add("noGL");
      return;
    }
    host.appendChild(canvas);
    const lost = (e: Event) => {
      e.preventDefault();
      host.classList.add("noGL");
    };
    const restored = () => {
      host.classList.remove("noGL");
      dirty = true;
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    const world = new T.Scene(),
      camera = new T.PerspectiveCamera(37, 1, 0.1, 60);
    camera.position.z = 8;
    const rig = new T.Group(),
      knot = new T.Group();
    world.add(rig);
    rig.add(knot);
    const time = { value: 0 },
      metal = new T.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: { time },
      });
    if (mode === 4) {
      const lit = new T.HemisphereLight(0xeaffff, 0x7087f0, 1.95);
      world.add(lit);
      const key = new T.DirectionalLight(0xfaffff, 2.2);
      key.position.set(-4, 5, 4);
      world.add(key);
      const rim = new T.DirectionalLight(0x78afff, 2);
      rim.position.set(4, 2, -1);
      world.add(rim);
      const scale = 0.0114;
      for (const [name, x, y, z, w, h, d, r, c, angle] of parts) {
        const geometry = new RoundedBoxGeometry(
          w * scale,
          h * scale,
          d * scale,
          3,
          r * scale,
        );
        const part = new T.Mesh(
          geometry,
          new T.MeshStandardMaterial({
            color: c,
            metalness: 0.23,
            roughness: 0.28,
          }),
        );
        part.position.set(x * scale, y * scale, z * scale);
        part.rotation.z = (angle * Math.PI) / 180;
        part.userData.depth = z * scale;
        part.name = name;
        knot.add(part);
      }
    } else if (mode === 3) {
      const geometry = new T.IcosahedronGeometry(1.52, 2);
      const shell = new T.LineSegments(
        new T.WireframeGeometry(geometry),
        new T.LineBasicMaterial({
          color: 0x61eedc,
          transparent: true,
          opacity: 0.33,
        }),
      );
      geometry.dispose();
      knot.add(shell);
      const points = new T.IcosahedronGeometry(1.53, 2);
      knot.add(
        new T.Points(
          points,
          new T.PointsMaterial({ color: 0xafffec, size: 0.038 }),
        ),
      );
      knot.add(new T.Mesh(new T.OctahedronGeometry(0.88, 0), metal));
      for (let i = 0; i < 5; i++) {
        const star = new T.Mesh(
          new T.SphereGeometry(0.1, 14, 12),
          new T.MeshBasicMaterial({
            color: [0x7fffe0, 0xfec979, 0xff8399, 0xf59eeb, 0x9bcbff][i],
          }),
        );
        star.position.setFromSphericalCoords(
          1.54,
          Math.acos(0.8 - i * 0.4),
          i * 2.4,
        );
        knot.add(star);
      }
    } else if (!pages) {
      const geo = new T.TorusKnotGeometry(1.12, 0.354, 360, 64, 2, 3);
      geo.center();
      knot.add(new T.Mesh(geo, metal));
    } else {
      world.add(new T.HemisphereLight(0xffffff, 0x4875ff, 2.4));
      const sun = new T.DirectionalLight(0xffffff, 3);
      sun.position.set(4, 6, 2);
      world.add(sun);
      for (let i = 0; i < 3; i++) {
        const leaf = new T.Group();
        const g = new RoundedBoxGeometry(2.18, 0.105, 2.88, 4, 0.06);
        const m = new T.MeshStandardMaterial({
          color: [0x6848ee, 0x248ccc, 0x40edd0][i],
          roughness: 0.23,
          metalness: 0.46,
        });
        leaf.add(new T.Mesh(g, m));
        for (let j = 0; j < 6; j++) {
          const line = new T.Mesh(
            new T.BoxGeometry(
              j % 3 === 0 ? 0.82 : 1.52,
              0.012,
              j === 0 ? 0.16 : 0.055,
            ),
            new T.MeshBasicMaterial({ color: j === 0 ? 0x113747 : 0xe2ffff }),
          );
          line.position.set(j % 3 === 0 ? -0.35 : 0, 0.058, -0.96 + j * 0.35);
          leaf.add(line);
        }
        knot.add(leaf);
      }
    }
    const rings: T.Group[] = [];
    for (let i = 0; i < 3; i++) {
      const group = new T.Group(),
        rad = 2.14 + i * 0.16;
      const color = [0x73ffe0, 0xddacff, 0x81cbff][i];
      group.add(
        new T.Mesh(
          new T.TorusGeometry(rad, 0.003, 5, 160),
          new T.MeshBasicMaterial({ transparent: true, opacity: 0.4, color }),
        ),
      );
      const bead = new T.Mesh(
        new T.SphereGeometry(0.041, 16, 12),
        new T.MeshBasicMaterial({ color: 0xffffff }),
      );
      bead.position.x = rad;
      group.add(bead);
      for (let j = 1; j < 4; j++)
        bead.add(
          new T.Mesh(
            new T.SphereGeometry(0.044 + j * 0.026, 12, 10),
            new T.MeshBasicMaterial({
              color,
              transparent: true,
              opacity: 0.17 / j,
              depthWrite: false,
              blending: T.AdditiveBlending,
            }),
          ),
        );
      rig.add(group);
      rings.push(group);
    }
    const wave = new T.BufferGeometry(),
      coords = [];
    for (let j = 0; j < 52; j++)
      for (let i = 0; i < 155; i++) coords.push(i / 154, j / 51, 0);
    wave.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
    const mouse = { value: new T.Vector2(0, 0) },
      width = { value: 1 },
      size = { value: 1 };
    const field = new T.Points(
      wave,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: { time, mouse, width, size },
        vertexShader: `
 uniform float time,width,size;uniform vec2 mouse;varying vec3 tint;
 void main(){float u=position.x,w=position.y;float x=(u-.5)*width;float z=(w-.5)*6.-1.;
 float d=distance(vec2(x,z),vec2(mouse.x*width*.4,mouse.y*3.));
 float y=-1.75+.56*sin(x*.94+time*.85+w*4.)+.34*cos(x*.66+w*5.-time*.6)+.32*sin(d*3.-time*2.)*exp(-d*.48);
 tint=mix(vec3(.7,.32,1.),vec3(.05,1.,.86),smoothstep(.16,.95,u))*(.22+.65*w);
 vec4 p=modelViewMatrix*vec4(x,y,z,1.);gl_Position=projectionMatrix*p;gl_PointSize=size*(1.+w*1.5);}`,
        fragmentShader: `varying vec3 tint;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(tint,1.-smoothstep(.08,.5,d));}`,
      }),
    );
    field.frustumCulled = false;
    world.add(field);
    let px = 0,
      py = 0,
      turn = 0,
      hold = false,
      last = 0,
      angle = 0,
      seen = true,
      dirty = true,
      frame = 0,
      prev = 0,
      small = false,
      scroll = 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const resize = () => {
      const w = host.clientWidth,
        h = host.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      small = w < 760 && !compact && !pages;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      renderer.setSize(w, h, false);
      size.value = renderer.getPixelRatio();
      width.value = camera.aspect * 9;
      dirty = true;
    };
    const pointer = (e: PointerEvent) => {
      const b = host.getBoundingClientRect();
      px = ((e.clientX - b.left) / b.width) * 2 - 1;
      py = 1 - ((e.clientY - b.top) / b.height) * 2;
      if (hold) turn += (e.clientX - last) * 0.012;
      last = e.clientX;
      dirty = true;
    };
    const down = (e: PointerEvent) => {
      last = e.clientX;
      hold = true;
      host.setPointerCapture(e.pointerId);
    };
    const up = () => {
      hold = false;
    };
    const leave = () => {
      px = py = 0;
    };
    const observe = new ResizeObserver(resize);
    observe.observe(host);
    resize();
    const watch = new IntersectionObserver(([a]) => {
      seen = a.isIntersecting;
      dirty = true;
    });
    watch.observe(host);
    host.addEventListener("pointermove", pointer);
    host.addEventListener("pointerdown", down);
    host.addEventListener("lostpointercapture", up);
    host.addEventListener("pointerleave", leave);
    const tick = (ms: number) => {
      frame = requestAnimationFrame(tick);
      const still = freeze.current || reduced.matches;
      if (!seen || document.hidden || (!dirty && still) || ms - prev < 12)
        return;
      const dt = Math.min(0.045, (ms - prev) / 1000);
      prev = ms;
      dirty = false;
      if (!still) time.value += dt;
      const t = time.value,
        k = still ? 1 : 1 - Math.exp(-dt * 5);
      mouse.value.x += (px - mouse.value.x) * k;
      mouse.value.y += (py - mouse.value.y) * k;
      angle += (turn - angle) * k;
      if (!mode && !still)
        scroll +=
          (-host.getBoundingClientRect().top / host.clientHeight - scroll) * k;
      rig.position.set(
        (pages || small ? 0 : compact ? 1.51 : 1.44) * camera.aspect,
        (small ? 0.1 : compact ? 0 : 0.13) +
          Math.sin(t * 1.12) * 0.095 +
          scroll * 0.8,
        0,
      );
      rig.scale.setScalar(
        (small || pages
          ? Math.min(0.95, camera.aspect * 0.96)
          : compact
            ? 1
            : Math.min(1.03, camera.aspect * 0.526)) *
          (1 + scroll * 0.14),
      );
      const { x, y } = mouse.value;
      rig.rotation.set(y * 0.25, x * 0.38 + angle, Math.sin(t * 0.43) * 0.11);
      if (mode === 4) {
        knot.rotation.set(
          -0.24 + 0.13 * Math.cos(t * 0.76),
          0.32 - Math.atan(camera.aspect * 0.189) + 0.18 * Math.sin(t * 0.68),
          0.18 + 0.08 * Math.sin(t * 0.76),
        );
        for (const leaf of knot.children) {
          const z = leaf.userData.depth;
          leaf.position.z =
            z +
            (z < 0.2
              ? (z < -0.3 ? 2 : 1) *
                (0.082 * Math.sin(t * 1.42) - Math.abs(x) * 0.15)
              : z > 0.8
                ? 0.064 * Math.sin(t * 1.8)
                : 0);
        }
      } else if (pages) {
        knot.rotation.set(0.53, 0.55 + Math.sin(t * 0.64) * 0.28, -0.16);
        knot.children.forEach(
          (p, i) =>
            (p.position.y = (i - 1) * (0.54 + 0.22 * Math.sin(t * 1.7))),
        );
      } else
        knot.rotation.set(
          0.24 + Math.sin(0.56 * t) * 0.38 + scroll,
          -0.35 + t * 0.27,
          0.42 + t * 0.102,
        );
      rings.forEach((g, i) =>
        g.rotation.set(
          1.14 + 0.32 * Math.cos(t * 0.51 + i),
          0.38 * Math.sin(t * 0.33 + i),
          t * (0.44 + i * 0.16) + i * 2,
          "ZXY",
        ),
      );
      rings.forEach((g, i) => {
        g.rotation.z = 0.39 + i * 0.87 + t * 0.09;
        g.children[1].position.set(
          (2.14 + i * 0.16) * Math.cos(t * (0.7 + 0.1 * i) + i * 2),
          (2.14 + i * 0.16) * Math.sin(t * (0.7 + 0.1 * i) + i * 2),
          0,
        );
      });
      renderer.render(world, camera);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observe.disconnect();
      watch.disconnect();
      host.removeEventListener("pointermove", pointer);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("lostpointercapture", up);
      host.removeEventListener("pointerleave", leave);
      world.traverse((obj) => {
        if (
          obj instanceof T.Mesh ||
          obj instanceof T.Points ||
          obj instanceof T.LineSegments
        ) {
          obj.geometry.dispose();
          obj.material.dispose();
        }
      });
      metal.dispose();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [mode]);
  return (
    <div
      ref={ref}
      className={"scene scene" + (mode === 3 || mode === 4 ? 1 : mode)}
      aria-hidden="true"
    >
      <div className="fallbackOrb">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}
