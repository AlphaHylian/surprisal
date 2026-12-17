// "Taking turns isn't fair. Here's the order that is"
// versus hook (take turns vs ABBA) -> rule out: turns feel fair -> 8 chocolates worth 8..1
// -> take turns 20-16 -> ABBA ABBA 18-18 -> re-hook: best worth 64 -> 106-98 -> ABBA BAAB 102-102
// -> rule: copy and swap -> tennis, penalties -> payoff -> CTA subscribe
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, Emoji, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const LIN = [8, 7, 6, 5, 4, 3, 2, 1];
const SQ = [64, 49, 36, 25, 16, 9, 4, 1];
const KID = { A: C.mint, B: C.ink } as const;

const sum = (order: string, vals: number[], who: "A" | "B") => vals.reduce((s, v, i) => s + (order[i] === who ? v : 0), 0);

/** One chocolate: a rounded square with its points; border in the colour of the kid who took it. */
const Choc: React.FC<{ v: number; who?: "A" | "B" | null; size?: number }> = ({ v, who, size = 104 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.28, background: "radial-gradient(circle at 35% 30%, #7a4a2e, #3d2416)",
    border: `6px solid ${who ? KID[who] : "#5a3a26"}`, display: "flex", alignItems: "center", justifyContent: "center",
    boxShadow: who ? `0 0 22px ${KID[who]}66` : "0 10px 20px #0008" }}>
    <span style={{ fontFamily: F.bold, fontSize: size * (v >= 10 ? 0.4 : 0.46), color: "#F7E3C8" }}>{v}</span>
  </div>
);

/** A letter box in the picking order. */
const Letter: React.FC<{ c: string; on: boolean; hi?: boolean; size?: number }> = ({ c, on, hi, size = 104 }) => (
  <div style={{ width: size, height: size * 0.8, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center",
    background: on ? (c === "A" ? `${C.mint}33` : `${C.ink}22`) : C.dim, border: `4px solid ${hi ? C.amber : on ? KID[c as "A" | "B"] : C.dim}`,
    fontFamily: F.bold, fontSize: size * 0.5, color: on ? KID[c as "A" | "B"] : C.muted }}>{c}</div>
);

/** Row of 8 chocolates (best first) with the order under them; pick i is revealed at times[i]. */
const Board: React.FC<{ order: string; vals: number[]; times: number[]; y?: number; hi?: number[]; size?: number }> = ({ order, vals, times, y = 560, hi = [], size = 104 }) => {
  const t = useT();
  const gap = 14, w = 8 * size + 7 * gap;
  return (
    <At x={CX} y={y}>
      <div style={{ width: w, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", gap }}>{vals.map((v, i) => <Choc key={i} v={v} size={size} who={t >= times[i] ? (order[i] as "A" | "B") : null} />)}</div>
        <div style={{ display: "flex", gap }}>{vals.map((_, i) => <Letter key={i} c={order[i]} size={size} on={t >= times[i]} hi={hi.includes(i)} />)}</div>
      </div>
    </At>
  );
};

/** A and B totals. */
const Totals: React.FC<{ a: number; b: number; at: number; atB?: number; y?: number; tie?: boolean }> = ({ a, b, at, atB, y = 900, tie }) => (
  <>
    <At x={300} y={y}><Appear at={at} from="up">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <Text size={50} color={C.mint}>Kid A</Text>
        <Counter from={0} to={a} t0={at} t1={at + 0.5} size={130} color={tie ? C.amber : a > b ? C.coral : C.mint} />
      </div>
    </Appear></At>
    <At x={780} y={y}><Appear at={atB ?? at} from="up">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <Text size={50} color={C.ink}>Kid B</Text>
        <Counter from={0} to={b} t0={atB ?? at} t1={(atB ?? at) + 0.5} size={130} color={tie ? C.amber : C.ink} />
      </div>
    </Appear></At>
  </>
);

const all = (t: number) => Array(8).fill(t);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const tWin = at.word("win", 1, 2.4);
  return (
    <>
      <Riser to={tWin} volume={0.45} />
      <HookText y={270} size={100}>{"Take turns\nvs **ABBA**"}</HookText>
      <Board order="ABABABAB" vals={LIN} times={all(0)} y={620} size={96} />
      <At x={CX} y={800}><Text size={56} color={C.coral}>A 20 · B 16</Text></At>
      <Board order="ABBABAAB" vals={LIN} times={all(0)} y={1000} size={96} />
      <Punch at={tWin}><At x={CX} y={1160}><Appear at={tWin - 0.3} from="pop"><Text size={56} color={C.amber}>A 18 · B 18</Text></Appear></At></Punch>
      <Sfx name="pack/ding" at={tWin} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tNot = at.word("isnt", 1, 2.6);
  return (
    <>
      <Headline>Taking turns = fair?</Headline>
      <Board order="ABABABAB" vals={LIN} times={LIN.map((_, i) => 0.1 + i * 0.18)} y={640} />
      <At x={CX} y={960}><Appear at={0.3} out={tNot - 0.1} from="pop"><Icon name="Check" size={180} color={C.mint} /></Appear></At>
      <Shake at={tNot}><At x={CX} y={960}><Appear at={tNot} from="slam"><Icon name="X" size={200} color={C.coral} /></Appear></At></Shake>
      <Sfx name="pack/wrong" at={tNot} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- context: 8 chocolates worth 8..1
const ContextBody: React.FC = () => {
  const at = useAt();
  const tBest = at.word("best", 2, 3.4), tWorst = at.word("worst", 1, 5.0);
  return (
    <>
      <Headline>8 chocolates, 2 kids</Headline>
      <At x={CX} y={520}><Appear at={0.05} from="pop">
        <div style={{ width: 640, height: 300, borderRadius: 150, background: `radial-gradient(circle, #b3262f, #6e141b)`, border: `10px solid #e0b354`,
          display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 14, padding: "30px 60px", boxSizing: "border-box" }}>
          {LIN.map((v, i) => <Appear key={i} at={0.2 + i * 0.08} from="pop"><Choc v={v} size={90} /></Appear>)}
        </div>
      </Appear></At>
      <At x={300} y={880}><Appear at={0.6} from="left"><div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}><Icon name="Smile" size={130} color={C.mint} /><Text size={50} color={C.mint}>Kid A</Text></div></Appear></At>
      <At x={780} y={880}><Appear at={0.8} from="right"><div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}><Icon name="Smile" size={130} color={C.ink} /><Text size={50} color={C.ink}>Kid B</Text></div></Appear></At>
      <At x={CX} y={1030}><Appear at={tBest - 0.3} from="up"><Text size={54} color={C.amber}>best = 8 points … worst = 1</Text></Appear></At>
      <Sfx name="pack/pop" at={tBest} volume={0.25} />
      <Sfx name="pack/pop-2" at={tWorst} volume={0.2} />
    </>
  );
};

// ---------------------------------------------------------------- take turns
const TurnsBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const w = (s: string, n: number, f: number) => at.word(s, n, f);
  const times = [w("8", 1, 1.4), w("7", 1, 4.0), w("6", 1, 1.8), w("5", 1, 4.3), w("4", 1, 2.1), w("3", 1, 4.6), w("2", 1, 2.5), w("1", 1, 4.9)].map((x) => x - 0.15);
  const t20 = w("20", 1, 3.2), t16 = w("16", 1, 5.6), tRound = w("round", 1, 7.6);
  const pairs = t > tRound - 1.4;
  return (
    <>
      <Headline>Take turns</Headline>
      <Board order="ABABABAB" vals={LIN} times={times} y={560} />
      {pairs && [0, 1, 2, 3].map((i) => (
        <At key={i} x={CX - 3 * 118 + i * 236} y={790}><Appear at={tRound - 1.4 + i * 0.15} from="pop"><Chip color={C.coral} text={C.ink} size={40}>A +1</Chip></Appear></At>
      ))}
      <Totals a={20} b={16} at={t20 - 0.3} atB={t16 - 0.3} y={1000} />
      {[0, 1, 2, 3].map((i) => <Sfx key={i} name="pack/click-soft" at={tRound - 1.4 + i * 0.15} volume={0.2} />)}
    </>
  );
};

// ---------------------------------------------------------------- ABBA ABBA
const AbbaBody: React.FC = () => {
  const at = useAt();
  const tTwice = at.word("twice", 1, 1.2), tAgain = at.word("again", 1, 3.6), t18 = at.word("18", 1, 4.6);
  const times = [0.3, tTwice, tTwice + 0.15, tTwice + 0.6, tAgain - 0.4, tAgain - 0.25, tAgain - 0.1, tAgain + 0.05];
  return (
    <>
      <Headline>A, B, B, A</Headline>
      <Board order="ABBAABBA" vals={LIN} times={times} y={560} hi={[1, 2, 5, 6]} />
      <Totals a={18} b={18} at={t18 - 0.4} y={960} tie />
      <Sfx name="pack/correct" at={t18} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook: best worth 64
const RehookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t64 = at.word("64", 1, 3.0), t49 = at.word("49", 1, 3.8);
  const vals = t < t64 - 0.2 ? LIN : SQ;
  return (
    <>
      <Headline>Fixed?</Headline>
      <Camera keys={[[0, { zoom: 1 }], [t64 - 0.2, { zoom: 1 }], [t64 + 0.4, { zoom: 1.25, x: 300, y: 560 }], [at.dur, { zoom: 1.25, x: 380, y: 560 }]]}>
        <Board order="ABBAABBA" vals={vals} times={all(0)} y={560} />
      </Camera>
      <At x={CX} y={980}><Appear at={t64 - 0.3} from="slam"><Text size={80} color={C.amber} glow>the best one = 64</Text></Appear></At>
      <Sfx name="pack/suspense-sting" at={t64} volume={0.3} />
      <Sfx name="pack/pop" at={t49} volume={0.2} />
    </>
  );
};

const AbbaSqBody: React.FC = () => {
  const at = useAt();
  const t106 = at.word("106", 1, 1.0), tAhead = at.word("ahead", 1, 3.0);
  return (
    <>
      <Headline>A, B, B, A, A, B, B, A</Headline>
      <Board order="ABBAABBA" vals={SQ} times={all(0)} y={560} />
      <Totals a={106} b={98} at={t106 - 0.4} y={960} />
      <Shake at={tAhead}><At x={300} y={770}><Appear at={tAhead - 0.2} from="pop"><Chip color={C.coral} text={C.ink} size={44}>ahead again</Chip></Appear></At></Shake>
      <Sfx name="pack/wrong" at={tAhead} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- flip the second half
const MirrorBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tFlip = at.word("flip", 1, 0.6), tB = at.word("start", 1, 2.0), t102 = at.word("102", 1, 5.0), tTied = at.word("Tied", 1, 6.0);
  const order = t < tB - 0.3 ? "ABBAABBA" : "ABBABAAB";
  return (
    <>
      <Headline>Flip the second half</Headline>
      <Board order={order} vals={SQ} times={all(0)} y={560} hi={t > tFlip ? [4, 5, 6, 7] : []} />
      <Totals a={102} b={102} at={t102 - 0.4} y={960} tie />
      <Punch at={tTied}><At x={CX} y={770}><Appear at={tTied - 0.2} from="slam"><Text size={70} color={C.amber} glow>tied</Text></Appear></At></Punch>
      <Sfx name="pack/swoosh-clean" at={tB - 0.3} volume={0.3} />
      <Sfx name="pack/correct" at={tTied} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- the rule: copy and swap
const RuleBody: React.FC = () => {
  const at = useAt();
  const tCopy = at.word("copy", 1, 0.8), tSwap = at.word("swap", 1, 1.8), tLayer = at.word("layer", 1, 4.6);
  const rows = ["A", "AB", "ABBA", "ABBABAAB"];
  return (
    <>
      <Headline>Copy, then swap</Headline>
      {rows.map((r, k) => (
        <At key={r} x={CX} y={440 + k * 170}><Appear at={k === 0 ? 0.1 : tCopy + (k - 1) * ((tLayer - tCopy) / 3)} from="left">
          <div style={{ display: "flex", gap: 12 }}>
            {r.split("").map((c, i) => <Letter key={i} c={c} on size={96} hi={k > 0 && i >= r.length / 2} />)}
          </div>
        </Appear></At>
      ))}
      <At x={CX} y={1060}><Appear at={tSwap - 0.2} from="fade"><Text size={44} color={C.amber}>amber = the copy, letters swapped</Text></Appear></At>
      <Sfx name="pack/whoosh-tiny" at={tCopy} volume={0.25} />
      <Sfx name="pack/whoosh-tiny" at={tCopy + (tLayer - tCopy) / 3} volume={0.25} />
      <Sfx name="pack/whoosh-tiny" at={tCopy + (2 * (tLayer - tCopy)) / 3} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- real use
const RealBody: React.FC = () => {
  const at = useAt();
  const tTennis = at.word("Tennis", 1, 0.2), tFootball = at.word("football", 1, 2.4);
  return (
    <>
      <Headline>Where it's used</Headline>
      <At x={300} y={620}><Appear at={tTennis} from="pop"><Emoji char="🎾" size={220} /></Appear></At>
      <At x={300} y={860}><Appear at={tTennis + 0.3} from="up"><Text size={48} color={C.ink}>tiebreak serves</Text></Appear></At>
      <At x={780} y={620}><Appear at={tFootball - 0.2} from="pop"><Emoji char="⚽" size={220} /></Appear></At>
      <At x={780} y={860}><Appear at={tFootball + 0.1} from="up"><Text size={48} color={C.ink}>penalty trials</Text></Appear></At>
      <At x={CX} y={1060}><Appear at={0.4} from="fade"><Text size={64} color={C.mint} font={F.mono}>A B B A B A A B</Text></Appear></At>
      <Sfx name="pack/pop" at={tTennis} volume={0.25} />
      <Sfx name="pack/pop-2" at={tFootball - 0.2} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tAt = at.word("at", 1, 2.0);
  return (
    <>
      <Headline color={C.amber}>Take turns at taking turns</Headline>
      <At x={CX} y={560}><Text size={60} color={C.coral} font={F.mono}>A B A B A B A B</Text></At>
      <At x={CX} y={650}><Text size={44} color={C.muted}>first picker: ahead every time</Text></At>
      <At x={CX} y={860}><Appear at={tAt - 0.2} from="up"><Text size={60} color={C.mint} font={F.mono}>A B B A B A A B</Text></Appear></At>
      <At x={CX} y={950}><Appear at={tAt} from="fade"><Text size={44} color={C.muted}>much closer</Text></Appear></At>
      <Sfx name="pack/notify-idea" at={tAt} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tSecond = at.word("second", 1, 2.0);
  return (
    <>
      <Board order="ABABABAB" vals={LIN} times={all(0)} y={640} />
      <At x={CX} y={980}><Appear at={tSecond - 0.4} from="up"><Text size={50} color={C.ink}>always Kid B?</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="turns"><TurnsBody /></Span>
    <Span from="abba"><AbbaBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="abbasq"><AbbaSqBody /></Span>
    <Span from="mirror"><MirrorBody /></Span>
    <Span from="rule"><RuleBody /></Span>
    <Span from="real"><RealBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
