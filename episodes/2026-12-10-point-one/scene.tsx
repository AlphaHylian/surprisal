// "Why your computer says 0.1 + 0.2 = 0.30000000000000004"
// claim hook -> not a bug, every computer: 0.3, fifteen zeros, 4 -> binary: halves, quarters, eighths
// -> build 0.1: 1/8 too big, 1/16 fits, 1/32... never even -> repeats forever like 1/3 -> 53 digits: a hair too big
// -> re-hook: where's the 4 from? -> 0.2 also high, sum lands halfway, rounds up -> 0.3 stored low, the gap is the 4
// -> can't write a tenth like you can't write a third; money in whole cents -> comment: 0.5 + 0.25 or 0.1 + 0.7?
import React from "react";
import { Appear, At, Bits, C, Camera, Chip, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Terminal, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const BIG = "0.30000000000000004";

/** The long answer in mono, the trailing 4 in amber; optional bracket under the 15 zeros. */
const LongAnswer: React.FC<{ size?: number; zeros?: number }> = ({ size = 74, zeros = 0 }) => (
  <div style={{ position: "relative", fontFamily: F.mono, fontSize: size, color: C.ink, whiteSpace: "nowrap", textShadow: "0 4px 18px #0008" }}>
    <span>0.3</span>
    <span style={{ color: zeros > 0 ? C.mint : C.ink }}>000000000000000</span>
    <span style={{ color: C.amber, textShadow: `0 0 26px ${C.amber}aa` }}>4</span>
    {zeros > 0 && (
      <div style={{ position: "absolute", left: size * 0.6 * 3, width: size * 0.6 * 15 * zeros, top: size * 1.15, height: 14,
        borderLeft: `5px solid ${C.mint}`, borderRight: `5px solid ${C.mint}`, borderBottom: `5px solid ${C.mint}` }} />
    )}
  </div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const tWrong = at.word("0.2", 1, 1.6);
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={280} size={86}>{"0.1 + 0.2 =\n0.3000000000000000**4**"}</HookText>
      <At x={CX} y={720}><Appear at={0} from="up"><Terminal lines={[">>> 0.1 + 0.2", BIG]} typeAt={0} cps={2000} size={56} w={900} title="python" /></Appear></At>
      <Shake at={tWrong}><At x={CX} y={1010}><Appear at={tWrong - 0.3} from="slam"><Chip color={C.coral} size={62}>wrong</Chip></Appear></At></Shake>
      <Sfx name="pack/wrong" at={tWrong} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- not a bug, 15 zeros
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tBug = at.word("bug", 1, 0.8), tChip = at.word("chip", 1, 2.0), tEvery = at.word("Every", 1, 2.6), tFifteen = at.word("fifteen", 1, 4.4), t4 = at.word("4", 1, 5.6);
  return (
    <>
      <Headline>Not a bug</Headline>
      <At x={300} y={470}><Appear at={tBug - 0.2} from="pop"><Chip color={C.dim} text={C.ink} size={50}><s>bug</s></Chip></Appear></At>
      <At x={760} y={470}><Appear at={tChip - 0.2} from="pop"><Chip color={C.dim} text={C.ink} size={50}><s>cheap chip</s></Chip></Appear></At>
      <At x={CX} y={660}><Appear at={tEvery - 0.2} from="pop"><Icon name="Laptop" size={150} color={C.ink} /></Appear></At>
      <At x={CX} y={860}><Appear at={tEvery} from="up"><LongAnswer size={78} zeros={tween(t, tFifteen - 0.1, tFifteen + 0.5, 0, 1)} /></Appear></At>
      <At x={CX} y={1010}><Appear at={tFifteen} from="pop"><Text size={52} color={C.mint}>15 zeros</Text></Appear></At>
      <Punch at={t4}><At x={CX} y={1110}><Appear at={t4 - 0.2} from="pop"><Text size={60} color={C.amber}>then a 4</Text></Appear></At></Punch>
      <Sfx name="pack/censor-2" at={tBug} volume={0.2} />
      <Sfx name="pack/censor-2" at={tChip} volume={0.2} />
    </>
  );
};

// ---------------------------------------------------------------- binary pieces
const PIECES: [string, number][] = [["1/2", 1 / 2], ["1/4", 1 / 4], ["1/8", 1 / 8], ["1/16", 1 / 16], ["1/32", 1 / 32]];
const ContextBody: React.FC = () => {
  const at = useAt();
  const tHalves = at.word("halves", 1, 2.6);
  return (
    <>
      <Headline>Binary: only halves, quarters…</Headline>
      {PIECES.map(([lab, v], i) => (
        <At key={lab} x={CX} y={480 + i * 130}><Appear at={tHalves - 0.3 + i * 0.35} from="left">
          <div style={{ display: "flex", alignItems: "center", gap: 26, width: 900 }}>
            <Text size={54} color={C.amber} style={{ width: 140, textAlign: "right" }}>{lab}</Text>
            <div style={{ width: 720 * v * 2, height: 70, borderRadius: 14, background: C.mint, boxShadow: `0 0 18px ${C.mint}55` }} />
          </div>
        </Appear></At>
      ))}
      <Sfx name="pack/riser-ascend" at={tHalves - 0.3} volume={0.25} dur={1.8} />
    </>
  );
};

// ---------------------------------------------------------------- build 0.1
const RULER = 900;            // px for the range 0 .. 1/8
const px = (v: number) => (v / (1 / 8)) * RULER;
const BuildBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tEighth = at.word("eighth", 1, 1.4), tSixteenth = at.word("sixteenth", 1, 2.6), tThirty = at.word("Then", 1, 3.6), tNever = at.word("never", 1, 4.8);
  // after the 1/32, keep adding the binary digits of 0.1 (1/256, 1/512, 1/4096, ...), creeping up but never landing
  const extra = [1 / 256, 1 / 512, 1 / 4096, 1 / 8192, 1 / 65536, 1 / 131072];
  const nExtra = Math.floor(tween(t, tThirty + 0.5, tNever + 0.8, 0, extra.length + 0.01, (x) => x));
  const fill = (t > tSixteenth - 0.1 ? 1 / 16 : 0) + (t > tThirty - 0.1 ? 1 / 32 : 0) + extra.slice(0, nExtra).reduce((a, b) => a + b, 0);
  const showEighth = t > tEighth - 0.2 && t < tSixteenth - 0.2;
  const L = CX - RULER / 2;
  return (
    <>
      <Headline>Build 0.1</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tNever - 0.4, { zoom: 1 }], [tNever + 0.6, { zoom: 2.6, x: L + px(0.1), y: 700 }]]}>
        {/* track */}
        <div style={{ position: "absolute", left: L, top: 660, width: RULER, height: 80, borderRadius: 16, background: C.panel, border: `3px solid ${C.dim}` }} />
        {/* fill */}
        <div style={{ position: "absolute", left: L, top: 660, width: px(fill), height: 80, borderRadius: 16, background: C.mint, boxShadow: `0 0 18px ${C.mint}66` }} />
        {/* the 1/8 attempt, overshooting */}
        {showEighth && <div style={{ position: "absolute", left: L, top: 660, width: px(1 / 8), height: 80, borderRadius: 16, background: `${C.coral}cc` }} />}
        {/* target line at 0.1 */}
        <div style={{ position: "absolute", left: L + px(0.1) - 3, top: 610, width: 6, height: 180, background: C.amber, boxShadow: `0 0 14px ${C.amber}` }} />
        <At x={L + px(0.1)} y={560}><Text size={54} color={C.amber}>0.1</Text></At>
      </Camera>
      <At x={CX} y={920}><Appear at={tEighth - 0.2} out={tSixteenth - 0.3} from="pop"><Chip color={C.coral} size={54}>1/8: too big</Chip></Appear></At>
      <At x={CX} y={920}><Appear at={tSixteenth - 0.2} out={tThirty - 0.3} from="pop"><Chip color={C.mint} size={54}>1/16 fits</Chip></Appear></At>
      <At x={CX} y={920}><Appear at={tThirty - 0.2} out={tNever - 0.3} from="pop"><Chip color={C.mint} size={54}>+ 1/32</Chip></Appear></At>
      <At x={CX} y={1080}><Appear at={tNever - 0.2} from="slam"><Text size={64} color={C.coral}>never lands exactly</Text></Appear></At>
      <Sfx name="pack/wrong" at={tEighth} volume={0.25} />
      <Sfx name="pack/click-soft" at={tSixteenth} volume={0.3} />
      <Sfx name="pack/click-soft-2" at={tThirty} volume={0.3} />
      <Sfx name="pack/zoom-in-out" at={tNever - 0.3} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- repeats forever, like 1/3
const RepeatBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tForever = at.word("forever", 1, 1.4), tThird = at.word("third", 1, 2.6);
  const groups = Math.floor(tween(t, 0.1, tForever + 0.6, 0, 5.01, (x) => x));
  return (
    <>
      <Headline>A tenth repeats forever</Headline>
      <At x={CX} y={560}><Appear at={0.05} from="fade">
        <div style={{ fontFamily: F.mono, fontSize: 60, color: C.ink, whiteSpace: "nowrap" }}>
          0.0<span>{Array.from({ length: groups }, (_, i) => <span key={i} style={{ color: i % 2 ? C.amber : C.mint }}>0011</span>)}</span>…
        </div>
      </Appear></At>
      <At x={CX} y={660}><Appear at={0.3} from="pop"><Text size={44} color={C.muted}>0.1 in binary</Text></Appear></At>
      <At x={CX} y={880}><Appear at={tThird - 0.3} from="up"><Text size={84} font={F.mono}>1/3 = 0.<span style={{ color: C.amber }}>3333333</span>…</Text></Appear></At>
      <At x={CX} y={990}><Appear at={tThird} from="pop"><Text size={44} color={C.muted}>in decimal</Text></Appear></At>
      <Sfx name="pack/digits" at={0.2} volume={0.25} />
      <Sfx name="pack/digits-2" at={tThird - 0.2} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- 53 digits, a hair too big
const RoundBody: React.FC = () => {
  const at = useAt();
  const t53 = at.word("53", 1, 0.9), tRounds = at.word("rounds", 1, 2.2), tHair = at.word("hair", 1, 4.4);
  return (
    <>
      <Headline>Keep 53 digits, round the rest</Headline>
      <At x={CX} y={560}><Appear at={0.05} from="fade"><Bits n={53} t0={t53 - 0.3} t1={tRounds - 0.1} perRow={18} size={38} color={C.mint} /></Appear></At>
      <At x={CX} y={760}><Appear at={tRounds - 0.1} from="pop"><Icon name="Scissors" size={90} color={C.coral} /></Appear></At>
      <At x={CX} y={920}><Appear at={tHair - 0.8} from="up">
        <div style={{ fontFamily: F.mono, fontSize: 52, color: C.ink, whiteSpace: "nowrap" }}>0.10000000000000000<span style={{ color: C.amber }}>555</span>…</div>
      </Appear></At>
      <Punch at={tHair}><At x={CX} y={1070}><Appear at={tHair - 0.2} from="slam"><Chip color={C.amber} size={56}>a hair too big</Chip></Appear></At></Punch>
      <Sfx name="pack/paper-rip" at={tRounds} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tNothing = at.word("nothing", 1, 1.0), t4 = at.word("4", 1, 2.6);
  return (
    <>
      <Headline>A hair is nothing</Headline>
      <At x={CX} y={640}><Appear at={0.05} from="fade"><LongAnswer size={76} /></Appear></At>
      <Punch at={t4}><At x={CX} y={900}><Appear at={t4 - 0.4} from="pop"><Text size={200} color={C.amber} glow>4?</Text></Appear></At></Punch>
      <Sfx name="pack/hmm" at={tNothing} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- the number line near 0.3
// storable neighbours L (stored 0.3, a hair below) and U (just above); true 0.3 sits at 20% of the gap, the exact sum at 50%
const NL = 140, NR = 940;
const xAt = (f: number) => NL + (NR - NL) * f;
const NumberLine: React.FC<{ sumX?: number; showSum?: number; showTrue?: number; gap?: number }> = ({ sumX = 0.5, showSum = 0, showTrue = 0, gap = 0 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
    <div style={{ position: "absolute", left: NL - 40, top: 718, width: NR - NL + 80, height: 6, background: C.dim }} />
    {[0, 1].map((f) => (
      <div key={f} style={{ position: "absolute", left: xAt(f) - 4, top: 680, width: 8, height: 82, background: C.mint, boxShadow: `0 0 12px ${C.mint}` }} />
    ))}
    <At x={xAt(0)} y={810}><Text size={40} color={C.mint}>can store</Text></At>
    <At x={xAt(1)} y={810}><Text size={40} color={C.mint}>can store</Text></At>
    {showTrue > 0 && <>
      <div style={{ position: "absolute", left: xAt(0.2) - 3, top: 620, width: 6, height: 100, background: C.ink, opacity: showTrue }} />
      <At x={xAt(0.2)} y={585}><Text size={44} color={C.ink} style={{ opacity: showTrue }}>real 0.3</Text></At>
    </>}
    {showSum > 0 && (
      <div style={{ position: "absolute", left: xAt(sumX) - 22, top: 699, width: 44, height: 44, borderRadius: 22, background: C.amber,
        boxShadow: `0 0 24px ${C.amber}`, opacity: showSum }} />
    )}
    {gap > 0 && (
      <div style={{ position: "absolute", left: xAt(0), top: 880, width: (xAt(1) - xAt(0)) * gap, height: 30,
        borderLeft: `5px solid ${C.amber}`, borderRight: `5px solid ${C.amber}`, borderBottom: `5px solid ${C.amber}` }} />
    )}
  </div>
);

const AddBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tAdd = at.word("Add", 1, 1.6), tHalfway = at.word("halfway", 1, 3.0), tUp = at.word("up", 1, 5.0);
  const sumX = tween(t, tUp - 0.2, tUp + 0.3, 0.5, 1);
  return (
    <>
      <Headline>0.1 + 0.2: both a hair high</Headline>
      <NumberLine showSum={tween(t, tAdd, tAdd + 0.3, 0, 1)} sumX={sumX} />
      <At x={xAt(0.5)} y={630}><Appear at={tAdd} out={tUp - 0.3} from="pop"><Text size={44} color={C.amber}>the sum</Text></Appear></At>
      <At x={CX} y={1000}><Appear at={tHalfway - 0.2} out={tUp - 0.3} from="pop"><Chip color={C.mint} size={54}>exactly halfway</Chip></Appear></At>
      <Punch at={tUp}><At x={CX} y={1000}><Appear at={tUp - 0.2} from="slam"><Chip color={C.amber} size={60}>rounds up →</Chip></Appear></At></Punch>
      <Sfx name="pack/whoosh-tiny" at={tUp - 0.2} volume={0.3} />
      <Sfx name="pack/ding-short" at={tUp + 0.2} volume={0.3} />
    </>
  );
};

const BelowBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tSmall = at.word("small", 1, 1.8), tMatch = at.word("match", 1, 3.2), tGap = at.word("gap", 1, 4.6);
  return (
    <>
      <Headline>And 0.3 itself?</Headline>
      <NumberLine showSum={1} sumX={1} showTrue={tween(t, 0.2, 0.6, 0, 1)} gap={tween(t, tGap - 0.3, tGap + 0.3, 0, 1)} />
      <At x={xAt(0)} y={630}><Appear at={tSmall - 0.3} from="pop"><Chip color={C.coral} size={42}>0.3 stored</Chip></Appear></At>
      <At x={xAt(1) - 40} y={630}><Appear at={tMatch - 0.4} from="pop"><Chip color={C.amber} size={42}>your sum</Chip></Appear></At>
      <At x={CX} y={1040}><Appear at={tGap - 0.1} from="up"><LongAnswer size={64} /></Appear></At>
      <Sfx name="pack/wrong" at={tMatch} volume={0.2} />
      <Sfx name="pack/ding" at={tGap + 0.1} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tThird = at.word("third", 1, 3.0), tCents = at.word("cents", 1, 6.0), tMoney = at.word("money", 1, 5.0);
  return (
    <>
      <At x={290} y={480}><Appear at={0.05} from="left">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <Text size={52} color={C.muted}>computer</Text><Text size={80} font={F.mono} color={C.amber}>1/10</Text><Text size={44} color={C.muted}>never ends</Text></div>
      </Appear></At>
      <At x={790} y={480}><Appear at={tThird - 0.4} from="right">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <Text size={52} color={C.muted}>you</Text><Text size={80} font={F.mono} color={C.amber}>1/3</Text><Text size={44} color={C.muted}>never ends</Text></div>
      </Appear></At>
      <At x={CX} y={820}><Appear at={tMoney - 0.3} from="pop"><Icon name="Coins" size={170} color={C.mint} glow /></Appear></At>
      <Punch at={tCents}><At x={CX} y={1050}><Appear at={tCents - 0.3} from="slam"><Text size={64} color={C.mint}>10¢ + 20¢ = 30¢ exactly</Text></Appear></At></Punch>
      <Sfx name="pack/cash-ting" at={tCents} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tSecond = at.word("0.1", 1, 3.0);
  return (
    <>
      <Headline>Which one is exact?</Headline>
      <At x={CX} y={560}><Appear at={0.2} from="left"><Text size={96} font={F.mono}>0.5 + 0.25</Text></Appear></At>
      <At x={CX} y={720}><Appear at={0.4} from="pop"><Text size={60} color={C.muted}>or</Text></Appear></At>
      <At x={CX} y={880}><Appear at={tSecond - 0.3} from="right"><Text size={96} font={F.mono}>0.1 + 0.7</Text></Appear></At>
      <At x={CX} y={1060}><Appear at={tSecond + 0.4} from="pop"><Text size={110} color={C.amber}>?</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="build"><BuildBody /></Span>
    <Span from="repeat"><RepeatBody /></Span>
    <Span from="round"><RoundBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="add"><AddBody /></Span>
    <Span from="below"><BelowBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
