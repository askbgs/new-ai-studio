import type { Template, TemplateKey } from "./poster-data";

const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  // Rounded so that server and browser markup match exactly.
  return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)] as const;
};
const ring = (count: number, offset = 0) => Array.from({ length: count }, (_, i) => (i * 360) / count + offset);

/** A plate from above: shredded roti, leeks, carrot and egg. */
function Food({ t }: { t: Template }) {
  const colors = ["#f3d9a0", "#e9b65b", "#f7e6bd", "#6fa03a", "#ff7a2f", "#f3d9a0", "#d98f35", "#fff1c9"];
  return (
    <>
      <circle r="98" fill={t.pop} />
      <circle r="86" fill="#fff8ea" />
      <circle r="70" fill="#8a1c0c" />
      {Array.from({ length: 74 }, (_, i) => {
        const [x, y] = polar(Math.sqrt((i + 0.5) / 74) * 60, i * 137.508);
        return <rect key={i} x={x - 8} y={y - 3} width={16 - (i % 3) * 3} height="6" rx="1.5" fill={colors[i % colors.length]} transform={`rotate(${(i * 67) % 180} ${x} ${y})`} />;
      })}
      {[[-20, -16], [24, 14]].map(([x, y]) => (
        <g key={x}><ellipse cx={x} cy={y} rx="15" ry="13" fill="#fffdf6" /><circle cx={x + 1} cy={y} r="7" fill="#ffb319" /></g>
      ))}
    </>
  );
}

/** Beads on a hanging curve, growing towards the pendant. */
function Jewellery({ t }: { t: Template }) {
  const strand = (width: number, drop: number, top: number, n: number, size: number) =>
    Array.from({ length: n }, (_, i) => {
      const u = (i / (n - 1)) * 2 - 1;
      const y = top + drop * (1 - Math.pow(Math.abs(u), 2.1));
      const r = size * (1 - 0.45 * Math.abs(u));
      return <circle key={`${width}-${i}`} cx={(u * width).toFixed(2)} cy={y.toFixed(2)} r={r.toFixed(2)} fill={i % 2 ? t.pop : "#f6d88c"} />;
    });
  return (
    <>
      {strand(82, 118, -96, 41, 4.4)}
      {strand(62, 78, -96, 31, 3.4)}
      <g transform="translate(0 58)">
        {ring(12).map((a) => { const [x, y] = polar(27, a); return <circle key={a} cx={x} cy={y} r="5" fill="#f6d88c" />; })}
        <polygon points="0,-24 17,-17 24,0 17,17 0,24 -17,17 -24,0 -17,-17" fill="#0fa36b" />
        <polygon points="0,-24 17,-17 9,-9 -9,-9 -17,-17" fill="#7ff0bd" />
        <polygon points="24,0 17,17 9,9 9,-9 17,-17" fill="#19c484" />
        <polygon points="-24,0 -17,17 -9,9 -9,-9 -17,-17" fill="#0c8a5a" />
      </g>
    </>
  );
}

/** A kolam: dots first, then one line looping around them. */
function Festival({ t }: { t: Template }) {
  return (
    <g fill="none" stroke={t.ink} strokeWidth="2.6" strokeLinejoin="round">
      {ring(8).map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0 0C26 -30 30 -66 0 -94C-30 -66 -26 -30 0 0Z" />
          <path d="M0 -20C10 -32 10 -48 0 -60C-10 -48 -10 -32 0 -20Z" stroke={t.pop} />
        </g>
      ))}
      {ring(8, 22.5).map((a) => (
        <g key={a} transform={`rotate(${a})`}><path d="M0 -44C14 -56 14 -74 0 -84C-14 -74 -14 -56 0 -44Z" stroke={t.pop} /></g>
      ))}
      <g stroke="none" fill={t.ink}>
        {ring(8).map((a) => { const [x, y] = polar(72, a); return <circle key={a} cx={x} cy={y} r="3.4" />; })}
        {ring(8, 22.5).map((a) => { const [x, y] = polar(66, a); return <circle key={a} cx={x} cy={y} r="3.4" />; })}
        {ring(8).map((a) => { const [x, y] = polar(40, a); return <circle key={a} cx={x} cy={y} r="2.6" />; })}
        <circle r="7" fill={t.pop} />
      </g>
    </g>
  );
}

/** Three swing tags on one string. */
function Sale({ t }: { t: Template }) {
  const tag = (x: number, y: number, rotate: number, fill: string, s: number) => (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <path d="M-30 -36 0 -62 30 -36V52a6 6 0 0 1-6 6H-24a-6 6 0 0 1-6-6Z" fill={fill} />
      <circle cy="-40" r="6" fill={t.bg} />
      <path d="M-16 34 16 -10" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <circle cx="-13" cy="-4" r="7" fill="none" stroke="#fff" strokeWidth="5" /><circle cx="13" cy="28" r="7" fill="none" stroke="#fff" strokeWidth="5" />
    </g>
  );
  return (
    <>
      <path d="M-96 -92C-50 -58 40 -60 96 -96" fill="none" stroke={t.ink} strokeWidth="3" />
      {tag(-52, 18, 14, "#e5352b", 0.92)}
      {tag(52, 14, -13, "#0f8a5f", 0.92)}
      {tag(0, 26, 2, t.pop, 1.15)}
    </>
  );
}

const art: Record<TemplateKey, (p: { t: Template }) => React.ReactNode> = { food: Food, jewellery: Jewellery, festival: Festival, sale: Sale };

export function PosterArt({ template }: { template: Template }) {
  const Art = art[template.key];
  return <svg viewBox="-100 -100 200 200" className="size-full" aria-hidden><Art t={template} /></svg>;
}
