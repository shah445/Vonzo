import type { JSX } from "react";
import {
  motifFor,
  paletteFor,
  type ArtMotif,
  type ArtPalette,
} from "@/lib/shop-art";
import { cn } from "@/lib/utils";

// Flat illustrations of printed products, drawn on a 400 × 300 canvas. They
// stand in for a photo until one is uploaded in the admin panel. The parts
// that matter sit in the middle, because the canvas is cropped to fill
// whatever shape it is shown in.

const PAPER = "#fffdf8";
const INK = "#17130f";
const CYAN = "#12aeea";
const MAGENTA = "#ec1e85";
const YELLOW = "#ffd60a";

const multiply = { mixBlendMode: "multiply" } as const;

interface MotifProps {
  p: ArtPalette;
}

/** The three ink dots, used as a logo on the mock-ups. */
function Dots({ x, y, r = 9 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={CYAN} style={multiply} />
      <circle cx={x + r * 1.1} cy={y} r={r} fill={MAGENTA} style={multiply} />
      <circle
        cx={x + r * 0.55}
        cy={y + r * 0.95}
        r={r}
        fill={YELLOW}
        style={multiply}
      />
    </g>
  );
}

/** A soft, flat shadow: the same shape again, dark and nudged down-right. */
const shadow = {
  fill: INK,
  opacity: 0.13,
  transform: "translate(7 9)",
} as const;

/** A line of pretend text. */
function Line({
  x,
  y,
  width,
  bold = false,
}: {
  x: number;
  y: number;
  width: number;
  bold?: boolean;
}) {
  return bold ? (
    <rect x={x} y={y} width={width} height="10" rx="5" fill={INK} />
  ) : (
    <rect
      x={x}
      y={y}
      width={width}
      height="6"
      rx="3"
      fill={INK}
      opacity="0.26"
    />
  );
}

function Cards({ p }: MotifProps) {
  return (
    <>
      <g transform="rotate(-10 200 150)">
        <rect x="86" y="98" width="212" height="132" rx="10" {...shadow} />
        <rect x="86" y="98" width="212" height="132" rx="10" fill={p.accent} />
        <circle
          cx="192"
          cy="164"
          r="28"
          fill="none"
          stroke={PAPER}
          strokeWidth="10"
        />
        <circle cx="192" cy="164" r="7" fill={PAPER} />
      </g>
      <g transform="rotate(6 200 150)">
        <rect x="106" y="76" width="212" height="132" rx="10" {...shadow} />
        <rect x="106" y="76" width="212" height="132" rx="10" fill={PAPER} />
        <path
          d="M280 76h28a10 10 0 0 1 10 10v112a10 10 0 0 1-10 10h-28z"
          fill={p.accent}
        />
        <Dots x={134} y={104} />
        <Line x={128} y={146} width={106} bold />
        <Line x={128} y={167} width={72} />
        <Line x={128} y={181} width={90} />
      </g>
    </>
  );
}

function Sheets({ p }: MotifProps) {
  return (
    <>
      <g transform="rotate(-12 200 150)">
        <rect x="116" y="50" width="152" height="208" rx="6" {...shadow} />
        <rect x="116" y="50" width="152" height="208" rx="6" fill={p.accent} />
        <rect
          x="134"
          y="70"
          width="72"
          height="9"
          rx="4.5"
          fill={PAPER}
          opacity="0.9"
        />
      </g>
      <g transform="rotate(5 200 150)">
        <rect x="130" y="42" width="152" height="208" rx="6" {...shadow} />
        <rect x="130" y="42" width="152" height="208" rx="6" fill={PAPER} />
        <path
          d="M130 48a6 6 0 0 1 6-6h140a6 6 0 0 1 6 6v92H130z"
          fill={p.accent}
          fillOpacity="0.2"
        />
        <circle cx="232" cy="100" r="34" fill={p.accent} />
        <circle cx="184" cy="114" r="22" fill={INK} />
        <Line x={146} y={158} width={98} bold />
        <Line x={146} y={179} width={120} />
        <Line x={146} y={192} width={104} />
        <Line x={146} y={205} width={82} />
        <rect x="146" y="222" width="48" height="14" rx="7" fill={p.accent} />
      </g>
    </>
  );
}

/** A sloped bar on one panel of the folded leaflet. */
function slopedBar(
  x1: number,
  x2: number,
  y: number,
  height: number,
  slope: number,
): string {
  const drop = (x2 - x1) * slope;
  return `${x1},${y} ${x2},${y + drop} ${x2},${y + drop + height} ${x1},${y + height}`;
}

function Fold({ p }: MotifProps) {
  const back = -16 / 68;
  const front = 16 / 72;
  return (
    <>
      <ellipse cx="204" cy="246" rx="122" ry="9" fill={INK} opacity="0.12" />
      {/* Three panels, zig-zagging towards and away from the viewer. */}
      <polygon points="96,86 164,70 164,236 96,224" fill={PAPER} />
      <polygon points="164,70 236,86 236,224 164,236" fill="#efe8d8" />
      <polygon points="236,86 304,70 304,236 236,224" fill={PAPER} />
      <polygon points="96,86 164,70 164,110 96,126" fill={p.accent} />
      <polygon points="164,70 236,86 236,126 164,110" fill={p.deep} />
      <polygon points="236,86 304,70 304,110 236,126" fill={p.accent} />

      <polygon points={slopedBar(108, 152, 142, 9, back)} fill={INK} />
      {[160, 172, 184].map((y) => (
        <polygon
          key={y}
          points={slopedBar(108, y === 184 ? 140 : 152, y, 5, back)}
          fill={INK}
          opacity="0.26"
        />
      ))}

      <circle cx="200" cy="166" r="21" fill={p.accent} />
      {[200, 211].map((y) => (
        <polygon
          key={y}
          points={slopedBar(178, y === 211 ? 212 : 222, y, 5, front)}
          fill={INK}
          opacity="0.26"
        />
      ))}

      <polygon points={slopedBar(248, 292, 150, 9, back)} fill={INK} />
      {[168, 180].map((y) => (
        <polygon
          key={y}
          points={slopedBar(248, 292, y, 5, back)}
          fill={INK}
          opacity="0.26"
        />
      ))}
      <polygon points={slopedBar(248, 280, 200, 13, back)} fill={p.accent} />
    </>
  );
}

function Poster({ p }: MotifProps) {
  return (
    <>
      <g transform="rotate(-9 200 150)">
        <rect x="122" y="50" width="144" height="200" rx="4" {...shadow} />
        <rect x="122" y="50" width="144" height="200" rx="4" fill={p.deep} />
      </g>
      <g transform="rotate(3 200 150)">
        <rect x="134" y="40" width="148" height="208" rx="4" {...shadow} />
        <rect x="134" y="40" width="148" height="208" rx="4" fill={PAPER} />
        <Line x={150} y={56} width={66} bold />
        <Line x={150} y={73} width={42} />
        <path d="M162 134a46 46 0 0 1 92 0z" fill={p.accent} />
        <rect x="150" y="134" width="116" height="42" fill={INK} />
        <rect x="150" y="184" width="116" height="6" fill={p.accent} />
        <rect
          x="150"
          y="196"
          width="116"
          height="6"
          fill={p.accent}
          opacity="0.6"
        />
        <rect
          x="150"
          y="208"
          width="116"
          height="6"
          fill={p.accent}
          opacity="0.3"
        />
        <Line x={150} y={226} width={52} />
        <rect x="168" y="32" width="22" height="15" rx="2" fill={INK} />
        <rect x="226" y="32" width="22" height="15" rx="2" fill={INK} />
      </g>
    </>
  );
}

function Banner({ p }: MotifProps) {
  return (
    <>
      <ellipse cx="200" cy="257" rx="92" ry="7" fill={INK} opacity="0.12" />
      <rect x="150" y="40" width="100" height="7" rx="3.5" fill={INK} />
      <rect x="156" y="47" width="88" height="192" fill={PAPER} />
      <path d="M156 47h88v76a44 44 0 0 1-88 0z" fill={p.accent} />
      <circle cx="200" cy="104" r="19" fill={PAPER} />
      <circle cx="200" cy="104" r="7" fill={p.accent} />
      <Line x={170} y={182} width={60} bold />
      <Line x={176} y={200} width={48} />
      <rect x="156" y="220" width="88" height="19" fill={p.deep} />
      <rect x="140" y="239" width="120" height="12" rx="4" fill={INK} />
      <rect x="130" y="249" width="34" height="5" rx="2.5" fill={INK} />
      <rect x="236" y="249" width="34" height="5" rx="2.5" fill={INK} />
    </>
  );
}

function Stickers({ p }: MotifProps) {
  return (
    <>
      <circle cx="156" cy="126" r="58" {...shadow} />
      <circle cx="156" cy="126" r="58" fill={PAPER} />
      <circle cx="156" cy="126" r="48" fill={p.accent} />
      <circle
        cx="156"
        cy="126"
        r="24"
        fill="none"
        stroke={PAPER}
        strokeWidth="7"
      />
      <circle cx="156" cy="126" r="6" fill={PAPER} />

      <g transform="rotate(12 262 108)">
        <rect x="220" y="66" width="84" height="84" rx="20" {...shadow} />
        <rect x="220" y="66" width="84" height="84" rx="20" fill={PAPER} />
        <rect x="228" y="74" width="68" height="68" rx="13" fill={INK} />
        <circle cx="252" cy="102" r="11" fill={CYAN} />
        <circle cx="272" cy="102" r="11" fill={MAGENTA} />
        <circle cx="262" cy="119" r="11" fill={YELLOW} />
      </g>

      <g transform="rotate(-8 236 210)">
        <rect x="168" y="184" width="138" height="54" rx="27" {...shadow} />
        <rect x="168" y="184" width="138" height="54" rx="27" fill={PAPER} />
        <rect x="175" y="191" width="124" height="40" rx="20" fill={p.deep} />
        <rect x="199" y="206" width="76" height="10" rx="5" fill={PAPER} />
      </g>

      <circle cx="110" cy="216" r="27" {...shadow} />
      <circle cx="110" cy="216" r="27" fill={PAPER} />
      <circle cx="110" cy="216" r="20" fill={YELLOW} />
    </>
  );
}

function Roll({ p }: MotifProps) {
  return (
    <>
      <rect x="130" y="118" width="218" height="64" rx="2" {...shadow} />
      <rect x="130" y="118" width="218" height="64" rx="2" fill={PAPER} />
      {[206, 262].map((x) => (
        <g key={x}>
          <rect x={x} y="128" width="44" height="44" rx="9" fill={p.accent} />
          <circle cx={x + 22} cy="150" r="8" fill={PAPER} />
        </g>
      ))}
      <path
        d="M327 128h21v44h-21a9 9 0 0 1-9-9v-26a9 9 0 0 1 9-9z"
        fill={p.accent}
      />

      <circle cx="130" cy="150" r="62" {...shadow} />
      <circle cx="130" cy="150" r="62" fill={PAPER} />
      {[52, 42, 32].map((r) => (
        <circle
          key={r}
          cx="130"
          cy="150"
          r={r}
          fill="none"
          stroke={INK}
          strokeOpacity="0.12"
          strokeWidth="2"
        />
      ))}
      <circle cx="130" cy="150" r="22" fill={p.deep} />
      <circle cx="130" cy="150" r="11" fill={p.bg} />
    </>
  );
}

function Stationery({ p }: MotifProps) {
  return (
    <>
      <g transform="rotate(-6 182 150)">
        <rect x="104" y="38" width="158" height="218" rx="4" {...shadow} />
        <rect x="104" y="38" width="158" height="218" rx="4" fill={PAPER} />
        <Dots x={126} y={62} r={8} />
        <Line x={198} y={58} width={48} />
        <Line x={210} y={70} width={36} />
        <Line x={124} y={106} width={62} bold />
        {[128, 141, 154, 167, 180].map((y, index) => (
          <Line key={y} x={124} y={y} width={index === 4 ? 78 : 118} />
        ))}
        <path
          d="M104 236h158v16a4 4 0 0 1-4 4H108a4 4 0 0 1-4-4z"
          fill={p.accent}
        />
      </g>
      <g transform="rotate(7 262 198)">
        <rect x="184" y="156" width="154" height="86" rx="5" {...shadow} />
        <rect x="184" y="156" width="154" height="86" rx="5" fill={PAPER} />
        <path
          d="M186 160l75 46 75-46"
          fill="none"
          stroke={INK}
          strokeOpacity="0.16"
          strokeWidth="2"
        />
        <rect x="308" y="166" width="20" height="24" rx="2" fill={p.accent} />
        <Line x={202} y={214} width={56} />
        <Line x={202} y={226} width={40} />
      </g>
    </>
  );
}

function Pad({ p }: MotifProps) {
  return (
    <>
      <g transform="rotate(-7 200 150)">
        <rect x="120" y="50" width="152" height="198" rx="5" {...shadow} />
        <rect x="126" y="56" width="152" height="198" rx="5" fill="#e6dfce" />
        <rect x="123" y="53" width="152" height="198" rx="5" fill="#f1ebde" />
        <rect x="120" y="50" width="152" height="198" rx="5" fill={PAPER} />
        <path
          d="M120 55a5 5 0 0 1 5-5h142a5 5 0 0 1 5 5v23H120z"
          fill={p.accent}
        />
        <circle cx="140" cy="64" r="5" fill={PAPER} />
        <rect
          x="138"
          y="98"
          width="74"
          height="7"
          rx="3.5"
          fill={INK}
          opacity="0.6"
        />
        {[122, 140, 158, 176, 194, 212, 230].map((y) => (
          <rect
            key={y}
            x="138"
            y={y}
            width="116"
            height="2"
            fill={INK}
            opacity="0.12"
          />
        ))}
      </g>
      <g transform="rotate(34 296 160)">
        <rect x="289" y="92" width="14" height="118" {...shadow} />
        <rect x="289" y="92" width="14" height="118" fill={YELLOW} />
        <rect x="289" y="92" width="14" height="16" rx="3" fill={MAGENTA} />
        <rect x="289" y="106" width="14" height="5" fill={INK} opacity="0.35" />
        <path d="M289 210h14l-7 19z" fill="#e8d3ac" />
        <path d="M293.4 222h5.2l-2.6 7z" fill={INK} />
      </g>
    </>
  );
}

function Sheet({ p }: MotifProps) {
  return (
    <>
      <rect x="116" y="44" width="168" height="212" rx="4" {...shadow} />
      <rect x="116" y="44" width="168" height="212" rx="4" fill={PAPER} />
      {/* Trim marks at the corners of the finished size. */}
      <path
        d="M124 66h10M136 54v8M266 66h10M264 54v8M124 228h10M136 232v8M266 228h10M264 232v8"
        stroke={INK}
        strokeWidth="1.2"
      />
      <circle cx="200" cy="122" r="38" fill={p.accent} />
      <path d="M200 84a38 38 0 0 1 0 76z" fill={INK} />
      <Line x={150} y={178} width={86} bold />
      <Line x={150} y={198} width={100} />
      <Line x={150} y={210} width={76} />
      <rect x="150" y="238" width="9" height="9" fill={CYAN} />
      <rect x="159" y="238" width="9" height="9" fill={MAGENTA} />
      <rect x="168" y="238" width="9" height="9" fill={YELLOW} />
      <rect x="177" y="238" width="9" height="9" fill={INK} />
    </>
  );
}

const MOTIFS: Record<ArtMotif, (props: MotifProps) => JSX.Element> = {
  cards: Cards,
  sheets: Sheets,
  fold: Fold,
  poster: Poster,
  banner: Banner,
  stickers: Stickers,
  roll: Roll,
  stationery: Stationery,
  pad: Pad,
  sheet: Sheet,
};

/** One of the drawings on a transparent background. */
export function MotifArt({
  motif,
  palette,
  className,
}: {
  motif: ArtMotif;
  palette: ArtPalette;
  className?: string;
}) {
  const Motif = MOTIFS[motif];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className={cn("size-full", className)}
    >
      <Motif p={palette} />
    </svg>
  );
}

interface ProductArtProps {
  name: string;
  slug: string;
  categorySlugs?: string[];
  imageUrl: string | null;
  /** Walk the palette in order (for a grid) instead of hashing the slug. */
  paletteIndex?: number;
  className?: string;
}

/** A product or category picture: the uploaded image, or a drawing in its place. */
export function ProductArt({
  name,
  slug,
  categorySlugs,
  imageUrl,
  paletteIndex,
  className,
}: ProductArtProps) {
  if (imageUrl) {
    return (
      <div className={cn("overflow-hidden bg-paper-deep", className)}>
        {/* Uploaded files are served as-is from /uploads; no optimiser involved. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          className="size-full object-cover"
        />
      </div>
    );
  }

  const palette = paletteFor(slug, paletteIndex);
  return (
    <div
      className={cn("overflow-hidden", className)}
      style={{ backgroundColor: palette.bg }}
    >
      <MotifArt motif={motifFor(name, categorySlugs)} palette={palette} />
    </div>
  );
}
