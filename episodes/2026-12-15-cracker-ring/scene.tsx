// "Pull Christmas crackers in pairs, not in a ring"
// versus hook (ring vs pairs, 4x) -> rule out: six prizes either way -> one winner per cracker, coin flip, everyone
// must win exactly one -> ring: 2^6 = 64 ways -> only 2 work: 1 in 32 -> re-hook: someone goes without 31 in 32
// -> pairs: each pair 1/2 -> 1/8, 4x -> nothing beats 1 in 8 -> payoff -> CTA subscribe (the one without a hat)
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, Emoji, F, Headline, HookText, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
type P = [number, number];
const RED = "#E5484D", GOLD = "#F2C14E";

const ringSeats = (cx = CX, cy = 700, r = 290): P[] =>
  Array.from({ length: 6 }, (_, i) => [cx + r * Math.sin((i * Math.PI) / 3), cy - r * Math.cos((i * Math.PI) / 3)]);
const RING_EDGES: [number, number][] = Array.from({ length: 6 }, (_, i) => [i, (i + 1) % 6]);
const pairSeats = (y = 450): P[] => [[290, y], [790, y], [290, y + 240], [790, y + 240], [290, y + 480], [790, y + 480]];
const PAIR_EDGES: [number, number][] = [[0, 1], [0, 1], [2, 3], [2, 3], [4, 5], [4, 5]];

/** People and crackers. `win[i]` = which end of cracker i wins (0 = first person, 1 = second, undefined = not pulled yet).
 *  `show` = 0..1, how far the prizes have travelled to their winners. */
const Table: React.FC<{ seats: P[]; edges: [number, number][]; win?: (0 | 1 | undefined)[]; show?: number; table?: boolean; face?: number }> =
  ({ seats, edges, win = [], show = 1, table = true, face = 92 }) => {
    const prizes = seats.map(() => 0);
    edges.forEach((e, i) => { if (win[i] !== undefined && show > 0.6) prizes[e[win[i]!]]++; });
    const allPulled = edges.every((_, i) => win[i] !== undefined) && show > 0.6;
    return (
      <>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {table && <circle cx={CX} cy={700} r={210} fill={C.panel} stroke={C.dim} strokeWidth={6} />}
          {edges.map(([a, b], i) => {
            const [ax, ay] = seats[a], [bx, by] = seats[b];
            const dup = edges.findIndex((e) => e[0] === a && e[1] === b) !== i; // second cracker of a pair
            const off = edges.filter((e) => e[0] === a && e[1] === b).length > 1 ? (dup ? 34 : -34) : 0;
            const mx = (ax + bx) / 2, my = (ay + by) / 2 + off;
            const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
            const len = Math.hypot(bx - ax, by - ay) - face * 1.15;
            const w = win[i];
            const split = w === undefined ? 0 : Math.min(1, show * 2) * 26;
            const gx = w === undefined ? mx : mx + ((w === 0 ? ax : bx) - mx) * show * 0.75;
            const gy = w === undefined ? my : my + ((w === 0 ? ay : by) - my) * show * 0.75 - 30 * Math.sin(show * Math.PI);
            return (
              <g key={i}>
                <g transform={`translate(${mx} ${my}) rotate(${ang})`}>
                  <rect x={-len / 2 - split} y={-16} width={len / 2} height={32} rx={10} fill={RED} />
                  <rect x={split} y={-16} width={len / 2} height={32} rx={10} fill={RED} />
                  <rect x={-len / 2 - split} y={-16} width={14} height={32} fill={GOLD} />
                  <rect x={len / 2 + split - 14} y={-16} width={14} height={32} fill={GOLD} />
                </g>
                <circle cx={gx} cy={gy} r={17} fill={C.amber} stroke={C.bg} strokeWidth={4} />
              </g>
            );
          })}
        </svg>
        {seats.map(([x, y], i) => {
          const sad = allPulled && prizes[i] === 0;
          return (
            <At key={i} x={x} y={y}>
              <div style={{ position: "relative" }}>
                <Emoji char={sad ? "😞" : prizes[i] > 0 ? "😀" : "🙂"} size={face} />
                {prizes[i] > 0 && <div style={{ position: "absolute", top: -face * 0.55, left: "50%", transform: "translateX(-50%)", fontSize: face * 0.5, whiteSpace: "nowrap" }}>{"👑".repeat(prizes[i])}</div>}
              </div>
            </At>
          );
        })}
      </>
    );
  };

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t4 = at.word("4", 1, 1.9);
  return (
    <>
      <Riser to={t4} volume={0.45} />
      <HookText y={230} size={88}>{"Ring vs pairs:\n**4x** the prizes for all"}</HookText>
      <Table seats={ringSeats(CX, 760, 260)} edges={RING_EDGES} table={false} face={84} />
      <Punch at={t4}><At x={CX} y={760}><Text size={120} color={C.amber} glow>4x</Text></At></Punch>
      <Sfx name="pack/party-horn" at={t4} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tP = at.word("people", 1, 1.6), tC = at.word("crackers", 1, 2.4), tPr = at.word("prizes", 1, 3.2);
  return (
    <>
      <Headline>Can it even matter?</Headline>
      {([["6 people", Math.min(0.1, tP), 560, "🧑"], ["6 crackers", Math.min(0.6, tC), 760, "🎉"], ["6 prizes", Math.min(1.1, tPr), 960, "👑"]] as [string, number, number, string][]).map(([s, tt, y, e]) => (
        <At key={s} x={CX} y={y}><Appear at={tt} from="left">
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}><Emoji char={e} size={110} /><Text size={80}>{s}</Text></div>
        </Appear></At>
      ))}
    </>
  );
};

// ---------------------------------------------------------------- one winner per cracker
const ContextBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tFlip = at.word("coin", 1, 2.2), tExactly = at.word("exactly", 1, 6.2);
  const pull = tween(t, 0.3, 1.3, 0, 1);
  return (
    <>
      <Headline>One cracker, one winner</Headline>
      <Table seats={[[300, 640], [780, 640]]} edges={[[0, 1]]} win={[t > 0.3 ? 1 : undefined]} show={pull} table={false} face={130} />
      <At x={CX} y={880}><Appear at={tFlip - 0.3} from="pop"><Chip color={C.mint} size={56}>50 / 50</Chip></Appear></At>
      <At x={CX} y={1070}><Appear at={tExactly - 0.4} from="up"><Text size={56} color={C.amber}>everyone wins exactly 1</Text></Appear></At>
      <Sfx name="pack/pop" at={0.8} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- ring: 64 ways
const RingBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tLeft = at.word("left", 1, 3.0), t64 = at.word("64", 1, 6.4);
  // flicker through outcomes once the narrator says "left or right"
  const k = t < tLeft ? -1 : Math.floor((t - tLeft) * 5);
  const win = RING_EDGES.map((_, i) => (k < 0 ? undefined : (((k * 37 + i * 11) >> (i % 3)) & 1) as 0 | 1));
  return (
    <>
      <Headline>In a ring</Headline>
      <Table seats={ringSeats()} edges={RING_EDGES} win={win} show={1} />
      <At x={CX} y={1100}><Appear at={t64 - 1.2} from="up">
        <div style={{ display: "flex", gap: 24, alignItems: "baseline" }}>
          <Text size={66} color={C.ink} font={F.mono}>2⁶ =</Text>
          <Counter from={2} to={64} t0={t64 - 1.0} t1={t64} size={100} color={C.amber} />
          <Text size={56} color={C.muted}>ways</Text>
        </div>
      </Appear></At>
      {k >= 0 && <Sfx name="pack/click-soft" at={tLeft} volume={0.3} />}
    </>
  );
};

// ---------------------------------------------------------------- ring: only 2 work
const RingTwoBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tLeftHand = at.word("left", 1, 2.6), tRight = at.word("right", 1, 4.2), t32 = at.word("32", 1, 7.4);
  const win: (0 | 1)[] = RING_EDGES.map(() => (t < tRight - 0.2 ? 0 : 1));
  const show = t < tRight - 0.2 ? tween(t, tLeftHand - 0.4, tLeftHand + 0.4, 0, 1) : tween(t, tRight - 0.2, tRight + 0.6, 0, 1);
  return (
    <>
      <Headline>Only 2 of the 64 work</Headline>
      <Camera keys={[[0, { zoom: 1 }], [t32 - 0.4, { zoom: 1 }], [t32 + 0.3, { zoom: 0.9, x: 540, y: 700 }]]}>
        <Table seats={ringSeats()} edges={RING_EDGES} win={win} show={show} />
      </Camera>
      <At x={CX} y={1100}><Appear at={t32 - 0.4} from="slam"><Chip color={C.coral} text={C.ink} size={66}>1 in 32</Chip></Appear></At>
      <Sfx name="pack/ding-short" at={tLeftHand} volume={0.3} />
      <Sfx name="pack/ding-short" at={tRight} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const t31 = at.word("31", 1, 1.6), tSeat = at.word("seating", 1, 3.4);
  const win: (0 | 1)[] = [0, 0, 1, 0, 1, 1];
  return (
    <>
      <Headline>Someone goes without</Headline>
      <Table seats={ringSeats()} edges={RING_EDGES} win={win} show={1} />
      <At x={CX} y={700}><Appear at={t31 - 0.3} from="pop"><Text size={80} color={C.coral}>31 in 32</Text></Appear></At>
      <At x={CX} y={1100}><Appear at={tSeat - 0.3} from="up"><Text size={64} color={C.amber}>fix it with seating?</Text></Appear></At>
      <Sfx name="pack/crowd-aww" at={t31} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- pairs
const PairsBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tTwo = at.word("two", 1, 2.4), tEach = at.word("each", 2, 4.6), tHalf = at.word("half", 1, 6.0);
  const win = [t > tEach - 0.6 ? 0 : undefined, t > tEach - 0.6 ? 1 : undefined, undefined, undefined, undefined, undefined] as (0 | 1 | undefined)[];
  return (
    <>
      <Headline>Three pairs, two crackers each</Headline>
      <Appear at={0.1} from="fade"><Table seats={pairSeats()} edges={PAIR_EDGES} win={win} show={tween(t, tEach - 0.6, tEach + 0.2, 0, 1)} table={false} face={100} /></Appear>
      <At x={CX} y={565}><Appear at={tEach - 0.2} from="pop"><Text size={46} color={C.mint}>1 each ✓</Text></Appear></At>
      <At x={CX} y={1110}><Appear at={tHalf - 0.3} from="up"><Chip color={C.mint} size={56}>half the time</Chip></Appear></At>
      <Sfx name="pack/whoosh-fast" at={tTwo - 0.2} volume={0.25} />
    </>
  );
};

const PairsTwoBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t8 = at.word("8", 1, 4.0), tFour = at.word("Four", 1, 5.0);
  const show = tween(t, 0.2, 1.0, 0, 1);
  return (
    <>
      <Headline>½ × ½ × ½</Headline>
      <Table seats={pairSeats(420)} edges={PAIR_EDGES} win={[0, 1, 1, 0, 0, 1]} show={show} table={false} face={96} />
      <At x={CX} y={1020}><Appear at={t8 - 0.3} from="slam"><Chip color={C.amber} size={64}>1 in 8</Chip></Appear></At>
      <At x={CX} y={1120}><Appear at={tFour - 0.3} from="up"><Text size={54} color={C.ink}>ring: 1 in 32 → <span style={{ color: C.amber }}>4x</span></Text></Appear></At>
      <Sfx name="pack/correct" at={t8} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- nothing beats 1 in 8
const BestBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tChecked = at.word("checked", 1, 3.0);
  return (
    <>
      <Headline>Every way to pull 6 crackers</Headline>
      <At x={CX} y={640}><Counter from={0} to={38760} t0={0.2} t1={tChecked} size={140} color={C.ink} /></At>
      <At x={CX} y={800}><Text size={50} color={C.muted}>ways checked</Text></At>
      <At x={CX} y={1020}><Appear at={tChecked} from="pop"><Text size={66} color={C.amber}>best: 1 in 8 (pairs)</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tFewer = at.word("fewer", 1, 3.0);
  return (
    <>
      <Headline color={C.amber}>Fewer ways to go wrong</Headline>
      <At x={290} y={640}><Text size={54} color={C.coral}>ring</Text></At>
      <At x={790} y={640}><Text size={54} color={C.mint}>pairs</Text></At>
      <At x={290} y={790}><Text size={110} color={C.coral}>3%</Text></At>
      <At x={790} y={790}><Appear at={tFewer - 0.4} from="pop"><Text size={110} color={C.mint}>12.5%</Text></Appear></At>
      <At x={CX} y={1040}><Emoji char="👑" size={130} /></At>
      <Sfx name="pack/notify-idea" at={tFewer} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tHat = at.word("hat", 1, 2.0);
  return (
    <>
      <Shake at={tHat}><At x={CX} y={680}><Emoji char="😞" size={260} /></At></Shake>
      <At x={CX} y={980}><Appear at={tHat - 0.3} from="up"><Text size={56} color={C.muted}>no hat this year</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="ring"><RingBody /></Span>
    <Span from="ringtwo"><RingTwoBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="pairs"><PairsBody /></Span>
    <Span from="pairstwo"><PairsTwoBody /></Span>
    <Span from="best"><BestBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
