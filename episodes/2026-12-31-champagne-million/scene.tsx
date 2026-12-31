// "One glass of champagne makes a million bubbles"
// claim hook -> don't count (12 Jan), weigh the gas -> 3/4 g CO2 -> 4 glasses of gas -> 0.5 mm bubbles = 6 million
// -> re-hook -> some stays dissolved: 4.3 M -> 4 of 5 slip off the surface -> 870,000 -> full model: a million
// -> tilt the glass -> CTA twice as wide
import React from "react";
import { Appear, Arrow, At, C, Chip, Counter, Emoji, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const rnd = (i: number, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** A champagne flute, bowl 260x520 at scale 1, centred on (x, y). `fizz` = number of rising bubbles, `gas` = level of plain gas instead of wine. */
const Flute: React.FC<{ x?: number; y?: number; s?: number; fizz?: number; rot?: number; level?: number; gas?: boolean; big?: number }> =
  ({ x = CX, y = 700, s = 1, fizz = 60, rot = 0, level = 1, gas = false, big = 1 }) => {
    const t = useT();
    const top = 80 + (1 - level) * 380;
    const half = (yy: number) => yy < 330 ? 118 : 118 * Math.sqrt(Math.max(0, 1 - ((yy - 330) / 190) ** 2));
    const wine = `M ${150 - half(top)} ${top} L 32 330 Q 40 505 150 520 Q 260 505 268 330 L ${150 + half(top)} ${top} Z`;
    return (
      <At x={x} y={y} rotate={rot}>
        <svg width={300 * s} height={760 * s} viewBox="0 0 300 760" style={{ overflow: "visible" }}>
          {level > 0 ? <path d={wine} fill={gas ? C.mint : C.amber} opacity={gas ? 0.45 : 0.5} /> : null}
          {Array.from({ length: fizz }, (_, i) => {
            const p = (t * (0.28 + 0.3 * rnd(i, 2)) + rnd(i, 3)) % 1;
            const yy = 505 - p * (505 - top);
            const xx = 150 + (rnd(i, 4) * 2 - 1) * (half(yy) - 14);
            return <circle key={i} cx={xx} cy={yy} r={(2.5 + 5.5 * p) * big} fill="none" stroke={C.ink} strokeWidth={2.5} opacity={0.9} />;
          })}
          <path d="M 32 40 L 32 330 Q 40 510 150 522 Q 260 510 268 330 L 268 40" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <path d="M 150 522 L 150 725 M 65 730 L 235 730" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        </svg>
      </At>
    );
  };

/** A tilted flute: the wine's surface stays level, and bubbles rise straight up. */
const Tilted: React.FC<{ rot: number; level: number }> = ({ rot, level }) => {
  const t = useT();
  const top = 80 + (1 - level) * 380;
  return (
    <At x={CX - 30} y={700} rotate={rot}>
      <svg width={270} height={684} viewBox="0 0 300 760" style={{ overflow: "visible" }}>
        <clipPath id="bowl"><path d="M 32 40 L 32 330 Q 40 505 150 520 Q 260 505 268 330 L 268 40 Z" /></clipPath>
        <g clipPath="url(#bowl)"><g transform={`rotate(${-rot} 150 ${top})`}>
          <rect x={-500} y={top} width={1300} height={1000} fill={C.amber} opacity={0.5} />
          {Array.from({ length: 170 }, (_, i) => {
            const p = (t * (0.28 + 0.3 * rnd(i, 2)) + rnd(i, 3)) % 1;
            return <circle key={i} cx={-250 + 650 * rnd(i, 4)} cy={top + 8 + (1 - p) * 420} r={2.5 + 5.5 * p} fill="none" stroke={C.ink} strokeWidth={2.5} opacity={0.9} />;
          })}
        </g></g>
        <path d="M 32 40 L 32 330 Q 40 510 150 522 Q 260 510 268 330 L 268 40" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        <path d="M 150 522 L 150 725 M 65 730 L 235 730" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      </svg>
    </At>
  );
};

const HookBody: React.FC = () => {
  const at = useAt();
  const tM = at.word("million", 1, 1.3);
  return (<>
    <Riser to={tM} volume={0.45} />
    <HookText y={270} size={104}>{"1 glass =\n**1,000,000 bubbles**"}</HookText>
    <Punch at={tM}><Flute y={775} s={0.96} fizz={110} /></Punch>
    <Sfx name="pack/cork" at={0.05} volume={0.6} />
  </>);
};

const RuleoutBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tJ = at.word("January", 1, 2.6), tW = at.word("Weigh", 1, 4);
  return (<>
    <Headline>{t < tW - 0.15 ? "Don't count them" : "Weigh the gas"}</Headline>
    <At x={CX} y={500}><Appear out={tW - 0.3} from="pop"><Counter from={1} to={1000000} t0={0.6} t1={tJ} size={130} color={C.ink} /></Appear></At>
    <At x={CX} y={640}><Appear at={0.8} out={tW - 0.3} from="fade"><Text size={56} color={C.muted}>one a second</Text></Appear></At>
    <At x={CX} y={860}><Appear at={tJ - 0.1} out={tW - 0.3} from="slam"><Chip size={84} color={C.coral}>done 12 January</Chip></Appear></At>
    <At x={CX} y={690}><Appear at={tW} from="pop"><Icon name="Scale" size={420} color={C.mint} /></Appear></At>
  </>);
};

const GasBody: React.FC = () => {
  const at = useAt();
  const tQ = at.word("three", 1, 1), tC = at.word("carbon", 1, 3);
  return (<>
    <Headline>What's in your glass</Headline>
    <Flute x={290} y={740} s={1.05} fizz={35} />
    <At x={740} y={560}><Appear at={tQ - 0.1} from="slam"><Text size={150} color={C.amber}>0.74 g</Text></Appear></At>
    <At x={740} y={700}><Appear at={tC - 0.1} from="up"><Text size={68}>dissolved CO₂</Text></Appear></At>
    <Arrow x1={590} y1={820} x2={440} y2={800} t0={tC} t1={tC + 0.5} bend={-50} />
  </>);
};

const LitreBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t4 = at.word("4", 1, 2.4);
  return (<>
    <Headline>Let it all out</Headline>
    {[0, 1, 2, 3].map((i) => {
      const a = 0.25 + i * Math.max(0.2, (t4 - 0.3) / 4);
      return <Appear key={i} at={i === 0 ? 0 : a} from="pop"><Flute x={165 + i * 250} y={650} s={0.72} fizz={0} gas level={tween(t, a, a + 0.6, 0, i === 3 ? 0.96 : 1)} /></Appear>;
    })}
    <At x={CX} y={1040}><Appear at={t4} from="up"><Text size={76} color={C.mint}>nearly 4 glasses of gas</Text></Appear></At>
  </>);
};

const DivideBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tH = at.word("half", 1, 1.4), t6 = at.word("6", 1, 3.4);
  const p = tween(t, 0.2, tH + 0.6, 0, 1);
  return (<>
    <Headline>Cut it into bubbles</Headline>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      {Array.from({ length: 150 }, (_, i) => {
        const gx = 120 + (i % 15) * 60, gy = 400 + Math.floor(i / 15) * 42;
        return <circle key={i} cx={CX + (gx - CX) * p} cy={590 + (gy - 590) * p} r={14} fill={`${C.mint}44`} stroke={C.mint} strokeWidth={3} />;
      })}
    </svg>
    <At x={CX} y={860}><Appear at={tH} from="up"><Text size={60} color={C.muted}>each 0.5 mm wide</Text></Appear></At>
    <Punch at={t6}><At x={CX} y={1010}><Appear at={t6 - 0.1} from="slam"><Text size={140} color={C.amber}>6 million</Text></Appear></At></Punch>
    <Sfx name="pack/pop-bubble" at={tH} volume={0.5} />
  </>);
};

const RehookBody: React.FC = () => {
  const at = useAt();
  const tW = at.word("where", 1, 1.8);
  return (<>
    <Headline>6 times too many</Headline>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <At key={i} x={250 + (i % 3) * 290} y={510 + Math.floor(i / 3) * 210}>
        <div style={{ width: 240, height: 160, borderRadius: 28, border: `5px solid ${i === 0 ? C.amber : C.coral}`, background: i === 0 ? `${C.amber}22` : `${C.coral}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Text size={52} color={i === 0 ? C.amber : C.coral}>1 million</Text>
        </div>
      </At>
    ))}
    <Shake at={tW}><At x={CX} y={980}><Appear at={tW - 0.05} from="up"><Text size={84} color={C.coral}>where do 5 go?</Text></Appear></At></Shake>
  </>);
};

/** What's left, as a bar on a 6-million scale. */
const Left: React.FC<{ from: number; to: number; t0: number; y?: number; label: string; tl: number }> = ({ from, to, t0, y = 1030, label, tl }) => {
  const t = useT();
  const v = tween(t, t0, t0 + 0.6, from, to);
  return (<>
    <div style={{ position: "absolute", left: 100, top: y, width: 880, height: 56, borderRadius: 28, background: C.dim, overflow: "hidden" }}>
      <div style={{ width: `${(v / 6.05) * 100}%`, height: "100%", background: C.amber, borderRadius: 28 }} />
    </div>
    <At x={CX} y={y - 70}><Appear at={tl} from="up"><Text size={84} color={C.amber}>{label}</Text></Appear></At>
  </>);
};

const StayBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tS = at.word("stays", 1, 1.7), tF = at.word("flat", 1, 3.4), t4 = at.word("4.3", 1, 5);
  return (<>
    <Headline>Some never leaves</Headline>
    <Flute x={300} y={620} s={0.74} fizz={Math.round(tween(t, 0.3, tF, 45, 0))} />
    <At x={730} y={500}><Appear at={tS} from="right"><Text size={72} color={C.coral}>2 g per liter</Text></Appear></At>
    <At x={730} y={600}><Appear at={tS + 0.3} from="fade"><Text size={56} color={C.muted}>stays dissolved</Text></Appear></At>
    <Left from={6.05} to={4.33} t0={t4 - 0.3} tl={t4 - 0.1} label="4.3 million left" />
    <Sfx name="pack/swoosh" at={t4 - 0.4} volume={0.35} />
  </>);
};

const SurfaceBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t4 = at.word("4", 1, 1.4), tS = at.word("surface", 1, 3.4), tN = at.word("no", 1, 4);
  return (<>
    <Headline color={C.coral}>The big leak</Headline>
    {/* a slab of wine with a flat surface: four molecules drift off it, one rides up in a bubble */}
    <div style={{ position: "absolute", left: 90, top: 720, width: 900, height: 330, background: `${C.amber}66`, borderTop: `8px solid ${C.amber}`, borderRadius: "0 0 40px 40px" }} />
    {[0, 1, 2, 3, 4].map((i) => {
      const x = 190 + i * 175, isBubble = i === 4;
      const go = t4 + i * 0.22;
      const y = isBubble ? tween(t, go, tN + 0.8, 960, 790) : tween(t, go, tS + 0.4 + i * 0.12, 880, 520);
      return (
        <At key={i} x={x} y={y}>
          <div style={{ width: 128, height: 128, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", border: isBubble ? `6px solid ${C.ink}` : "none" }}>
            <Text size={54} color={isBubble ? C.ink : C.coral}>CO₂</Text>
          </div>
        </At>
      );
    })}
    <At x={CX} y={400}><Appear at={t4} from="slam"><Text size={92} color={C.coral}>4 out of 5</Text></Appear></At>
    <At x={CX} y={1110}><Appear at={tN - 0.1} from="up"><Text size={56} color={C.muted}>no bubble at all</Text></Appear></At>
    <Sfx name="pack/transition-wind" at={tS - 0.3} volume={0.3} />
  </>);
};

const ResultBody: React.FC = () => {
  const at = useAt();
  const t8 = at.word("870,000", 1, 1.8);
  return (<>
    <Headline>Keep one fifth</Headline>
    <Flute x={CX} y={610} s={0.72} fizz={80} />
    <Left from={4.33} to={0.866} t0={0.4} tl={t8 - 0.1} label="870,000 bubbles" />
    <Sfx name="pack/ding" at={t8} volume={0.4} />
  </>);
};

const PayoffBody: React.FC = () => {
  const at = useAt();
  const tA = at.word("million", 1, 3.2);
  return (<>
    <Headline>The full model</Headline>
    <At x={300} y={480}><Appear from="pop"><Icon name="Calculator" size={200} color={C.muted} /></Appear></At>
    <At x={690} y={480}><Appear at={0.2} from="right"><Text size={92} color={C.ink}>870,000</Text></Appear></At>
    <At x={300} y={820}><Appear at={0.6} from="pop"><Emoji char="🍾" size={190} /></Appear></At>
    <Punch at={tA}><At x={690} y={820}><Appear at={tA - 0.1} from="slam"><Text size={112} color={C.amber} glow>1 million</Text></Appear></At></Punch>
    <At x={690} y={580}><Text size={48} color={C.muted}>your estimate</Text></At>
    <At x={690} y={930}><Appear at={1.0} from="fade"><Text size={48} color={C.muted}>the physicist's</Text></Appear></At>
    <Sfx name="pack/correct" at={tA} volume={0.35} />
  </>);
};

const TiltBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tT = at.word("Tilt", 1, 0.8), tP = at.word("pour", 1, 1.6), tX = at.word("tens", 1, 4.4);
  const rot = tween(t, tT, tT + 0.6, 0, 35);
  const lvl = tween(t, tP, tX, 0.15, 0.62);
  return (<>
    <Headline>Want more? Tilt it</Headline>
    <Tilted rot={rot} level={lvl} />
    <At x={890} y={450}><Appear at={tP - 0.2} from="drop"><div style={{ transform: "rotate(-120deg)" }}><Emoji char="🍾" size={210} /></div></Appear></At>
    <At x={CX} y={1090}><Appear at={tX} from="up"><Text size={72} color={C.mint}>+ tens of thousands</Text></Appear></At>
  </>);
};

const CtaBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tw = at.word("twice", 1, 1.2), tH = at.word("How", 1, 2.2);
  return (<>
    <Flute x={CX} y={800} s={0.96} fizz={Math.round(tween(t, tw, tw + 0.5, 90, 14))} big={tween(t, tw, tw + 0.5, 1, 2)} />
    <At x={CX} y={290}><Appear at={tw} from="pop"><Text size={92} color={C.amber}>2x wider</Text></Appear></At>
    <At x={840} y={620}><Appear at={tH} from="pop"><Text size={220} color={C.amber}>?</Text></Appear></At>
  </>);
};

const Scene: React.FC = () => (<>
  <Span from="hook"><HookBody /></Span>
  <Span from="ruleout"><RuleoutBody /></Span>
  <Span from="gas"><GasBody /></Span>
  <Span from="litre"><LitreBody /></Span>
  <Span from="divide"><DivideBody /></Span>
  <Span from="rehook"><RehookBody /></Span>
  <Span from="stay"><StayBody /></Span>
  <Span from="surface"><SurfaceBody /></Span>
  <Span from="result"><ResultBody /></Span>
  <Span from="payoff"><PayoffBody /></Span>
  <Span from="tilt"><TiltBody /></Span>
  <Span from="cta"><CtaBody /></Span>
</>);
export default Scene;
