import type { DuckScene } from '@/lib/photos';

/**
 * The pictures that come taped up out of the box — one small duck scene per
 * frame, drawn rather than fetched so an empty bucket still looks furnished.
 *
 * Every scene shares one 160×120 viewBox and is sliced to fill whatever frame
 * it lands in, so a scene and an uploaded photo occupy exactly the same box.
 * Flat fills only: gradients would need ids, and ids collide once a scene is
 * drawn twice on a page.
 */

const YOLK = '#ffd977';
const YOLK_EDGE = '#e9b526';
const WING = '#ffe9b0';
const BILL = '#f5921f';
const BILL_EDGE = '#dc7c11';
const EYE = '#4d3616';
const WATER = '#cfe9e2';
const WATER_DEEP = '#b3dcd0';

interface DuckProps {
  /** Left edge of the duck, flipped or not — see the mirror transform below. */
  x: number;
  y: number;
  /** 1 draws a duck about 54 units wide. */
  s?: number;
  flip?: boolean;
}

/**
 * One duck, facing left unless flipped. The mirror is taken about the duck's
 * own centre (its box runs -3…51), so flipping turns it in place instead of
 * throwing it off the left of the scene.
 */
function Duck({ x, y, s = 1, flip = false }: DuckProps) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})${flip ? ' translate(48 0) scale(-1 1)' : ''}`}
    >
      <path d="M41 18 L51 13 L48 22 Z" fill={YOLK} stroke={YOLK_EDGE} strokeWidth="1.6" strokeLinejoin="round" />
      <ellipse cx="26" cy="22" rx="17" ry="11" fill={YOLK} stroke={YOLK_EDGE} strokeWidth="1.6" />
      <circle cx="13" cy="11" r="9.5" fill={YOLK} stroke={YOLK_EDGE} strokeWidth="1.6" />
      <path
        d="M5 8C0 8 -2.6 9.6 -2.6 11.4C-2.6 13.2 0 14.8 5 14.8Z"
        fill={BILL}
        stroke={BILL_EDGE}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M20 20c4.5-4 12-3.6 15.5 1c-3.5 4.6-12 5-15.5-1z" fill={WING} stroke={YOLK_EDGE} strokeWidth="1.3" />
      <circle cx="10.6" cy="9.6" r="1.9" fill={EYE} />
      <circle cx="11.3" cy="8.9" r="0.65" fill="#ffffff" />
      <circle cx="6.6" cy="14" r="2.1" fill="#f9b9a0" opacity="0.85" />
    </g>
  );
}

function Ripple({ x, y, w = 14 }: { x: number; y: number; w?: number }) {
  return (
    <path
      d={`M${x} ${y}q${w / 2} -3 ${w} 0`}
      fill="none"
      stroke="#8fc9bb"
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity="0.75"
    />
  );
}

function Heart({ x, y, s = 1, fill = '#f4a09a' }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M6 10.4L5.1 9.6C1.8 6.7 0 5.1 0 3.1 0 1.5 1.3 0.2 2.9 0.2c0.9 0 1.8 0.4 2.4 1.1 0.6-0.7 1.5-1.1 2.4-1.1 1.6 0 2.9 1.3 2.9 2.9 0 2-1.8 3.6-5.1 6.5L6 10.4z"
      fill={fill}
    />
  );
}

function Sun({ x, y, r = 15 }: { x: number; y: number; r?: number }) {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return {
      x1: x + Math.cos(a) * (r + 4),
      y1: y + Math.sin(a) * (r + 4),
      x2: x + Math.cos(a) * (r + 10),
      y2: y + Math.sin(a) * (r + 10),
    };
  });
  return (
    <g>
      {rays.map((l, i) => (
        <line
          key={i}
          x1={l.x1}
          y1={l.y1}
          x2={l.x2}
          y2={l.y2}
          stroke="#f6c94a"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
      <circle cx={x} cy={y} r={r} fill="#ffd23f" />
    </g>
  );
}

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#ffffff" opacity="0.9">
      <circle cx="10" cy="10" r="8" />
      <circle cx="21" cy="11" r="6.5" />
      <circle cx="0" cy="12" r="6" />
      <rect x="0" y="12" width="22" height="7" rx="3.5" />
    </g>
  );
}

function Swim() {
  return (
    <>
      <rect width="160" height="120" fill="#fff3d0" />
      <Sun x={132} y={22} r={13} />
      <Cloud x={16} y={16} s={0.85} />
      <path d="M0 66h160v54H0z" fill={WATER} />
      <path d="M0 66q20 -7 40 0t40 0t40 0t40 0v8H0z" fill={WATER_DEEP} />
      <Duck x={42} y={38} s={1.35} />
      <Ripple x={22} y={92} w={22} />
      <Ripple x={106} y={100} w={26} />
      <Ripple x={58} y={108} w={18} />
    </>
  );
}

function Sunny() {
  return (
    <>
      <rect width="160" height="120" fill="#ffeec2" />
      <Sun x={40} y={30} r={17} />
      <Cloud x={104} y={22} s={0.9} />
      <path d="M0 88h160v32H0z" fill="#f2dda2" />
      <path
        d="M0 88q22 -6 44 0t44 0t44 0t44 0v6H0z"
        fill="#e8cd8a"
      />
      {/* reeds */}
      <path d="M18 88V64M26 88V70M136 88V62M144 88V72" stroke="#9dc7a3" strokeWidth="3" strokeLinecap="round" />
      <circle cx="18" cy="61" r="4" fill="#c3dfa6" />
      <circle cx="136" cy="59" r="4" fill="#c3dfa6" />
      <Duck x={38} y={46} s={1.3} flip />
      <Heart x={112} y={44} s={1.1} />
    </>
  );
}

function Ducklings() {
  return (
    <>
      <rect width="160" height="120" fill="#fff3d0" />
      <Cloud x={112} y={14} s={0.7} />
      <path d="M0 58h160v62H0z" fill={WATER} />
      <path d="M0 58q20 -6 40 0t40 0t40 0t40 0v7H0z" fill={WATER_DEEP} />
      <Duck x={10} y={30} s={1.15} flip />
      <Duck x={80} y={54} s={0.6} flip />
      <Duck x={114} y={60} s={0.55} flip />
      <Ripple x={20} y={92} w={24} />
      <Ripple x={92} y={100} w={20} />
      <Ripple x={124} y={94} w={16} />
    </>
  );
}

function Snack() {
  return (
    <>
      <rect width="160" height="120" fill="#fff1cd" />
      <circle cx="26" cy="24" r="7" fill="#ffe3a0" />
      <circle cx="140" cy="30" r="5" fill="#ffe3a0" />
      <path d="M0 92h160v28H0z" fill="#f4e2b0" />
      <Duck x={14} y={44} s={1.3} flip />
      {/* bowl of oats */}
      <path d="M104 74h40a20 20 0 0 1-40 0z" fill={BILL} stroke={BILL_EDGE} strokeWidth="1.8" strokeLinejoin="round" />
      <ellipse cx="124" cy="74" rx="20" ry="5" fill="#ffe9b0" stroke={BILL_EDGE} strokeWidth="1.6" />
      <circle cx="116" cy="71" r="2.6" fill="#e0a94f" />
      <circle cx="126" cy="70" r="2.6" fill="#e0a94f" />
      <circle cx="133" cy="73" r="2.2" fill="#e0a94f" />
      {/* crumbs mid-air */}
      <circle cx="92" cy="60" r="2.2" fill="#e0a94f" />
      <circle cx="99" cy="52" r="1.8" fill="#e0a94f" />
      <Heart x={72} y={22} s={1.2} />
      <Heart x={62} y={34} s={0.8} fill="#f7bfae" />
    </>
  );
}

const SCENES: Record<DuckScene, () => React.JSX.Element> = {
  swim: Swim,
  sunny: Sunny,
  ducklings: Ducklings,
  snack: Snack,
};

export default function DuckArt({ scene }: { scene: DuckScene }) {
  const Scene = SCENES[scene];
  return (
    <svg
      viewBox="0 0 160 120"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className="size-full"
    >
      <Scene />
    </svg>
  );
}
