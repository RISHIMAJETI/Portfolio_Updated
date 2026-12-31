import { useEffect, useMemo, useRef, useState, MutableRefObject, PointerEvent } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import * as THREE from "three";
import { techs, iconUrl, Tech } from "./skillsData";

type Spin = { x: number; y: number; vel: number; px: number; py: number; drag: boolean };
const R = 2.3;

// Reads the active theme's colours, and updates when the visitor switches theme
const readColors = () => {
  const css = getComputedStyle(document.documentElement);
  const get = (name: string) => `hsl(${css.getPropertyValue(name).trim().split(/\s+/).join(", ")})`;
  return [get("--primary"), get("--gradient-end"), get("--glow-secondary")];
};

const useThemeColors = () => {
  const [colors, setColors] = useState(readColors);
  useEffect(() => {
    const update = () => setColors(readColors());
    const watch = new MutationObserver(update);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    update();
    return () => watch.disconnect();
  }, []);
  return colors;
};

// Evenly spreads n points over a sphere
const sphere = (n: number, r: number) =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const s = Math.sqrt(1 - y * y), a = i * 2.39996;
    return new THREE.Vector3(Math.cos(a) * s * r, y * r, Math.sin(a) * s * r);
  });

const flat = (v: THREE.Vector3[]) => new Float32Array(v.flatMap((p) => [p.x, p.y, p.z]));

const Points = ({ points, color, size, blending }: { points: THREE.Vector3[]; color: string; size: number; blending: THREE.Blending }) => (
  <points>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" array={flat(points)} count={points.length} itemSize={3} />
    </bufferGeometry>
    <pointsMaterial color={color} size={size} transparent opacity={0.85} blending={blending} depthWrite={false} />
  </points>
);

const Lines = ({ points, color, opacity, blending }: { points: THREE.Vector3[]; color: string; opacity: number; blending: THREE.Blending }) => (
  <lineSegments key={points.length}>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" array={flat(points)} count={points.length} itemSize={3} />
    </bufferGeometry>
    <lineBasicMaterial color={color} transparent opacity={opacity} blending={blending} depthWrite={false} />
  </lineSegments>
);

const Node = ({ tech, position, state, onSelect }: { tech: Tech; position: THREE.Vector3; state: string; onSelect: () => void }) => {
  const anchor = useRef<THREE.Group>(null);
  const el = useRef<HTMLButtonElement>(null);
  const world = useMemo(() => new THREE.Vector3(), []);

  // Nodes on the far side fade, which gives the globe its depth
  useFrame(() => {
    if (!anchor.current || !el.current) return;
    anchor.current.getWorldPosition(world);
    const depth = (world.z / R + 1) / 2;
    el.current.style.opacity = String(state === "dim" ? 0.2 + depth * 0.2 : 0.3 + depth * 0.7);
    el.current.style.transform = `scale(${0.7 + depth * 0.4})`;
  });

  return (
    <group ref={anchor} position={position}>
      <Html center zIndexRange={[20, 0]}>
        <button
          ref={el}
          onClick={onSelect}
          aria-label={tech.name}
          className={`group relative flex w-9 h-9 sm:w-11 sm:h-11 items-center justify-center rounded-full bg-white border-2 ${
            state === "lit" ? "border-primary shadow-[0_0_22px_6px_hsl(var(--primary)/0.7)]" : "border-primary/60 shadow-[0_0_12px_hsl(var(--glow-secondary)/0.7)]"
          }`}
        >
          {iconUrl(tech.icon) ? <img src={iconUrl(tech.icon)} alt="" draggable={false} className="w-6 h-6" /> : <b className="text-slate-900">AI</b>}
          <span className="pointer-events-none absolute top-full mt-1 hidden whitespace-nowrap rounded bg-black/90 px-2 py-1 text-xs text-white group-hover:block group-focus-visible:block">
            {tech.name}
          </span>
        </button>
      </Html>
    </group>
  );
};

type CoreProps = { spin: MutableRefObject<Spin>; selected: Tech | null; onSelect: (t: Tech) => void; still: boolean; colors: string[] };

const Core = ({ spin, selected, onSelect, still, colors: COLORS }: CoreProps) => {
  // Additive glow disappears on light backgrounds, so blend normally there
  const blending = new THREE.Color(document.body ? getComputedStyle(document.body).backgroundColor : "#000").getHSL({ h: 0, s: 0, l: 0 }).l > 0.5 ? THREE.NormalBlending : THREE.AdditiveBlending;
  const globe = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const dust = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const nodes = useMemo(() => sphere(techs.length, R), []);
  const shell = useMemo(() => sphere(700, R * 0.92), []);
  const stars = useMemo(() => sphere(260, 1).map((p, i) => p.multiplyScalar(3.2 + (i % 17) / 6)), []);
  const network = useMemo(() => nodes.flatMap((p, i) => nodes.slice(i + 1).filter((q) => p.distanceTo(q) < 1.9).flatMap((q) => [p, q])), [nodes]);
  const links = useMemo(() => {
    if (!selected) return [];
    const from = nodes[techs.indexOf(selected)];
    return techs.flatMap((t, i) => (t !== selected && t.category === selected.category ? [from, nodes[i]] : []));
  }, [selected, nodes]);

  useFrame(({ pointer, clock }, delta) => {
    const s = spin.current;
    if (!s.drag) {
      s.y += s.vel + (still || selected ? 0 : delta * 0.18);
      s.vel *= 0.94; // momentum after a drag
    }
    globe.current?.rotation.set(s.x, s.y, 0);
    light.current?.position.set(pointer.x * 4, pointer.y * 4, 3);
    if (still) return;
    if (rings.current) rings.current.rotation.z = clock.elapsedTime * 0.06;
    if (dust.current) dust.current.rotation.set(pointer.y * 0.1, clock.elapsedTime * 0.02 + pointer.x * 0.15, 0);
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight ref={light} color={COLORS[0]} intensity={30} />
      <group ref={globe}>
        <mesh>
          <icosahedronGeometry args={[R * 0.55, 1]} />
          <meshStandardMaterial color={COLORS[1]} emissive={COLORS[2]} emissiveIntensity={0.45} flatShading />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[R * 0.7, 2]} />
          <meshBasicMaterial color={COLORS[1]} wireframe transparent opacity={0.18} />
        </mesh>
        <Points blending={blending} points={shell} color={COLORS[0]} size={0.025} />
        <Lines blending={blending} points={network} color={COLORS[2]} opacity={0.3} />
        <Lines blending={blending} points={links} color={COLORS[0]} opacity={1} />
        {techs.map((tech, i) => (
          <Node
            key={tech.name}
            tech={tech}
            position={nodes[i]}
            state={!selected ? "idle" : tech.category === selected.category ? "lit" : "dim"}
            onSelect={() => onSelect(tech)}
          />
        ))}
      </group>
      <group ref={rings}>
        {COLORS.map((color, i) => (
          <mesh key={color} rotation={[1.25 + i * 0.25, i * 0.6 - 0.6, 0]}>
            <torusGeometry args={[R * (1.16 + i * 0.09), 0.008, 8, 160]} />
            <meshBasicMaterial color={color} transparent opacity={0.6} />
          </mesh>
        ))}
      </group>
      <group ref={dust}>
        <Points blending={blending} points={stars} color={COLORS[1]} size={0.035} />
      </group>
    </>
  );
};

const Skills = () => {
  const [selected, setSelected] = useState<Tech | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const colors = useThemeColors();
  const spin = useRef<Spin>({ x: 0.2, y: 0, vel: 0, px: 0, py: 0, drag: false });
  const visible = useInView(box, { margin: "100px" });
  const still = !!useReducedMotion();
  const [narrow, setNarrow] = useState(window.innerWidth < 640);

  useEffect(() => {
    const resize = () => setNarrow(window.innerWidth < 640);
    const release = () => (spin.current.drag = false);
    window.addEventListener("resize", resize);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, []);

  const down = (e: PointerEvent) => Object.assign(spin.current, { drag: true, px: e.clientX, py: e.clientY, vel: 0 });
  const move = (e: PointerEvent) => {
    const s = spin.current;
    if (!s.drag) return;
    s.vel = (e.clientX - s.px) * 0.006;
    s.y += s.vel;
    s.x = THREE.MathUtils.clamp(s.x + (e.clientY - s.py) * 0.004, -0.9, 0.9);
    s.px = e.clientX;
    s.py = e.clientY;
  };

  return (
    <section id="skills" className="relative isolate overflow-hidden bg-background py-24 text-foreground">
      <div className="text-center px-4">
        <h2 className="text-3xl sm:text-5xl font-display font-bold tracking-wider text-gradient">
          MY TECH ARSENAL
        </h2>
        <p className="mt-4 text-muted-foreground font-body">An interconnected universe of technologies powering my engineering journey.</p>
        <p className="mt-3 text-xs tracking-[0.4em] text-primary font-mono">EXPLORE • CONNECT • INNOVATE</p>
      </div>

      <div
        ref={box}
        onPointerDown={down}
        onPointerMove={move}
        className="relative mx-auto max-w-5xl h-[440px] sm:h-[680px] cursor-grab active:cursor-grabbing touch-pan-y select-none"
      >
        <Canvas key={narrow ? "s" : "l"} camera={{ position: [0, 0, narrow ? 10.5 : 7.6], fov: 45 }} dpr={[1, 1.5]} frameloop={visible ? "always" : "never"}>
          <Core spin={spin} selected={selected} onSelect={setSelected} still={still} colors={colors} />
        </Canvas>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.aside
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className="absolute z-30 bottom-6 left-4 right-4 sm:left-auto sm:right-8 sm:w-80 rounded-2xl border glass neon-border backdrop-blur-xl p-5 neon-glow"
          >
            <button onClick={() => setSelected(null)} aria-label="Close" className="absolute top-3 right-3 text-muted-foreground hover:text-foreground">
              <X size={18} />
            </button>
            <p className="text-xs font-mono uppercase tracking-widest text-primary">{selected.category}</p>
            <h3 className="mt-1 text-xl font-display font-bold">{selected.name}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{selected.info}</p>
            {selected.projects && <p className="mt-3 text-sm text-primary">Used in: {selected.projects.join(", ")}</p>}
          </motion.aside>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Skills;
