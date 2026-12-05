// "3 slices, a pan for 2: why it takes 3 minutes, not 4": the toast puzzle / preemptive scheduling.
// versus hook -> everyone does 4 (half the pan empty) -> 6 sides -> floor 3 -> minute 1 A B -> minute 2 A C (B off)
// -> re-hook: two half slices -> minute 3 B C -> rule: sides / space -> payoff: schedulers -> CTA subscribe
import React from "react";
import { Appear, At, C, Chip, F, Headline, HookText, Punch, Riser, Sfx, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const TOAST = "#d08a3c";   // toasted side
const BREAD = "#f1dcae";   // untoasted

/** A slice of bread seen from above: label, plus two pips for side 1 / side 2 (filled once toasted). */
const Slice: React.FC<{ label: string; sides: number; size?: number; glow?: boolean }> = ({ label, sides, size = 190, glow = false }) => (
  <div style={{ width: size, height: size * 1.05, borderRadius: `${size * 0.3}px ${size * 0.3}px ${size * 0.08}px ${size * 0.08}px`,
    background: sides >= 1 ? TOAST : BREAD, border: `6px solid ${glow ? C.amber : "#8a5a24"}`, boxSizing: "border-box",
    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10,
    boxShadow: glow ? `0 0 40px ${C.amber}aa` : "0 10px 24px #0007" }}>
    <span style={{ fontFamily: F.bold, fontSize: size * 0.4, color: "#3b2410" }}>{label}</span>
    <div style={{ display: "flex", gap: 10 }}>
      {[1, 2].map((s) => (
        <div key={s} style={{ width: size * 0.16, height: size * 0.16, borderRadius: "50%", border: "4px solid #3b2410",
          background: sides >= s ? "#3b2410" : "transparent" }} />
      ))}
    </div>
  </div>
);

/** The pan: a dark round-cornered rectangle with a handle and two spots. Children go in the spots. */
const Pan: React.FC<{ left?: React.ReactNode; right?: React.ReactNode; hot?: boolean; emptyHi?: boolean }> = ({ left, right, hot = true, emptyHi = false }) => (
  <div style={{ display: "flex", alignItems: "center" }}>
    <div style={{ width: 620, height: 340, borderRadius: 60, background: "#2a2f36", border: `8px solid ${hot ? C.coral : "#555"}`,
      display: "flex", alignItems: "center", justifyContent: "space-around", boxSizing: "border-box" }}>
      {[left, right].map((c, i) => (
        <div key={i} style={{ width: 230, height: 250, borderRadius: 30, display: "flex", alignItems: "center", justifyContent: "center",
          border: `4px dashed ${!c && emptyHi ? C.coral : "#ffffff22"}`, background: !c && emptyHi ? `${C.coral}22` : "transparent" }}>{c}</div>
      ))}
    </div>
    <div style={{ width: 160, height: 46, borderRadius: 23, background: "#444b55", marginLeft: -8 }} />
  </div>
);

const PAN_X = 620; // the pan + handle is wider than its body; nudge so the body is centred

/** Timeline: rows = the two pan spots, columns = minutes; cells hold a slice letter or are empty (coral). */
const Timeline: React.FC<{ cols: (string | null)[][]; shown: number; cell?: number }> = ({ cols, shown, cell = 110 }) => (
  <div style={{ display: "flex", gap: 10 }}>
    {cols.map((col, m) => (
      <div key={m} style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center", opacity: m < shown ? 1 : 0.15 }}>
        <span style={{ fontFamily: F.bold, fontSize: 40, color: C.muted }}>{m + 1}</span>
        {col.map((s, r) => (
          <div key={r} style={{ width: cell, height: cell, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center",
            background: s ? TOAST : `${C.coral}33`, border: `3px solid ${s ? "#8a5a24" : C.coral}`, boxSizing: "border-box",
            fontFamily: F.bold, fontSize: cell * 0.5, color: s ? "#3b2410" : C.coral }}>{s ?? "–"}</div>
        ))}
      </div>
    ))}
  </div>
);
const NAIVE = [["A", "B"], ["A", "B"], ["C", null], ["C", null]];
const SMART = [["A", "B"], ["A", "C"], ["B", "C"]];

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const wob = Math.sin(t * 9) * 4;
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={260} size={96}>{"3 slices, room for 2\n4 min vs **3 min**"}</HookText>
      <At x={PAN_X} y={720}><Appear at={0} from="up"><Pan left={<Slice label="A" sides={0} />} right={<Slice label="B" sides={0} />} /></Appear></At>
      <At x={CX} y={1040} rotate={wob}><Appear at={0} from="pop"><Slice label="C" sides={0} size={150} /></Appear></At>
      <Sfx name="pack/pop" at={0.5} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- everyone does 4
const RuleoutBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tTwo = at.word("Two", 1, 0.9), tLast = at.word("last", 1, 2.4), tEmpty = at.word("empty", 1, 4.0);
  const shown = t < tTwo ? 0 : t < tLast ? 2 : 4;
  return (
    <>
      <Headline>Everyone takes 4</Headline>
      <At x={CX} y={640}><Timeline cols={NAIVE} shown={shown} cell={130} /></At>
      <Punch at={tEmpty}><At x={CX} y={980}><Appear at={tEmpty - 0.3} from="slam"><Text size={64} color={C.coral}>half the pan empty, 2 min</Text></Appear></At></Punch>
      <Sfx name="pack/click-soft" at={tTwo} volume={0.3} />
      <Sfx name="pack/click-soft" at={tLast} volume={0.3} />
      <Sfx name="pack/wrong" at={tEmpty} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- 6 sides
const ContextBody: React.FC = () => {
  const at = useAt();
  const t6 = at.word("6", 1, 2.6);
  return (
    <>
      <Headline>Count the work</Headline>
      <At x={CX} y={600}><Appear at={0.1} from="up">
        <div style={{ display: "flex", gap: 40 }}>{["A", "B", "C"].map((l) => <Slice key={l} label={l} sides={0} size={200} />)}</div>
      </Appear></At>
      <At x={CX} y={360}><Appear at={0.2} from="pop"><Chip color={C.mint} size={52}>1 minute per side</Chip></Appear></At>
      <Punch at={t6}><At x={CX} y={920}><Appear at={t6 - 0.3} from="slam"><Text size={110} color={C.amber} glow>6 sides</Text></Appear></At></Punch>
      <Sfx name="pack/ding" at={t6} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- floor = 3
const FloorBody: React.FC = () => {
  const at = useAt();
  const t2 = at.word("2", 1, 0.8), tFloor = at.word("floor", 1, 3.6), tHit = at.word("hit", 1, 4.8);
  return (
    <>
      <Headline>The floor</Headline>
      <At x={CX} y={480}><Appear at={t2 - 0.2} from="pop"><Text size={64} color={C.ink}>pan: 2 sides a minute</Text></Appear></At>
      <Punch at={tFloor}><At x={CX} y={700}><Appear at={tFloor - 1.2} from="up">
        <div style={{ display: "flex", gap: 26, alignItems: "baseline", fontFamily: F.bold, whiteSpace: "nowrap" }}>
          <span style={{ fontSize: 110, color: C.ink }}>6 ÷ 2 =</span><span style={{ fontSize: 150, color: C.amber }}>3 min</span>
        </div>
      </Appear></At></Punch>
      <At x={CX} y={980}><Appear at={tHit - 0.3} from="pop"><Text size={70} color={C.mint}>can you hit it?</Text></Appear></At>
      <Sfx name="pack/hit-low" at={tFloor} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- minutes 1-3 (shared layout)
const MinuteView: React.FC<{ minute: number; left: React.ReactNode; right: React.ReactNode; aside?: React.ReactNode; shown: number }> = ({ minute, left, right, aside, shown }) => (
  <>
    <Headline>{`Minute ${minute}`}</Headline>
    <At x={PAN_X} y={560}><Pan left={left} right={right} /></At>
    {aside}
    <At x={CX} y={1005}><Timeline cols={SMART} shown={shown} cell={78} /></At>
  </>
);

const Min1Body: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tFirst = at.word("first", 1, 1.6);
  const s = t > tFirst ? 1 : 0;
  return (
    <>
      <MinuteView minute={1} shown={t > tFirst ? 1 : 0}
        left={<Appear at={0.2} from="drop"><Slice label="A" sides={s} /></Appear>}
        right={<Appear at={0.5} from="drop"><Slice label="B" sides={s} /></Appear>}
        aside={<At x={CX} y={820}><Appear at={0.3} from="pop"><Slice label="C" sides={0} size={110} /></Appear></At>} />
      <Sfx name="pack/paper-slide" at={0.2} volume={0.3} />
    </>
  );
};

const Min2Body: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tFlip = at.word("flip", 1, 1.0), tOff = at.word("off", 1, 2.0), tC = at.word("C", 1, 3.4);
  const aSides = t > tC + 0.3 ? 2 : 1;
  const bOff = t > tOff;
  return (
    <>
      <MinuteView minute={2} shown={t > tC + 0.3 ? 2 : 1}
        left={<div style={{ transform: `scaleX(${t > tFlip && t < tFlip + 0.4 ? Math.cos((t - tFlip) / 0.4 * Math.PI) : 1})` }}><Slice label="A" sides={aSides} /></div>}
        right={t > tC - 0.1 ? <Appear at={tC - 0.1} from="drop"><Slice label="C" sides={t > tC + 0.3 ? 1 : 0} /></Appear> : bOff ? null : <Slice label="B" sides={1} />}
        aside={<At x={CX} y={820}>{bOff ? <Appear at={tOff} from="down"><Slice label="B" sides={1} size={110} glow /></Appear> : <Slice label="C" sides={0} size={110} />}</At>} />
      <Sfx name="pack/whoosh-short" at={tFlip} volume={0.3} />
      <Sfx name="pack/paper-slide" at={tC} volume={0.3} />
    </>
  );
};

const RehookBody: React.FC = () => {
  const at = useAt();
  const tMess = at.word("mess", 1, 2.4);
  return (
    <>
      <Headline>Two half slices?</Headline>
      <At x={CX} y={600}><Appear at={0.1} from="pop">
        <div style={{ display: "flex", gap: 60 }}><Slice label="B" sides={1} size={230} glow /><Slice label="C" sides={1} size={230} glow /></div>
      </Appear></At>
      <At x={CX} y={900}><Appear at={0.4} from="up"><Text size={56} color={C.muted}>one side each</Text></Appear></At>
      <At x={CX} y={1050}><Appear at={tMess - 0.3} from="slam"><Text size={80} color={C.coral}>a mess?</Text></Appear></At>
      <Sfx name="pack/hmm" at={tMess} volume={0.3} />
    </>
  );
};

const Min3Body: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tDone = at.word("done", 1, 3.0), t3 = at.word("3", 2, 3.8);
  const s = t > tDone - 0.3 ? 2 : 1;
  return (
    <>
      <MinuteView minute={3} shown={t > tDone - 0.3 ? 3 : 2}
        left={<Appear at={0.1} from="drop"><Slice label="B" sides={s} /></Appear>}
        right={<Slice label="C" sides={s} />}
        aside={<At x={CX} y={820}><Appear at={0} out={t3 - 0.4} from="fade"><Slice label="A" sides={2} size={110} /></Appear></At>} />
      <Punch at={t3}><At x={CX} y={800}><Appear at={t3 - 0.3} from="slam"><Chip color={C.amber} size={54}>3 minutes</Chip></Appear></At></Punch>
      <Sfx name="pack/paper-slide" at={0.1} volume={0.3} />
      <Sfx name="pack/correct" at={tDone} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- rule
const RuleBody: React.FC = () => {
  const at = useAt();
  const tEmpty = at.word("busy", 1, 2.6), t5 = at.word("5", 1, 3.6), tNot = at.word("instead", 1, 6.0);
  return (
    <>
      <Headline>Count sides, not slices</Headline>
      <At x={CX} y={460}><Appear at={0.2} from="pop"><Text size={60} color={C.ink}>sides ÷ room, rounded up</Text></Appear></At>
      <At x={CX} y={580}><Appear at={tEmpty - 0.3} from="pop"><Text size={56} color={C.mint}>never an empty spot</Text></Appear></At>
      <At x={CX} y={760}><Appear at={t5 - 0.2} from="up">
        <div style={{ display: "flex", gap: 18 }}>{["A", "B", "C", "D", "E"].map((l) => <Slice key={l} label={l} sides={0} size={130} />)}</div>
      </Appear></At>
      <Punch at={tNot}><At x={CX} y={1000}><Appear at={tNot - 1.0} from="slam">
        <div style={{ display: "flex", gap: 30, alignItems: "baseline", whiteSpace: "nowrap" }}>
          <Text size={70} color={C.ink}>10 sides:</Text><Text size={100} color={C.amber} glow>5 min</Text><Text size={56} color={C.coral}>not 6</Text>
        </div>
      </Appear></At></Punch>
      <Sfx name="pack/ding-short" at={tNot - 1.0} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tIdle = at.word("idle", 1, 2.0), tChips = at.word("processors", 1, 4.4);
  const n = Math.floor(tween(t, 0.2, 1.6, 0, 3.99));
  return (
    <>
      <Headline>Nothing sits idle</Headline>
      <At x={CX} y={560}><Timeline cols={SMART} shown={n} cell={120} /></At>
      <At x={CX} y={850}><Appear at={tIdle - 0.2} from="pop"><Text size={60} color={C.mint}>pause a job halfway</Text></Appear></At>
      <At x={CX} y={1020}><Appear at={tChips - 0.6} from="up"><Chip color={C.amber} size={52}>machines, processors: same rule</Chip></Appear></At>
      <Sfx name="pack/gears" at={tChips - 0.6} volume={0.25} dur={1.2} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => (
  <>
    <At x={CX} y={600}><Appear at={0.1} from="pop">
      <div style={{ display: "flex", gap: 60, alignItems: "baseline", fontFamily: F.bold, whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 120, color: C.coral, textDecoration: "line-through" }}>4 min</span>
        <span style={{ fontSize: 150, color: C.amber }}>3 min</span>
      </div>
    </Appear></At>
    <At x={CX} y={900}><Appear at={0.5} from="up"><Text size={50} color={C.muted}>subscribe</Text></Appear></At>
  </>
);

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="floor"><FloorBody /></Span>
    <Span from="min1"><Min1Body /></Span>
    <Span from="min2"><Min2Body /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="min3"><Min3Body /></Span>
    <Span from="rule"><RuleBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
