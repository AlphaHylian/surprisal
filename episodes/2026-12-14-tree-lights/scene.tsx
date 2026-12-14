// "Why your 7-foot tree needs twice the lights"
// versus hook (5 ft vs 7 ft: 2x) -> rule out: 100 per foot, 500 vs 700, +40% -> lights cover the outside
// -> the outside is a cone, unrolled a fan -> 2.5 m2, 500 lights, 7 cm patch each -> re-hook: how fast does the fan grow?
// -> 1.4x taller and 1.4x wider -> 1.4 x 1.4 = 1.96 -> 980 not 700, 29% short -> square law -> subscribe
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const TREE = "#1F7A4D";
const TREE_EDGE = "#2FA36A";
const BULBS = [C.amber, C.coral, C.ink, C.mint];

// tree shape: 152 cm tall, 100 cm across -> width = 0.656 x height
const WR = 100 / 152.4;

/** A cone tree seen from the side, with lights on a staggered grid `sp` px apart.
 *  `lit` 0..1 shows that fraction of the lights (top to bottom); `keep` thins them (0.71 = the rule). */
const Tree: React.FC<{ cx: number; base: number; h: number; sp?: number; lit?: number; keep?: number; outline?: boolean; opacity?: number }> =
  ({ cx, base, h, sp = 30, lit = 1, keep = 1, outline = false, opacity = 1 }) => {
    const w = h * WR;
    const top = base - h;
    const dots: React.ReactNode[] = [];
    let k = 0;
    const rows = Math.floor((h - sp * 0.6) / (sp * 0.87));
    for (let j = 0; j <= rows; j++) {
      const y = top + sp * 0.6 + j * sp * 0.87;
      const half = ((y - top) / h) * (w / 2) - sp * 0.35;
      for (let x = cx - Math.floor(half / sp) * sp - ((j % 2) * sp) / 2; x <= cx + half; x += sp) {
        if (x < cx - half) continue;
        const idx = k++;
        if (y > top + lit * h) continue;
        // deterministic thinning
        if (keep < 1 && ((idx * 0.6180339887) % 1) > keep) continue;
        const col = BULBS[idx % BULBS.length];
        dots.push(<circle key={idx} cx={x} cy={y} r={sp * 0.17} fill={col} style={{ filter: `drop-shadow(0 0 ${sp * 0.25}px ${col})` }} />);
      }
    }
    return (
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity }}>
        <rect x={cx - h * 0.05} y={base} width={h * 0.1} height={h * 0.08} fill="#7A5230" />
        <polygon points={`${cx},${top} ${cx - w / 2},${base} ${cx + w / 2},${base}`} fill={outline ? "none" : TREE}
          stroke={outline ? C.muted : TREE_EDGE} strokeWidth={outline ? 5 : 4} strokeDasharray={outline ? "14 10" : undefined} strokeLinejoin="round" />
        {!outline && dots}
      </svg>
    );
  };

/** The tree's outside unrolled: a fan (sector) with its point at (cx, top), radius = slant height. */
const Fan: React.FC<{ cx: number; top: number; h: number; sp?: number; open?: number; dots?: boolean; color?: string }> =
  ({ cx, top, h, sp = 30, open = 1, dots = true, color = TREE }) => {
    const r = (h * WR) / 2;
    const s = Math.hypot(h, r);
    const fullTheta = (2 * Math.PI * r) / s;                 // 1.96 rad
    const halfCone = Math.atan(r / h);
    const th = halfCone * 2 + (fullTheta - halfCone * 2) * open; // from the cone's side view to the full fan
    const a0 = Math.PI / 2 - th / 2, a1 = Math.PI / 2 + th / 2;
    const p = (a: number, rr: number) => [cx + rr * Math.cos(a), top + rr * Math.sin(a)];
    const [x0, y0] = p(a0, s), [x1, y1] = p(a1, s);
    const pts: React.ReactNode[] = [];
    if (dots) {
      let k = 0;
      for (let y = top + sp * 0.6; y < top + s; y += sp * 0.87) {
        for (let x = cx - s; x < cx + s; x += sp) {
          const xx = x + (Math.round((y - top) / (sp * 0.87)) % 2) * sp / 2;
          const dx = xx - cx, dy = y - top;
          const rr = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
          if (rr > s - sp * 0.4 || a < a0 + 0.04 || a > a1 - 0.04) continue;
          const col = BULBS[k++ % BULBS.length];
          pts.push(<circle key={k} cx={xx} cy={y} r={sp * 0.17} fill={col} style={{ filter: `drop-shadow(0 0 ${sp * 0.25}px ${col})` }} />);
        }
      }
    }
    return (
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M ${cx} ${top} L ${x0} ${y0} A ${s} ${s} 0 0 1 ${x1} ${y1} Z`} fill={color} stroke={TREE_EDGE} strokeWidth={4} strokeLinejoin="round" />
        {pts}
      </svg>
    );
  };

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const tTwice = at.word("twice", 1, 2.0);
  return (
    <>
      <Riser to={tTwice} volume={0.45} />
      <HookText y={250} size={88}>{"5 ft vs 7 ft:\n**2× the lights**"}</HookText>
      <Camera keys={[[0, { zoom: 1 }], [at.dur, { zoom: 1.04 }]]}>
        <Tree cx={290} base={1060} h={430} sp={30} />
        <Tree cx={740} base={1060} h={602} sp={30} />
        <At x={290} y={1120}><Text size={52} color={C.ink}>5 ft</Text></At>
        <At x={740} y={1120}><Text size={52} color={C.amber} glow>7 ft</Text></At>
      </Camera>
      <Punch at={tTwice}><At x={CX} y={620}><Appear at={tTwice - 0.15} from="slam"><Chip color={C.amber} size={60}>×2</Chip></Appear></At></Punch>
      <Sfx name="pack/ding" at={tTwice} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- rule out: 100 per foot
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const t500 = at.word("500", 1, 2.2), t700 = at.word("700", 1, 2.9), t40 = at.word("40%", 1, 3.8), tDis = at.word("disagrees", 1, 5.2);
  return (
    <>
      <Headline>The shop's rule</Headline>
      <At x={CX} y={400}><Appear at={0.05} from="pop"><Chip color={C.mint} size={58}>100 lights per foot</Chip></Appear></At>
      <Shake at={tDis}>
        <Tree cx={300} base={1040} h={330} sp={30} />
        <Tree cx={760} base={1040} h={462} sp={30} keep={0.714} />
        <At x={300} y={1125}><Appear at={t500 - 0.2} from="up"><Text size={64} color={C.ink}>500</Text></Appear></At>
        <At x={760} y={1125}><Appear at={t700 - 0.2} from="up"><Text size={64} color={C.ink}>700</Text></Appear></At>
        <At x={CX} y={680}><Appear at={t40 - 0.2} from="pop"><Chip color={C.ink} text={C.bg} size={52}>+40%</Chip></Appear></At>
      </Shake>
      <At x={CX} y={490}><Appear at={tDis - 0.2} from="slam"><Text size={56} color={C.coral}>your tree disagrees</Text></Appear></At>
      <Sfx name="pack/wrong" at={tDis} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- lights cover the outside
const ContextBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tTrunk = at.word("trunk", 1, 1.0), tOutside = at.word("outside", 1, 2.2);
  return (
    <>
      <Headline>Lights go on the outside</Headline>
      <Tree cx={CX} base={1080} h={680} sp={34} lit={tween(t, tOutside - 0.3, at.dur, 0, 1)} />
      <At x={CX} y={1105}><Appear at={tTrunk - 0.2} out={tOutside - 0.2} from="slam"><Text size={80} color={C.coral}>✕</Text></Appear></At>
      <Sfx name="pack/ding-short" at={tOutside} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- a cone, unrolled: a fan
const ConeBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tCone = at.word("cone", 1, 0.8), tUnroll = at.word("Unroll", 1, 1.4), tFan = at.word("fan", 1, 2.4);
  const open = tween(t, tUnroll, tFan + 0.3, 0, 1);
  return (
    <>
      <Headline>Unroll the cone</Headline>
      <Fan cx={CX} top={330} h={560} sp={30} open={open} />
      <At x={CX} y={1100}><Appear at={tCone - 0.2} out={tFan - 0.3} from="pop"><Chip color={C.mint} size={52}>a cone</Chip></Appear></At>
      <At x={CX} y={1100}><Appear at={tFan - 0.1} from="pop"><Chip color={C.amber} size={52}>a fan</Chip></Appear></At>
      <Sfx name="pack/paper-slide" at={tUnroll} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- 2.5 m2, 500 lights, 7 cm patch
const PatchBody: React.FC = () => {
  const at = useAt();
  const t25 = at.word("2.5", 1, 3.0), t500 = at.word("500", 1, 5.0), t7 = at.word("7", 1, 6.8);
  const sp = 30;
  // the patch: a square around one light near the middle of the fan
  const px = CX, py = 330 + sp * 0.6 + 10 * sp * 0.87;
  return (
    <>
      <Headline>500 lights on 2.5 m²</Headline>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, clipPath: "inset(330px 0 850px 0)" }}>
      <Camera keys={[[0, { zoom: 1 }], [t7 - 0.3, { zoom: 1 }], [t7 + 0.5, { zoom: 2.2, x: px, y: py }], [at.dur, { zoom: 2.3, x: px, y: py }]]}>
        <Fan cx={CX} top={330} h={560} sp={sp} />
        <Appear at={t7 - 0.2} from="fade">
          <div style={{ position: "absolute", left: px - sp / 2, top: py - sp / 2, width: sp, height: sp, border: `3px solid ${C.amber}`, boxShadow: `0 0 12px ${C.amber}` }} />
          <div style={{ position: "absolute", left: px - 60, top: py + sp / 2 + 6, width: 120, textAlign: "center", fontFamily: F.bold, fontSize: 22, color: C.amber }}>7 cm</div>
        </Appear>
      </Camera>
      </div>
      <At x={CX} y={1110}><Appear at={t25 - 0.2} out={t7 - 0.4} from="up"><Chip color={C.mint} size={52}>5-foot tree: 2.5 m²</Chip></Appear></At>
      <At x={CX} y={1110}><Appear at={t7 - 0.2} from="pop"><Chip color={C.amber} size={52}>a 7 cm square each</Chip></Appear></At>
      <Sfx name="pack/counting-digital" at={t500 - 0.4} volume={0.15} dur={0.8} />
      <Sfx name="pack/ding" at={t7} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tGrows = at.word("grows", 1, 1.0), tFan = at.word("fan", 1, 2.0);
  return (
    <>
      <Headline>Tree grows. Fan grows…</Headline>
      <Tree cx={300} base={1060} h={430} outline />
      <Appear at={tGrows - 0.2} from="pop"><Tree cx={740} base={1060} h={602} outline /></Appear>
      <At x={CX} y={560}><Appear at={tFan} from="pop"><Text size={150} color={C.amber} glow>?</Text></Appear></At>
      <Sfx name="pack/suspense-sting" at={tFan} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- 1.4x taller, 1.4x wider
const Measure: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string }> = ({ x1, y1, x2, y2, color }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={6} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
  </svg>
);
const TallerBody: React.FC = () => {
  const at = useAt();
  const tTall = at.word("tall", 1, 1.6), tWide = at.word("wide", 1, 4.0);
  const hS = 430, hB = 602, base = 1040;
  return (
    <>
      <Headline>Same shape, just bigger</Headline>
      <Tree cx={290} base={base} h={hS} sp={30} />
      <Tree cx={740} base={base} h={hB} sp={30} />
      <Appear at={tTall - 0.3} from="fade"><Measure x1={490} y1={base} x2={490} y2={base - hB} color={C.amber} /></Appear>
      <At x={490} y={base - hB - 50}><Appear at={tTall - 0.2} from="pop"><Text size={56} color={C.amber}>×1.4</Text></Appear></At>
      <Appear at={tWide - 0.3} from="fade"><Measure x1={740 - (hB * WR) / 2} y1={base + 70} x2={740 + (hB * WR) / 2} y2={base + 70} color={C.amber} /></Appear>
      <At x={740} y={base + 120}><Appear at={tWide - 0.2} from="pop"><Text size={50} color={C.amber}>×1.4</Text></Appear></At>
      <Sfx name="pack/click-soft" at={tTall} volume={0.3} />
      <Sfx name="pack/click-soft-2" at={tWide} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 1.4 x 1.4 = 1.96
const SquareBody: React.FC = () => {
  const at = useAt();
  const tBoth = at.word("both", 1, 1.0), t196 = at.word("1.96", 1, 3.2), tDouble = at.word("double", 1, 4.4);
  return (
    <>
      <Headline>The fan grows both ways</Headline>
      <Camera keys={[[0, { zoom: 1 }], [at.dur, { zoom: 0.96 }]]}>
        <Fan cx={250} top={420} h={240} sp={24} />
        <Appear at={tBoth - 0.2} from="pop"><Fan cx={745} top={420} h={336} sp={24} /></Appear>
      </Camera>
      <Punch at={t196}><At x={CX} y={1050}><Appear at={t196 - 0.4} from="slam"><Chip color={C.amber} size={64}>1.4 × 1.4 = 1.96</Chip></Appear></At></Punch>
      <At x={CX} y={1140}><Appear at={tDouble - 0.2} from="up"><Text size={46} color={C.ink}>almost double</Text></Appear></At>
      <Sfx name="pack/ding" at={t196} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 980 not 700, 29% short
const NeedBody: React.FC = () => {
  const at = useAt();
  const t980 = at.word("980", 1, 2.6), t700 = at.word("700", 1, 3.6), t29 = at.word("29%", 1, 6.0);
  return (
    <>
      <Headline>What the 7-foot tree needs</Headline>
      <Tree cx={300} base={1000} h={500} sp={30} keep={0.714} />
      <Tree cx={770} base={1000} h={500} sp={30} />
      <At x={300} y={1090}><Appear at={t700 - 0.3} from="up"><Text size={60} color={C.coral}>rule: 700</Text></Appear></At>
      <At x={770} y={1090}><Appear at={0.2} from="up"><Counter from={700} to={980} t0={0.4} t1={t980} size={60} color={C.amber} /></Appear></At>
      <Punch at={t29}><At x={300} y={560}><Appear at={t29 - 0.3} from="slam"><Chip color={C.coral} size={56}>29% short</Chip></Appear></At></Punch>
      <Sfx name="pack/kaching" at={t980} volume={0.3} />
      <Sfx name="pack/wrong" at={t29} volume={0.22} />
    </>
  );
};

// ---------------------------------------------------------------- payoff: square law
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tDouble = at.word("Double", 1, 3.4), tFour = at.word("four", 1, 4.2);
  return (
    <>
      <Headline color={C.amber}>Double the tree, 4× the lights</Headline>
      <Tree cx={270} base={1060} h={300} sp={26} />
      <Appear at={tDouble - 0.2} from="pop"><Tree cx={700} base={1060} h={600} sp={26} /></Appear>
      <At x={270} y={1115}><Text size={50} color={C.ink}>×1</Text></At>
      <At x={700} y={1115}><Appear at={tFour - 0.2} from="slam"><Text size={56} color={C.amber} glow>×4</Text></Appear></At>
      <Sfx name="pack/notify-idea" at={0.2} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tFoot = at.word("foot", 1, 2.0);
  return (
    <>
      <Tree cx={CX} base={1040} h={640} sp={32} />
      <At x={CX} y={1110}><Appear at={tFoot - 0.4} from="pop"><Text size={50} color={C.muted}>lights by the foot?</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="cone"><ConeBody /></Span>
    <Span from="patch"><PatchBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="taller"><TallerBody /></Span>
    <Span from="square"><SquareBody /></Span>
    <Span from="need"><NeedBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
