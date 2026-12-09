// "Your screen has no yellow light. So how does it show yellow?": 24-bit RGB.
// claim hook -> no yellow light, just R G B + a number each -> 0-255, 8 bits, 256 steps -> 256^3 = 16,777,216
// -> re-hook: red + green is still red + green, where's yellow? -> 3 cone types, same response -> hex FF 88 00 = orange
// -> payoff: the yellow was never there -> CTA 00 FF FF?
import React from "react";
import { Appear, At, Bits, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;

const hsv = (h: number): [number, number, number] => {
  // hue 0-360 -> rgb 0-255, full saturation and value
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * (1 - Math.max(0, Math.min(k, 4 - k, 1))));
  };
  return [f(5), f(3), f(1)];
};

/** One pixel: three light bars (red, green, blue) with their brightness, optional numbers under them. */
const Pixel: React.FC<{ r: number; g: number; b: number; size?: number; nums?: boolean; hex?: boolean }> = ({ r, g, b, size = 1, nums, hex }) => {
  const bw = 110 * size, bh = 330 * size;
  const bar = (v: number, col: (x: number) => string) => (
    <div style={{ width: bw, height: bh, borderRadius: 18 * size, background: col(v), boxShadow: v > 20 ? `0 0 ${40 * size}px ${col(v)}` : "none", border: `3px solid ${C.dim}` }} />
  );
  const lab = (v: number) => (hex ? v.toString(16).toUpperCase().padStart(2, "0") : String(v));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ display: "flex", gap: 26 * size, padding: 30 * size, borderRadius: 30 * size, background: "#05080F", border: `3px solid ${C.dim}` }}>
        {bar(r, (x) => `rgb(${x},0,0)`)}{bar(g, (x) => `rgb(0,${x},0)`)}{bar(b, (x) => `rgb(0,0,${x})`)}
      </div>
      {nums && (
        <div style={{ display: "flex", gap: 26 * size }}>
          {[r, g, b].map((v, i) => (
            <div key={i} style={{ width: bw, textAlign: "center", fontFamily: F.mono, fontSize: 52 * size, color: C.ink }}>{lab(v)}</div>
          ))}
        </div>
      )}
    </div>
  );
};

/** What the eye sees: a round swatch of the mixed colour. */
const Swatch: React.FC<{ r: number; g: number; b: number; d?: number; children?: React.ReactNode }> = ({ r, g, b, d = 240, children }) => (
  <div style={{ width: d, height: d, borderRadius: d, background: `rgb(${r},${g},${b})`, boxShadow: `0 0 60px rgba(${r},${g},${b},0.6)`,
    display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.bold, fontSize: d * 0.45, color: C.bg }}>{children}</div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const [r, g, b] = hsv((t * 160 + 40) % 360);
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={250} size={96}>{"3 lights = **16,777,216** colors"}</HookText>
      <At x={380} y={720}><Appear at={0} from="up"><Pixel r={r} g={g} b={b} /></Appear></At>
      <At x={800} y={700}><Appear at={0} from="pop"><Swatch r={r} g={g} b={b} d={230} /></Appear></At>
      <At x={800} y={890}><Appear at={0} from="fade"><Text size={42} color={C.muted}>what you see</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- no yellow light
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tY = at.word("yellow", 1, 0.8), tP = at.word("purple", 1, 1.8), tB = at.word("brown", 1, 2.4), tNum = at.word("number", 1, 4.6);
  const cross = (t0: number, label: string, col: string) => (
    <Appear at={t0 - 0.2} from="pop"><div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ width: 70, height: 70, borderRadius: 70, background: col }} /><Text size={50} color={C.ink}>{label}</Text>
      <Icon name="X" size={70} color={C.coral} stroke={3} /></div></Appear>
  );
  return (
    <>
      <Headline>No yellow light</Headline>
      <At x={290} y={450}>{cross(tY, "yellow", "#FFFF00")}</At>
      <At x={290} y={570}>{cross(tP, "purple", "#9B30FF")}</At>
      <At x={290} y={690}>{cross(tB, "brown", "#8B5A2B")}</At>
      <At x={780} y={640}><Appear at={0.05} from="right"><Pixel r={255} g={255} b={255} size={0.75} nums={false} /></Appear></At>
      <At x={780} y={950}><Appear at={tNum - 0.3} from="pop"><Chip color={C.amber} size={52}>one number each</Chip></Appear></At>
      <Sfx name="pack/access-denied" at={tY} volume={0.2} />
    </>
  );
};

// ---------------------------------------------------------------- 0-255, 8 bits, 256 steps
const LevelsBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t0 = at.word("0", 1, 2.0), t255 = at.word("255", 1, 3.2), t8 = at.word("8", 1, 4.4), t256 = at.word("256", 1, 5.6);
  const r = Math.round(tween(t, t0 - 0.2, t255, 0, 255));
  return (
    <>
      <Headline>One light, 256 steps</Headline>
      <Camera keys={[[0, { zoom: 0.8, x: CX, y: 640 }], [0.8, { zoom: 1.05, x: CX, y: 640 }]]}>
        <At x={CX} y={620}><Appear at={0.05} from="fade"><Pixel r={r} g={0} b={0} nums /></Appear></At>
      </Camera>
      <At x={CX} y={1010}><Appear at={t8 - 0.3} from="up"><Bits n={8} t0={t8 - 0.3} t1={t8 + 0.4} color={C.mint} size={56} /></Appear></At>
      <Punch at={t256}><At x={CX} y={1120}><Appear at={t256 - 0.3} from="slam"><Text size={64} color={C.amber}>2⁸ = 256 steps</Text></Appear></At></Punch>
    </>
  );
};

// ---------------------------------------------------------------- 256 x 256 x 256
const MultiplyBody: React.FC = () => {
  const at = useAt();
  const tR = at.word("red", 1, 0.9), tG = at.word("green", 1, 2.0), tB = at.word("blue", 1, 3.1), tN = at.word("16,777,216", 1, 4.3);
  const n = (t0: number, col: string) => (
    <Appear at={t0 - 0.4} from="pop"><div style={{ fontFamily: F.mono, fontSize: 92, color: col, textShadow: `0 0 24px ${col}` }}>256</div></Appear>
  );
  return (
    <>
      <Headline>Every mix</Headline>
      <At x={CX} y={520}><div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        {n(tR, "#FF3B3B")}<Appear at={tG - 0.4} from="fade"><Text size={70} color={C.muted}>×</Text></Appear>
        {n(tG, "#3BFF5A")}<Appear at={tB - 0.4} from="fade"><Text size={70} color={C.muted}>×</Text></Appear>
        {n(tB, "#4B7BFF")}</div></At>
      <Punch at={tN}><At x={CX} y={760}><Appear at={tN - 0.8} from="fade"><Counter from={0} to={16777216} t0={tN - 0.8} t1={tN + 0.2} size={140} color={C.amber} comma /></Appear></At></Punch>
      <At x={CX} y={940}><Appear at={tN + 0.2} from="up"><Text size={54} color={C.ink}>different colors</Text></Appear></At>
      <At x={CX} y={1080}><Appear at={tN + 0.5} from="pop"><Text size={44} color={C.muted}>3 × 8 = 24 bits per pixel</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- re-hook: where's yellow?
const RehookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tTog = at.word("together", 1, 1.4), tQ = at.word("yellow", 1, 4.0);
  const off = tween(t, tTog - 0.4, tTog + 0.4, 190, 95);
  return (
    <>
      <Headline>Where's the yellow?</Headline>
      <At x={CX} y={660}>
        <div style={{ position: "relative", width: 700, height: 460, isolation: "isolate" }}>
          <div style={{ position: "absolute", left: 350 - off - 170, top: 60, width: 340, height: 340, borderRadius: 340, background: "#FF0000", mixBlendMode: "screen" }} />
          <div style={{ position: "absolute", left: 350 + off - 170, top: 60, width: 340, height: 340, borderRadius: 340, background: "#00FF00", mixBlendMode: "screen" }} />
        </div>
      </At>
      <At x={CX} y={1040}><Appear at={tQ - 0.5} from="slam"><Text size={110} color={C.amber} glow>?</Text></Appear></At>
      <Sfx name="pack/whoosh-soft" at={tTog - 0.4} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- the eye
const Sensors: React.FC<{ label: string; t0: number; vals: number[]; children: React.ReactNode }> = ({ label, t0, vals, children }) => {
  const t = useT();
  const k = tween(t, t0, t0 + 0.6, 0, 1);
  const cols = ["#FF5050", "#50FF70", "#5080FF"];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      {children}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 16, height: 240 }}>
        {vals.map((v, i) => <div key={i} style={{ width: 62, height: Math.max(6, 240 * v * k), borderRadius: 10, background: cols[i] }} />)}
      </div>
      <Text size={44} color={C.ink}>{label}</Text>
    </div>
  );
};
const EyeBody: React.FC = () => {
  const at = useAt();
  const tFull = at.word("Full", 1, 3.2), tYel = at.word("yellow", 1, 5.4), tBrain = at.word("brain", 1, 7.0);
  const vals = [0.95, 0.8, 0.05];
  return (
    <>
      <Headline>Your eye: 3 sensors</Headline>
      <At x={CX} y={400}><Appear at={0.05} from="pop"><Icon name="Eye" size={150} color={C.ink} /></Appear></At>
      <At x={290} y={760}><Appear at={tFull - 0.3} from="left"><Sensors label="red + green" t0={tFull} vals={vals}>
        <div style={{ display: "flex", gap: 10 }}><div style={{ width: 60, height: 60, borderRadius: 60, background: "#FF0000" }} /><div style={{ width: 60, height: 60, borderRadius: 60, background: "#00FF00" }} /></div>
      </Sensors></Appear></At>
      <At x={CX} y={760}><Appear at={tYel - 0.2} from="pop"><Text size={90} color={C.mint}>=</Text></Appear></At>
      <At x={790} y={760}><Appear at={tYel - 0.4} from="right"><Sensors label="yellow light" t0={tYel - 0.3} vals={vals}>
        <div style={{ width: 60, height: 60, borderRadius: 60, background: "#FFE000" }} /></Sensors></Appear></At>
      <At x={CX} y={1090}><Appear at={tBrain - 0.3} from="slam"><Chip color={C.amber} size={56}>your brain: yellow</Chip></Appear></At>
      <Sfx name="reveal" at={tBrain - 0.2} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- the colour code
const CodeBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tHex = at.word("hex", 1, 2.4), t255 = at.word("255", 1, 3.6), tSo = at.word("So", 1, 4.4), tRed = at.word("red", 1, 6.4), tHalf = at.word("half", 1, 7.2),
    tNo = at.word("no", 1, 8.0), tOr = at.word("Orange", 1, 8.8);
  const r = t > tRed - 0.2 ? 255 : 0, g = t > tHalf - 0.2 ? 136 : 0;
  const pair = (s: string, col: string, t0: number) => (
    <Appear at={t0} from="pop"><span style={{ fontFamily: F.mono, fontSize: 120, color: col, padding: "0 14px" }}>{s}</span></Appear>
  );
  return (
    <>
      <Headline>A color code</Headline>
      <At x={CX} y={440}><div style={{ display: "flex", alignItems: "center" }}>
        <Appear at={0.05} from="fade"><span style={{ fontFamily: F.mono, fontSize: 120, color: C.muted }}>#</span></Appear>
        {pair("FF", "#FF5050", tHex - 0.3)}{pair("88", "#50FF70", tSo)}{pair("00", "#5080FF", tSo + 0.3)}</div></At>
      <At x={CX} y={590}><Appear at={t255 - 0.3} from="up"><Text size={56} color={C.amber}>FF = 255</Text></Appear></At>
      <At x={380} y={880}><Appear at={tSo} from="up"><Pixel r={r} g={g} b={0} size={0.6} nums /></Appear></At>
      <At x={790} y={850}><Appear at={tNo - 0.1} from="pop"><Swatch r={255} g={136} b={0} d={220} /></Appear></At>
      <At x={790} y={1060}><Appear at={tOr - 0.2} from="slam"><Text size={60} color={C.amber}>orange</Text></Appear></At>
      <Sfx name="pack/digits" at={tHex - 0.3} volume={0.2} dur={1.0} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tColors = at.word("colors", 1, 3.0), tNever = at.word("never", 1, 5.0);
  const [r, g, b] = hsv((t * 120) % 360);
  const yellowGone = t > tNever - 0.3;
  return (
    <>
      <Headline>3 lights, 256 steps</Headline>
      <At x={CX} y={560}><Appear at={0.05} from="fade"><Pixel r={yellowGone ? 255 : r} g={yellowGone ? 255 : g} b={yellowGone ? 0 : b} size={0.85} /></Appear></At>
      <Punch at={tColors}><At x={CX} y={900}><Appear at={tColors - 0.4} from="slam"><Text size={110} color={C.amber} glow>16,777,216</Text></Appear></At></Punch>
      <At x={CX} y={1070}><Appear at={tNever - 0.3} from="pop"><Text size={54} color={C.ink}>no yellow light, ever</Text></Appear></At>
      <Sfx name="pack/correct" at={tColors} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tCode = at.word("zero", 1, 1.4);
  return (
    <>
      <Headline>Your turn</Headline>
      <At x={CX} y={560}><Appear at={tCode - 0.3} from="up"><div style={{ display: "flex", alignItems: "center" }}>
        <span style={{ fontFamily: F.mono, fontSize: 120, color: C.muted }}>#</span>
        <span style={{ fontFamily: F.mono, fontSize: 120, color: "#FF5050", padding: "0 14px" }}>00</span>
        <span style={{ fontFamily: F.mono, fontSize: 120, color: "#50FF70", padding: "0 14px" }}>FF</span>
        <span style={{ fontFamily: F.mono, fontSize: 120, color: "#5080FF", padding: "0 14px" }}>FF</span></div></Appear></At>
      <At x={CX} y={860}><Appear at={tCode + 0.4} from="pop"><Text size={220} color={C.amber} glow>?</Text></Appear></At>
      <Sfx name="pack/message" at={0.2} volume={0.3} />
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="levels"><LevelsBody /></Span>
    <Span from="multiply"><MultiplyBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="eye"><EyeBody /></Span>
    <Span from="code"><CodeBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
