// "Why one emoji turns your text into 3 texts": GSM 7-bit vs UCS-2 in SMS.
// claim hook -> not big, not on the list -> 140 bytes = 1,120 bits -> 128 characters = 7 bits -> 1,120 / 7 = 160
// -> emoji not in the 128: whole text goes 16-bit -> re-hook: 70, emoji takes 2 -> 162 slots, parts of 67 -> 3 texts -> CTA 68
import React from "react";
import { Appear, Arrow, At, C, Chip, Counter, Emoji, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const EMO = "😂";
const MSG = "See you at 8 by the big tree near the station, I'll bring the tickets and the snacks. Text me if the train is late or if you want a lift";

/** A message bubble with a character counter under it. */
const Bubble: React.FC<{ w?: number; count: string; countColor?: string; emoji?: boolean; lines?: number; label?: string }> =
  ({ w = 820, count, countColor = C.muted, emoji, lines = 4, label }) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
      <div style={{ width: w, padding: "26px 32px", borderRadius: "40px 40px 8px 40px", background: C.mint, boxSizing: "border-box" }}>
        <div style={{ color: C.bg, fontFamily: F.med, fontSize: 40, lineHeight: 1.25, maxHeight: lines * 50, overflow: "hidden",
          display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical" }}>
          {label && <span style={{ fontFamily: F.bold }}>{label} </span>}
          {emoji && <span style={{ fontFamily: F.emoji }}>{EMO} </span>}{MSG}
        </div>
      </div>
      <span style={{ fontFamily: F.mono, fontSize: 44, color: countColor }}>{count}</span>
    </div>
  );

/** A row of n bit boxes. */
const BitBoxes: React.FC<{ n: number; color: string; size?: number }> = ({ n, color, size = 54 }) => (
  <div style={{ display: "flex", gap: 8 }}>
    {Array.from({ length: n }, (_, i) => <div key={i} style={{ width: size, height: size, borderRadius: 10, background: color, boxShadow: `0 0 12px ${color}77` }} />)}
  </div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tSplit = at.word("3", 1, 2.2);
  const split = t > tSplit - 0.2;
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={260} size={104}>{"**1 emoji** = **3 texts**"}</HookText>
      {!split && <At x={CX} y={680}><Appear at={0} from="up"><Bubble count="160/160 + 😂" countColor={C.amber} emoji /></Appear></At>}
      {split && [0, 1, 2].map((k) => (
        <At key={k} x={500 + (k - 1) * 20} y={tween(t, tSplit - 0.2, tSplit + 0.3, 680, 470 + k * 230)}>
          <Bubble w={700} lines={2} count={`part ${k + 1} of 3`} countColor={C.coral} />
        </At>
      ))}
      <Sfx name="pack/shatter" at={tSplit - 0.2} volume={0.25} />
      <Sfx name="pack/message" at={tSplit} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- not big, not on the list
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tFull = at.word("fits", 1, 1.4), tTiny = at.word("big", 1, 3.0), tList = at.word("list", 1, 4.4);
  return (
    <>
      <Headline>160 fit in one</Headline>
      <At x={CX} y={680}><Appear at={tFull} from="pop"><Emoji char={EMO} size={220} /></Appear></At>
      <At x={500} y={470}><Appear at={0.05} from="up"><Bubble w={700} lines={1} count="160/160 = 1 text" countColor={C.mint} /></Appear></At>
      <At x={CX} y={870}><Appear at={tTiny - 0.3} from="pop"><Text size={54} color={C.muted}>it isn't big</Text></Appear></At>
      <Shake at={tList}><At x={CX} y={1030}><Appear at={tList - 0.3} from="slam"><Chip color={C.coral} size={60}>not on the list</Chip></Appear></At></Shake>
      <Sfx name="pack/access-denied" at={tList} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- 140 bytes = 1,120 bits
const ContextBody: React.FC = () => {
  const at = useAt();
  const t140 = at.word("140", 1, 1.2), tBits = at.word("1,120", 1, 2.4), tMore = at.word("more", 1, 3.6);
  return (
    <>
      <Headline>Room in one text</Headline>
      <At x={CX} y={500}><Appear at={0.05} from="pop"><Text size={110} color={C.ink}>140 bytes</Text></Appear></At>
      <At x={CX} y={680}><Appear at={tBits - 0.5} from="fade"><Counter from={0} to={1120} t0={tBits - 0.5} t1={tBits + 0.3} size={140} color={C.amber} comma suffix=" bits" /></Appear></At>
      <At x={CX} y={900}><Appear at={tMore - 0.3} from="slam"><Chip color={C.coral} size={54}>not one more</Chip></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- 128 characters, 7 bits
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,!?";
const AlphabetBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t128 = at.word("128", 1, 1.0), tSeven = at.word("seven", 1, 4.6), t7 = at.word("7", 1, 6.0);
  const shown = Math.floor(tween(t, 0.1, t128 + 2.5, 0, 66, (x) => x));
  return (
    <>
      <Headline>128 characters</Headline>
      <At x={CX} y={560}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(11, 74px)", gap: 8 }}>
          {ALPHA.split("").map((ch, i) => (
            <div key={i} style={{ width: 74, height: 64, borderRadius: 10, background: i < shown ? `${C.mint}30` : `${C.ink}08`, border: `2px solid ${i < shown ? C.mint : C.dim}`,
              display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 40, color: i < shown ? C.ink : C.dim }}>{ch}</div>
          ))}
        </div>
      </At>
      <At x={CX} y={880}><Appear at={tSeven - 0.4} from="pop"><Text size={90} color={C.ink}>128 = 2<sup style={{ fontSize: 56 }}>7</sup></Text></Appear></At>
      <At x={CX} y={1060}><Appear at={t7 - 0.4} from="left"><div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <Text size={48} color={C.mint}>each:</Text><BitBoxes n={7} color={C.mint} /></div></Appear></At>
      <Sfx name="pack/digits" at={0.2} volume={0.2} dur={1.8} />
    </>
  );
};

// ---------------------------------------------------------------- 1,120 / 7 = 160
const LimitBody: React.FC = () => {
  const at = useAt();
  const t160 = at.word("160", 1, 2.0), tComes = at.word("comes", 1, 3.4);
  return (
    <>
      <Headline>The 160 limit</Headline>
      <At x={CX} y={560}><Appear at={0.05} from="pop"><Text size={110} color={C.ink}>1,120 ÷ 7</Text></Appear></At>
      <Punch at={t160}><At x={CX} y={760}><Appear at={t160 - 0.3} from="slam"><Text size={180} color={C.amber} glow>160</Text></Appear></At></Punch>
      <At x={500} y={1010}><Appear at={tComes - 0.3} from="up"><Bubble w={680} lines={2} count="160/160" countColor={C.mint} /></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- the switch to 16 bits
const SwitchBody: React.FC = () => {
  const at = useAt();
  const tIsnt = at.word("isn't", 1, 0.8), tWhole = at.word("whole", 1, 2.6), t16 = at.word("16", 1, 4.4);
  return (
    <>
      <Headline>Not one of the 128</Headline>
      <At x={CX} y={520}><Appear at={0.05} from="pop"><div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <Emoji char={EMO} size={170} /><Appear at={tIsnt} from="slam"><Icon name="X" size={140} color={C.coral} /></Appear></div></Appear></At>
      <At x={CX} y={760}><Appear at={tWhole - 0.3} from="pop"><Text size={56} color={C.coral}>the whole text switches</Text></Appear></At>
      <At x={CX} y={900}><Appear at={t16 - 0.6} from="left"><div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Text size={44} color={C.muted}>was</Text><BitBoxes n={7} color={C.mint} size={36} /></div></Appear></At>
      <At x={CX} y={1010}><Appear at={t16 - 0.2} from="left"><div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Text size={44} color={C.amber}>now</Text><BitBoxes n={16} color={C.amber} size={36} /></div></Appear></At>
      <Sfx name="pack/glitch" at={tWhole - 0.3} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook: 70, emoji takes 2
const RehookBody: React.FC = () => {
  const at = useAt();
  const t70 = at.word("70", 1, 1.8), t2 = at.word("2", 1, 3.6);
  return (
    <>
      <Headline>1,120 ÷ 16</Headline>
      <Punch at={t70}><At x={CX} y={540}><Appear at={0.05} from="fade"><Counter from={160} to={70} t0={t70 - 0.6} t1={t70} size={180} color={C.coral} /></Appear></At></Punch>
      <At x={CX} y={760}><Appear at={t70 + 0.1} from="pop"><Text size={50} color={C.muted}>characters per text</Text></Appear></At>
      <At x={CX} y={960}><Appear at={t2 - 0.4} from="pop"><div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <Emoji char={EMO} size={120} /><Text size={70} color={C.amber}>= 2 slots</Text></div></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- 162 slots, parts of 67
const SplitBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t162 = at.word("162", 1, 1.8), tSplits = at.word("splits", 1, 3.2), tLabel = at.word("label", 1, 5.0), t67 = at.word("67", 1, 7.0);
  const fill = tween(t, t162 - 0.6, t162, 0, 162);
  const per = t > t67 - 0.4 ? 67 : 70;
  return (
    <>
      <Headline>160 + 2 = 162 slots</Headline>
      <At x={CX} y={480}><Appear at={0.05} from="fade"><Counter from={0} to={162} t0={t162 - 0.6} t1={t162} size={120} color={C.amber} suffix=" slots" /></Appear></At>
      <Shake at={tSplits}><At x={CX} y={720}>
        <div style={{ display: "flex", gap: 14 }}>
          {[0, 1, 2].map((k) => {
            const inPart = Math.max(0, Math.min(per, fill - k * per));
            const show = t > tSplits - 0.3 || k === 0;
            return show ? (
              <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ width: 290, height: 120, borderRadius: 20, background: C.dim, position: "relative", overflow: "hidden", border: `3px solid ${C.muted}55` }}>
                  {t > tLabel - 0.3 && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 26, background: C.coral }} />}
                  <div style={{ position: "absolute", left: t > tLabel - 0.3 ? 26 : 0, top: 0, bottom: 0, width: `${(inPart / 70) * 100}%`, maxWidth: 264, background: C.mint }} />
                </div>
                <Text size={44} color={C.muted}>part {k + 1}</Text>
              </div>
            ) : null;
          })}
        </div>
      </At></Shake>
      <At x={CX} y={930}><Appear at={tLabel - 0.3} from="pop"><Text size={50} color={C.coral}>3 slots: "part 2 of 3"</Text></Appear></At>
      <Punch at={t67}><At x={CX} y={1070}><Appear at={t67 - 0.3} from="slam"><Chip color={C.amber} size={60}>67 slots each</Chip></Appear></At></Punch>
      <Sfx name="pack/paper-rip" at={tSplits - 0.2} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t3 = at.word("3", 1, 2.0), tDelete = at.word("Take", 1, 3.0), tOne = at.word("single", 1, 4.0);
  const merged = t > tOne - 0.3;
  return (
    <>
      <Headline>162 ÷ 67 → 3 texts</Headline>
      {!merged && [0, 1, 2].map((k) => (
        <At key={k} x={CX} y={480 + k * 200}><Appear at={0.05 + k * 0.25} from="right"><Bubble w={760} lines={1} count="" label={`${k + 1}/3`} /></Appear></At>
      ))}
      {!merged && <At x={CX} y={1080}><Appear at={t3 - 0.2} from="slam"><Text size={70} color={C.coral}>3 texts</Text></Appear></At>}
      {merged && <At x={CX} y={tween(t, tOne - 0.3, tOne + 0.2, 700, 640)}><Bubble count="160/160" countColor={C.mint} /></At>}
      {merged && <At x={CX} y={1000}><Appear at={tOne - 0.1} from="pop"><Chip color={C.mint} size={60}>1 text again</Chip></Appear></At>}
      <Sfx name="pack/data-erased" at={tDelete} volume={0.25} />
      <Sfx name="pack/correct" at={tOne} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tFit = at.word("fit", 1, 2.4);
  return (
    <>
      <Headline>One emoji, one text</Headline>
      <At x={CX} y={620}><Appear at={0.1} from="up"><div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <Emoji char={EMO} size={160} /><Text size={110} color={C.ink}>+ ?</Text></div></Appear></At>
      <At x={CX} y={900}><Appear at={tFit - 0.4} from="pop"><Text size={70} color={C.amber}>how many letters?</Text></Appear></At>
      <Sfx name="pack/message" at={0.2} volume={0.3} />
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="alphabet"><AlphabetBody /></Span>
    <Span from="limit"><LimitBody /></Span>
    <Span from="switch"><SwitchBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="split"><SplitBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
