import { useEffect, useRef } from "react";

export type Variant = "code" | "circuit" | "globe" | "grid" | "beams" | "waves";

type Draw = (c: CanvasRenderingContext2D, w: number, h: number, t: number, a: (o: number) => string, b: (o: number) => string) => void;

// Stable pseudo-random number, so shapes don't jump between frames
const rnd = (n: number) => Math.abs(Math.sin(n * 91.345) * 47453.5453) % 1;
const TOKENS = ["const", "=>", "{ }", "</>", "git push", "async", "npm", "0", "1", "def", "return", "AWS"];

const dot = (c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, Math.max(r, 0), 0, Math.PI * 2);
  c.fill();
};

const line = (c: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string) => {
  c.strokeStyle = color;
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
};

const scenes: Record<Variant, Draw> = {
  // About: sparse, slow code rain
  code: (c, w, h, t, a, b) => {
    c.font = "13px 'JetBrains Mono', monospace";
    for (let i = 0; i < w / 120; i++) {
      const head = (t * (22 + rnd(i) * 25) + rnd(i + 9) * h) % (h + 200);
      for (let j = 0; j < 6; j++) {
        c.fillStyle = (i % 3 ? a : b)(0.35 - j * 0.055);
        c.fillText(TOKENS[(i * 7 + j) % TOKENS.length], i * 120 + 20, head - j * 24);
      }
    }
  },
  // Experience: bright data pulses across the whole circuit board
  circuit: (c, w, h, t, a, b) => {
    const gap = 90;
    for (let y = gap / 2, i = 0; y < h; y += gap, i++) {
      const bend = w * (0.2 + rnd(i) * 0.6);
      line(c, 0, y, bend, y, a(0.25));
      line(c, bend, y, bend + 40, y + 40, a(0.25));
      line(c, bend + 40, y + 40, w, y + 40, a(0.25));
      dot(c, bend, y, 3.5, a(0.7));
      const x = ((t * (0.12 + rnd(i + 4) * 0.1) + rnd(i + 8)) % 1) * w;
      const py = y + Math.min(40, Math.max(0, x - bend));
      for (let j = 0; j < 14; j++) dot(c, x - j * 5, py, 3 - j * 0.2, b(0.95 - j * 0.065));
      dot(c, x, py, 12, b(0.2));
    }
  },
  // Skills: binary matrix that lights up in waves
  globe: (c, w, h, t, a, b) => {
    c.font = "14px 'JetBrains Mono', monospace";
    for (let x = 14; x < w; x += 34) {
      for (let y = 20; y < h; y += 30) {
        const wave = Math.sin(x * 0.008 + y * 0.012 - t * 1.8);
        const bit = rnd(x + y * 7 + Math.floor(t * 1.5 + rnd(x + y))) > 0.5 ? "1" : "0";
        c.fillStyle = (wave > 0.6 ? b : a)(0.1 + Math.max(0, wave) * 0.55);
        c.fillText(bit, x, y);
      }
    }
  },
  // Projects: hexagon grid with a travelling pulse
  grid: (c, w, h, t, a, b) => {
    const r = 34, dx = r * 1.732;
    for (let row = 0; row * r * 1.5 < h + r; row++) {
      for (let col = 0; col * dx < w + dx; col++) {
        const x = col * dx + (row % 2) * (dx / 2), y = row * r * 1.5;
        const wave = Math.max(0, Math.sin((x + y) * 0.007 - t * 1.6)) ** 4;
        c.beginPath();
        for (let k = 0; k < 6; k++) {
          const angle = (Math.PI / 3) * k + Math.PI / 6;
          c.lineTo(x + Math.cos(angle) * (r - 3), y + Math.sin(angle) * (r - 3));
        }
        c.closePath();
        c.strokeStyle = a(0.14 + wave * 0.6);
        c.stroke();
        c.fillStyle = b(wave * 0.18);
        c.fill();
      }
    }
  },
  // Achievements: slow rising light beams
  beams: (c, w, h, t, a, b) => {
    for (let i = 0; i < 14; i++) {
      const x = ((i + rnd(i)) * w) / 14;
      const y = h + 160 - ((t * (40 + rnd(i + 2) * 50) + rnd(i + 5) * h) % (h + 320));
      const color = i % 2 ? a : b;
      const fade = c.createLinearGradient(0, y, 0, y + 160);
      fade.addColorStop(0, color(0.7));
      fade.addColorStop(1, color(0));
      c.fillStyle = fade;
      c.fillRect(x, y, 1.5, 160);
    }
  },
  // Contact: flowing signal waves
  waves: (c, w, h, t, a, b) => {
    for (let i = 0; i < 9; i++) {
      c.strokeStyle = (i % 2 ? a : b)(0.08 + i * 0.018);
      c.beginPath();
      for (let x = 0; x <= w; x += 12) {
        const y = h * 0.62 + i * 20 + Math.sin(x * 0.006 + t * 0.8 + i * 0.4) * 45;
        if (x) c.lineTo(x, y); else c.moveTo(x, y);
      }
      c.stroke();
    }
  },
};

const SectionBackground = ({ variant }: { variant: Variant }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, visible = false, w = 0, h = 0;

    const color = (name: string) => {
      const hsl = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return (o: number) => `hsl(${hsl} / ${Math.max(o, 0)})`;
    };

    const render = (ms: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      scenes[variant](ctx, w, h, ms / 1000, color("--primary"), color("--glow-secondary"));
      if (visible && !still) frame = requestAnimationFrame(render);
    };

    const resize = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still || !visible) render(3000);
    });
    resize.observe(canvas);

    // Animate only while on screen, to keep scrolling smooth
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(render);
    });
    view.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
    };
  }, [variant]);

  const mask = "radial-gradient(ellipse at center, rgba(0,0,0,0.3) 25%, black 75%)";

  return <canvas ref={ref} aria-hidden="true" style={["code", "beams", "waves"].includes(variant) ? { maskImage: mask, WebkitMaskImage: mask } : undefined} className="absolute inset-0 -z-10 w-full h-full pointer-events-none" />;
};

export default SectionBackground;
