// "Every good shuffle makes a deck no one has ever held": 52! = 8.07e67 (68 digits) vs 3.5e27 shuffles ever.
// claim hook -> not just unlikely -> 52, 51, 50 -> 132,600 -> 68 digits -> re-hook -> 8 billion x 1/s x since the Big Bang
// -> 28 digits vs 68 -> under 1 in 10 trillion -> catch: 7 riffles -> payoff: a first in history -> CTA: 4 aces?
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const DIGITS = "80658175170943878571660636856403766975289505440883277824000000000000"; // 52!
const SHUFFLES = "3484000000000000000000000000"; // ~3.5e27, 28 digits

const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SUITS = ["♠", "♥", "♦", "♣"];
/** card i (0..51) in a fixed scrambled order */
const cardOf = (i: number) => { const k = (i * 23 + 7) % 52; return { r: RANKS[k % 13], s: SUITS[Math.floor(k / 13)] }; };

const Card: React.FC<{ r: string; s: string; w?: number; back?: boolean; glow?: string }> = ({ r, s, w = 150, back = false, glow }) => {
  const red = s === "♥" || s === "♦";
  return (
    <div style={{ width: w, height: w * 1.4, borderRadius: w * 0.1, background: back ? C.mint : "#F4F1E8",
      border: `${Math.max(3, w * 0.03)}px solid ${glow ?? (back ? C.bg : "#d8d2c0")}`, boxShadow: glow ? `0 0 30px ${glow}` : "0 10px 24px #0008",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative" }}>
      {back ? (
        <div style={{ width: "76%", height: "80%", borderRadius: w * 0.06, border: `${Math.max(3, w * 0.03)}px solid ${C.bg}`, opacity: 0.5 }} />
      ) : (
        <>
          <div style={{ fontFamily: F.bold, fontSize: w * 0.42, color: red ? "#C8382E" : "#1b1b1b", lineHeight: 1 }}>{r}</div>
          <div style={{ fontSize: w * 0.4, color: red ? "#C8382E" : "#1b1b1b", lineHeight: 1 }}>{s}</div>
        </>
      )}
    </div>
  );
};

/** A fan of n cards around (x, y). */
const Fan: React.FC<{ n?: number; x?: number; y?: number; w?: number; spread?: number; offset?: number }> = ({ n = 13, x = CX, y = 760, w = 150, spread = 100, offset = 0 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const a = (i - (n - 1) / 2) * (spread / n);
      const c = cardOf(i + offset);
      return (
        <div key={i} style={{ position: "absolute", left: x - w / 2, top: y - w * 0.7, transformOrigin: `50% ${w * 2.6}px`, transform: `rotate(${a}deg)` }}>
          <Card r={c.r} s={c.s} w={w} />
        </div>
      );
    })}
  </>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={260} size={104}>{"Your shuffle:\n**a world first**"}</HookText>
      <Camera keys={[[0, { zoom: 1.0 }], [at.dur, { zoom: 1.08, y: 760 }]]}>
        <Fan n={13} y={700} w={220} spread={tween(t, 0, 0.6, 80, 110)} />
      </Camera>
      <Sfx name="pack/paper-flip" at={0.1} volume={0.4} />
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tUn = at.word("unlikely", 1, 0.8), tHist = at.word("history", 1, 2.4), tRep = at.word("repeating", 1, 3.6);
  return (
    <>
      <At x={CX} y={360}><Appear at={tUn - 0.4} out={tHist - 0.3} from="pop"><Text size={84} color={C.muted}>not just unlikely</Text></Appear></At>
      <At x={CX} y={360}><Appear at={tHist - 0.2} from="up"><Text size={72} color={C.ink}>every shuffle in history</Text></Appear></At>
      <Fan n={11} y={680} w={190} spread={90} offset={20} />
      <At x={CX} y={1080}><Appear at={tRep - 0.3} from="slam"><Chip color={C.coral} size={60}>no repeat. not close.</Chip></Appear></At>
      <Sfx name="pack/wrong" at={tRep} volume={0.22} />
    </>
  );
};

// ---------------------------------------------------------------- count: 52, 51
const Slot: React.FC<{ x: number; y: number; n: string; at: number; card: number }> = ({ x, y, n, at, card }) => {
  const c = cardOf(card);
  return (
    <>
      <At x={x} y={y}><Appear at={at - 0.3} from="pop"><Card r={c.r} s={c.s} w={170} /></Appear></At>
      <At x={x} y={y + 210}><Appear at={at - 0.2} from="pop"><Text size={80} color={C.amber} font={F.mono}>{n}</Text></Appear></At>
    </>
  );
};
const ContextBody: React.FC = () => {
  const at = useAt();
  const t52 = at.word("52", 1, 2.2), t51 = at.word("51", 1, 4.0);
  return (
    <>
      <Headline>Count the orders</Headline>
      <Slot x={260} y={600} n="52" at={t52} card={0} />
      <Slot x={540} y={600} n="51" at={t51} card={1} />
      <At x={260} y={1060}><Appear at={t52} from="up"><Text size={44} color={C.muted}>top card</Text></Appear></At>
    </>
  );
};

const ThreeBody: React.FC = () => {
  const at = useAt();
  const t50 = at.word("50", 1, 0.4), tWays = at.word("132,600", 1, 2.4);
  return (
    <>
      <Headline>Count the orders</Headline>
      <At x={260} y={600}><Card {...cardOf(0)} w={170} /></At>
      <At x={260} y={810}><Text size={80} color={C.amber} font={F.mono}>52</Text></At>
      <At x={540} y={600}><Card {...cardOf(1)} w={170} /></At>
      <At x={540} y={810}><Text size={80} color={C.amber} font={F.mono}>51</Text></At>
      <Slot x={820} y={600} n="50" at={t50 + 0.2} card={2} />
      <Punch at={tWays}><At x={CX} y={1060}><Appear at={tWays - 0.3} from="slam"><Text size={110} color={C.ink} font={F.mono}>132,600</Text></Appear></At></Punch>
      <Sfx name="pack/ding" at={tWays} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 68 digits
const AllBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t68 = at.word("68", 1, 3.6);
  const n = Math.floor(tween(t, 0.4, t68, 0, 68));
  const rows = [0, 1, 2, 3].map((r) => DIGITS.slice(r * 17, r * 17 + 17));
  return (
    <>
      <Headline>52 × 51 × … × 1</Headline>
      <At x={CX} y={640}>
        <div style={{ fontFamily: F.mono, fontSize: 58, color: C.amber, lineHeight: 1.35, textAlign: "left", whiteSpace: "pre" }}>
          {rows.map((row, r) => (
            <div key={r}>{row.split("").map((d, i) => <span key={i} style={{ opacity: r * 17 + i < n ? 1 : 0.08 }}>{d}</span>)}</div>
          ))}
        </div>
      </At>
      <Punch at={t68}><At x={CX} y={1040}><Appear at={t68 - 0.3} from="slam"><Text size={110} color={C.ink}>68 digits</Text></Appear></At></Punch>
      <Sfx name="pack/counting-digital" at={0.4} volume={0.16} dur={Math.max(0.5, t68 - 0.4)} />
      <Sfx name="pack/boom-short" at={t68} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tRep = at.word("repeat", 1, 2.4);
  return (
    <>
      <Fan n={13} y={640} w={200} spread={100 + Math.sin(t * 4) * 12} offset={30} />
      <At x={CX} y={1060}><Appear at={tRep - 0.4} from="pop"><Text size={84} color={C.amber}>enough to repeat?</Text></Appear></At>
      <Sfx name="pack/whoosh-swing" at={0.1} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- generous: 8 billion, 1/s, since the Big Bang
const GenerousBody: React.FC = () => {
  const at = useAt();
  const t8 = at.word("8", 1, 1.0), tSec = at.word("second", 1, 2.6), tBang = at.word("Bang", 1, 4.2);
  return (
    <>
      <Headline>Be generous</Headline>
      <At x={CX} y={470}><Appear at={t8 - 0.3} from="pop">
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}><Icon name="Users" size={120} color={C.mint} /><Text size={72} color={C.ink}>8 billion people</Text></div>
      </Appear></At>
      <At x={CX} y={700}><Appear at={tSec - 0.3} from="pop">
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}><Icon name="Timer" size={120} color={C.mint} /><Text size={72} color={C.ink}>1 shuffle a second</Text></div>
      </Appear></At>
      <At x={CX} y={930}><Appear at={tBang - 0.3} from="slam">
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}><Icon name="Sparkles" size={120} color={C.amber} /><Text size={72} color={C.amber}>since the Big Bang</Text></div>
      </Appear></At>
      <Sfx name="pack/boom-universe" hit={tBang} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- 28 digits vs 68
const CompareBody: React.FC = () => {
  const at = useAt();
  const t28 = at.word("28", 1, 1.8), t68 = at.word("68", 1, 3.6);
  return (
    <>
      <Headline>Shuffles vs orders</Headline>
      <At x={CX} y={440}><Appear at={t28 - 0.4} from="left">
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: F.mono, fontSize: 46, color: C.mint }}>{SHUFFLES}</div>
          <Text size={52} color={C.mint}>every shuffle ever: 28 digits</Text>
        </div>
      </Appear></At>
      <At x={CX} y={820}><Appear at={t68 - 0.4} from="right">
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: F.mono, fontSize: 44, color: C.amber, width: 900, wordBreak: "break-all", lineHeight: 1.25 }}>{DIGITS}</div>
          <Text size={52} color={C.amber}>possible orders: 68 digits</Text>
        </div>
      </Appear></At>
      <Sfx name="pack/whoosh-fast" at={t68 - 0.4} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- chance: under 1 in 10 trillion
const ChanceBody: React.FC = () => {
  const at = useAt();
  const tTr = at.word("trillion", 1, 3.0);
  return (
    <>
      <Headline>Any two ever matched?</Headline>
      <At x={360} y={620}><Card {...cardOf(5)} w={190} back /></At>
      <At x={720} y={620}><Card {...cardOf(9)} w={190} back /></At>
      <At x={CX} y={620}><Text size={90} color={C.muted}>=</Text></At>
      <Punch at={tTr}><At x={CX} y={980}><Appear at={tTr - 0.4} from="slam"><Text size={88} color={C.amber} glow>under 1 in 10 trillion</Text></Appear></At></Punch>
      <Sfx name="pack/impact" at={tTr} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- catch: 7 riffles
const CatchBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tSeven = at.word("Seven", 1, 2.8), tOne = at.word("One", 2, 4.0);
  const riffles = Math.min(7, Math.floor(tween(t, tSeven - 0.2, tSeven + 1.2, 0, 7.99)));
  const k = (t * 3) % 1;
  return (
    <>
      <Headline>One catch</Headline>
      <At x={340} y={640} rotate={-14 + k * 14}><Card {...cardOf(0)} w={190} back /></At>
      <At x={740} y={640} rotate={14 - k * 14}><Card {...cardOf(1)} w={190} back /></At>
      <At x={CX} y={920}><Appear at={tSeven - 0.3} from="pop"><Text size={100} color={C.amber} font={F.mono}>riffles: {riffles}/7</Text></Appear></At>
      <At x={CX} y={1100}><Appear at={tOne - 0.2} from="up"><Text size={52} color={C.coral}>1 riffle: barely mixed</Text></Appear></At>
      {Array.from({ length: 7 }, (_, i) => <Sfx key={i} name="pack/paper-flip" at={tSeven - 0.2 + (i + 1) * (1.4 / 7.99)} volume={0.25} />)}
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tFirst = at.word("first", 1, 2.4);
  return (
    <>
      <Fan n={13} y={640} w={210} spread={110} offset={13} />
      <Punch at={tFirst}><At x={CX} y={1060}><Appear at={tFirst - 0.4} from="slam"><Text size={100} color={C.amber} glow>a first in history</Text></Appear></At></Punch>
      <Sfx name="pack/win" at={tFirst} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA: 4 aces
const CtaBody: React.FC = () => {
  const at = useAt();
  const tAces = at.word("aces", 1, 3.2);
  return (
    <>
      {SUITS.map((s, i) => (
        <At key={s} x={210 + i * 220} y={640}><Appear at={i * 0.12} from="drop"><Card r="A" s={s} w={180} /></Appear></At>
      ))}
      <At x={CX} y={1000}><Appear at={tAces - 0.2} from="pop"><Text size={80} color={C.amber}>how many orders?</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="three"><ThreeBody /></Span>
    <Span from="all"><AllBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="generous"><GenerousBody /></Span>
    <Span from="compare"><CompareBody /></Span>
    <Span from="chance"><ChanceBody /></Span>
    <Span from="catch"><CatchBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
