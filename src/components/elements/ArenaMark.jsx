// The TAC mark rebuilt as SVG from the brand logo: a ring, a rising horizon arc,
// and four pillars climbing to the right. Each part can be animated on its own.
export const BARS = [
  [-0.235, -0.179, -0.3, -0.36],
  [-0.128, -0.066, -0.41, -0.475],
  [-0.015, 0.044, -0.52, -0.588],
  [0.089, 0.169, -0.625, -0.705],
];
const BASE = 0.28;

export default function ArenaMark({ id = "arena", animate = false, ring = true, className = "", barStyle, style }) {
  const grad = `${id}-grad`;
  return (
    <svg viewBox="-1.05 -1.05 2.1 2.1" className={`${animate ? "arena-animate" : ""} ${className}`} style={style} aria-hidden="true">
      <defs>
        <linearGradient id={grad} x1="0" y1="-1" x2="0" y2="1" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ecff8f" />
          <stop offset="0.5" stopColor="#c8f031" />
          <stop offset="1" stopColor="#6e9608" />
        </linearGradient>
      </defs>
      {ring && (
        <path
          className="arena-ring"
          d="M 0 -0.969 A 0.969 0.969 0 1 1 0 0.969 A 0.969 0.969 0 1 1 0 -0.969"
          fill="none"
          stroke={`url(#${grad})`}
          strokeWidth="0.062"
          pathLength="1"
        />
      )}
      <path className="arena-arc" d="M -0.84 0.43 Q 0 0.12 0.85 0.4" fill="none" stroke={`url(#${grad})`} strokeWidth="0.065" strokeLinecap="round" pathLength="1" />
      {BARS.map(([x1, x2, tl, tr], i) => (
        <polygon
          key={i}
          className="arena-bar"
          points={`${x1},${BASE} ${x1},${tl} ${x2},${tr} ${x2},${BASE}`}
          fill={`url(#${grad})`}
          style={{ "--i": i, ...(barStyle ? barStyle(i) : null) }}
        />
      ))}
    </svg>
  );
}
