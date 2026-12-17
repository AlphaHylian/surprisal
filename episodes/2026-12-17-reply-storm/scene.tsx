// "How one reply-all turns into a million emails"
// claim hook (1 reply-all -> 1,000,000 emails) -> rule out: nobody spams -> a reply-all hits every inbox
// -> 1,000 copies -> remove me +1,000 -> 10 x stop +10,000 -> re-hook: how big? -> 1,000 x 1,000 = a million
// -> double the list, 4x -> NHS 2016: 840,000 staff, 186 million, ~220 replies -> Microsoft's block
// -> payoff: everyone sent one, to everyone -> CTA: 10,000 people, half reply once? (50 million)
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;

/** A small envelope drawn in SVG. */
const Env: React.FC<{ w?: number; color?: string; lit?: boolean }> = ({ w = 60, color = C.amber, lit = true }) => {
  const h = w * 0.68;
  return (
    <svg width={w} height={h} viewBox="0 0 100 68" style={{ display: "block" }}>
      <rect x={3} y={3} width={94} height={62} rx={8} fill={lit ? color : C.dim} stroke={lit ? color : C.muted} strokeWidth={4} opacity={lit ? 1 : 0.6} />
      <polyline points="6,8 50,40 94,8" fill="none" stroke={C.bg} strokeWidth={6} strokeLinejoin="round" opacity={lit ? 0.85 : 0.4} />
    </svg>
  );
};

/** A grid of envelopes, the first `lit` of them coloured. */
const EnvGrid: React.FC<{ cols: number; rows: number; w: number; lit: number; color?: string; gap?: number }> = ({ cols, rows, w, lit, color = C.amber, gap = 10 }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${w}px)`, gap }}>
    {Array.from({ length: cols * rows }, (_, i) => <Env key={i} w={w} color={color} lit={i < lit} />)}
  </div>
);

/** Square of cells: rows = replies, columns = inboxes. `filled` rows coloured. */
const Square: React.FC<{ n: number; cell: number; filled: number; color?: string }> = ({ n, cell, filled, color = C.amber }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${n}, ${cell}px)`, gap: Math.max(2, cell * 0.12) }}>
    {Array.from({ length: n * n }, (_, i) => {
      const row = Math.floor(i / n);
      const f = Math.min(1, Math.max(0, filled - row));
      return <div key={i} style={{ width: cell, height: cell, borderRadius: cell * 0.18, background: f > 0 ? color : C.dim, opacity: f > 0 ? 0.35 + 0.65 * f : 0.7 }} />;
    })}
  </div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tMillion = at.word("million", 1, 2.3);
  return (
    <>
      <Riser to={tMillion} volume={0.45} />
      <HookText y={270} size={96}>{"1 reply-all:\n**1,000,000** emails"}</HookText>
      <Camera keys={[[0, { zoom: 1 }], [at.dur, { zoom: 1.05, x: 540, y: 680 }]]}>
        <At x={CX} y={680}><EnvGrid cols={12} rows={8} w={66} lit={96} gap={12} /></At>
      </Camera>
      <Punch at={tMillion}><At x={CX} y={1010}>
        <Counter from={1000} to={1000000} t0={0.05} t1={tMillion} comma size={64} color={C.amber} suffix=" emails" />
      </At></Punch>
      <Sfx name="pack/message" at={0.15} volume={0.3} />
      <Sfx name="pack/boom-short" at={tMillion} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tOne = at.word("one", 1, 1.8), tTrap = at.word("trap", 1, 2.8);
  return (
    <>
      <Headline>Nobody spams</Headline>
      {[0, 1, 2].map((i) => (
        <At key={i} x={240 + i * 300} y={620}><Appear at={0.1 + i * 0.25} from="pop">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            <Icon name="User" size={150} color={C.ink} />
            <Appear at={tOne - 0.2 + i * 0.1} from="pop"><Chip color={C.mint} size={54}>sends 1</Chip></Appear>
          </div>
        </Appear></At>
      ))}
      <At x={CX} y={1000}><Appear at={tTrap - 0.4} from="slam"><Text size={90} color={C.coral}>…that's the trap</Text></Appear></At>
      <Sfx name="pack/suspense-sting" at={tTrap} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- a reply-all hits every inbox
const ContextBody: React.FC = () => {
  const at = useAt();
  const tEvery = at.word("every", 1, 1.0);
  const xs = [160, 350, 540, 730, 920];
  return (
    <>
      <Headline>Reply all = every inbox</Headline>
      <At x={CX} y={480}><Appear at={0.05} from="drop"><Env w={170} /></Appear></At>
      {xs.map((x, i) => (
        <React.Fragment key={x}>
          <ArrowLine x1={CX} y1={560} x2={x} y2={830} t0={tEvery - 0.3 + i * 0.06} />
          <At x={x} y={900}><Appear at={tEvery + i * 0.08} from="up"><Icon name="Inbox" size={120} color={C.mint} /></Appear></At>
        </React.Fragment>
      ))}
      <Sfx name="pack/whoosh-fast" at={tEvery - 0.2} volume={0.3} />
    </>
  );
};

const ArrowLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; t0: number }> = ({ x1, y1, x2, y2, t0 }) => {
  const t = useT();
  const k = tween(t, t0, t0 + 0.4, 0, 1);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={C.amber} strokeWidth={6} strokeLinecap="round" opacity={k > 0 ? 0.8 : 0} />
    </svg>
  );
};

// ---------------------------------------------------------------- 1,000 copies / remove me / stop
const TallyBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t1000 = at.word("1,000", 2, 2.4);
  const tRemove = at.beat("remove"), tRemoveMe = tRemove + 1.6, tAnother = at.word("Another", 1, tRemove + 2.8);
  const tStop = at.beat("stop"), tTen = at.word("10,000", 1, tStop + 3.2);
  const total = t < tAnother - 0.2 ? 1000 : t < tTen - 0.4 ? 2000 : 12000;
  const from = t < tAnother - 0.2 ? 0 : t < tTen - 0.4 ? 1000 : 2000;
  const c0 = t < tAnother - 0.2 ? 0.2 : t < tTen - 0.4 ? tAnother - 0.2 : tTen - 0.4;
  const head = t < tRemove ? "Your email" : t < tStop ? "\"Please remove me\"" : "\"Stop replying all!\"";
  return (
    <>
      <Headline>{head}</Headline>
      <At x={CX} y={470}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
          <Counter key={total} from={from} to={total} t0={c0} t1={c0 + 0.6} comma size={130} color={C.amber} />
          <Text size={56} color={C.muted}>copies</Text>
        </div>
      </At>
      {/* the replies stack up */}
      <At x={CX} y={700}><Appear at={0.1} from="pop"><Chip color={C.ink} text={C.bg} size={50}>to: all 1,000</Chip></Appear></At>
      <At x={CX} y={830}><Appear at={tRemove + 0.2} from="left"><Chip color={C.coral} text={C.ink} size={50}>RE: please remove me</Chip></Appear></At>
      {Array.from({ length: 10 }, (_, i) => (
        <At key={i} x={CX - 135 + (i % 5) * 70} y={960 + Math.floor(i / 5) * 90}>
          <Appear at={tStop + 0.3 + i * 0.12} from="drop"><Env w={56} color={C.coral} /></Appear>
        </At>
      ))}
      <At x={CX + 300} y={1005}><Appear at={tStop + 0.3} from="fade"><Text size={46} color={C.coral}>× 10</Text></Appear></At>
      <Sfx name="pack/message" at={tRemove + 0.2} volume={0.3} />
      {Array.from({ length: 10 }, (_, i) => <Sfx key={i} name="pack/click-soft" at={tStop + 0.3 + i * 0.12} volume={0.18} />)}
      <Sfx name="pack/ding" at={t1000 - 0.1} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tBig = at.word("big", 1, 0.8);
  return (
    <>
      <Headline>How big can one thread get?</Headline>
      <Camera keys={[[0, { zoom: 1 }], [at.dur, { zoom: 1.15, x: 540, y: 700 }]]}>
        <At x={CX} y={700}><Env w={360} /></At>
      </Camera>
      <At x={CX} y={1040}><Appear at={tBig - 0.2} from="pop"><Text size={150} color={C.amber} glow>?</Text></Appear></At>
      <Sfx name="pack/hmm" at={tBig} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 1,000 x 1,000
const SquareBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tMight = at.word("reply", 2, 3.6), tOnce = at.word("once", 1, 5.6), tTimes = at.word("times", 1, 7.0), tMillion = at.word("million", 1, 8.4);
  const filled = tween(t, tOnce - 0.3, tMillion, 1, 20);
  return (
    <>
      <Headline>Every reply × every inbox</Headline>
      <At x={CX + 40} y={700}><Square n={20} cell={26} filled={t < 0.3 ? 0 : t < tOnce - 0.3 ? 1 : filled} /></At>
      <At x={CX + 40} y={370}><Appear at={0.3} from="down"><Text size={44} color={C.mint}>1,000 inboxes →</Text></Appear></At>
      <At x={210} y={700} rotate={-90}><Appear at={tMight - 0.4} from="fade"><Text size={44} color={C.mint}>1,000 replies →</Text></Appear></At>
      <At x={CX} y={1070}><Appear at={tTimes - 0.4} from="up">
        <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
          <Text size={60} color={C.ink} font={F.mono}>1,000 × 1,000 =</Text>
          <Counter from={1000} to={1000000} t0={tTimes} t1={tMillion} comma size={72} color={C.amber} />
        </div>
      </Appear></At>
      <Sfx name="pack/ding" at={tMillion} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- double the list
const GrowBody: React.FC = () => {
  const at = useAt();
  const tDouble = at.word("Double", 1, 0.3), tFour = at.word("four", 1, 1.8);
  return (
    <>
      <Headline>2× the list</Headline>
      <At x={260} y={640}><Appear at={0.05} from="pop"><Square n={2} cell={90} filled={2} color={C.mint} /></Appear></At>
      <At x={260} y={800}><Text size={48} color={C.muted}>1,000 people</Text></At>
      <At x={720} y={640}><Appear at={tDouble + 0.3} from="pop"><Square n={4} cell={90} filled={4} color={C.amber} /></Appear></At>
      <At x={720} y={890}><Appear at={tDouble + 0.3} from="fade"><Text size={48} color={C.muted}>2,000 people</Text></Appear></At>
      <At x={CX} y={1040}><Appear at={tFour - 0.3} from="slam"><Text size={80} color={C.amber} glow>4× the emails</Text></Appear></At>
      <Sfx name="pack/pop" at={tDouble + 0.3} volume={0.3} />
      <Sfx name="pack/ding-short" at={tFour} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- NHS 2016
const NhsBody: React.FC = () => {
  const at = useAt();
  const t840 = at.word("840,000", 1, 2.6), t186 = at.word("186", 1, 4.6), t220 = at.word("220", 1, 7.6);
  return (
    <>
      <Headline>2016: one test email</Headline>
      <At x={CX} y={480}><Appear at={t840 - 0.5} from="pop">
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Icon name="Users" size={110} color={C.mint} />
          <Text size={70} color={C.ink}>840,000 staff</Text>
        </div>
      </Appear></At>
      <Shake at={t186 + 0.6}><At x={CX} y={720}>
        <Counter from={840000} to={186000000} t0={t186 - 1.2} t1={t186 + 0.6} comma size={118} color={C.coral} />
      </At></Shake>
      <At x={CX} y={840}><Appear at={t186 - 0.6} from="fade"><Text size={50} color={C.muted}>emails followed</Text></Appear></At>
      <At x={CX} y={1040}><Appear at={t220 - 0.4} from="slam"><Chip color={C.amber} size={66}>only ≈ 220 replies</Chip></Appear></At>
      <Sfx name="pack/wrong" at={t186 + 0.6} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- Microsoft's block
const FixBody: React.FC = () => {
  const at = useAt();
  const t10 = at.word("10", 1, 3.2), t5000 = at.word("5,000", 1, 4.6), tHour = at.word("hour", 1, 5.6), tBlocks = at.word("blocks", 1, 1.6);
  const rows: [string, number][] = [["10 reply-alls", t10], ["5,000+ people", t5000], ["within 1 hour", tHour]];
  return (
    <>
      <Headline>The fix</Headline>
      <At x={CX} y={520}><Appear at={0.1} from="pop"><Icon name="ShieldBan" size={200} color={C.mint} glow /></Appear></At>
      {rows.map(([s, tt], i) => (
        <At key={s} x={CX} y={760 + i * 105}><Appear at={tt - 0.3} from="left"><Chip color={C.panel} text={C.ink} size={56}>{s}</Chip></Appear></At>
      ))}
      <At x={CX} y={1090}><Appear at={tHour + 0.1} from="slam"><Text size={66} color={C.coral}>reply all: blocked</Text></Appear></At>
      {rows.map(([s, tt]) => <Sfx key={s} name="pack/click-hard" at={tt} volume={0.25} />)}
      <Sfx name="pack/slam-metal" at={tHour + 0.15} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tEveryone = at.word("Everyone", 1, 1.8), tTo = at.word("everyone", 2, 3.2);
  return (
    <>
      <Headline color={C.amber}>Nobody sent a million</Headline>
      <At x={CX} y={630}><Square n={20} cell={26} filled={20} /></At>
      <At x={CX} y={1030}><Appear at={tEveryone - 0.2} from="up"><Text size={66} color={C.ink}>everyone sent <span style={{ color: C.amber }}>one</span>, to everyone</Text></Appear></At>
      <Sfx name="pack/notify-idea" at={tTo} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const t10k = at.word("10,000", 1, 0.8), tHalf = at.word("half", 1, 1.8), tHow = at.word("How", 1, 3.0);
  return (
    <>
      <At x={CX} y={460}><Appear at={t10k - 0.3} from="pop"><Chip color={C.mint} size={70}>10,000 people</Chip></Appear></At>
      <At x={CX} y={660}><Appear at={tHalf - 0.3} from="up"><Text size={74} color={C.ink}>half reply once</Text></Appear></At>
      <Shake at={tHow + 0.4}><At x={CX} y={890}><Appear at={tHow - 0.2} from="slam"><Text size={140} color={C.amber} glow>? emails</Text></Appear></At></Shake>
      <Sfx name="pack/hmm" at={tHow + 0.3} volume={0.3} />
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="one" to="stop"><TallyBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="square"><SquareBody /></Span>
    <Span from="grow"><GrowBody /></Span>
    <Span from="nhs"><NhsBody /></Span>
    <Span from="fix"><FixBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
