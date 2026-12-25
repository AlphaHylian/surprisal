// "Gift swap with stealing: go first or go last?"
// versus hook ($28 vs $77) -> rule out: the whole pile, all wrapped -> 10 guests, unwrap or steal -> wrapped = $50
// -> steal, best of 9 open = $90 -> first gets robbed -> re-hook -> 3 steals = locked -> 200,000 swaps
// -> final-swap rule flips it: $91 / $57 -> payoff -> CTA subscribe
import React from "react";
import { Appear, Arrow, At, C, Chip, Counter, Emoji, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const VALS = [35, 62, 18, 81, 47, 90, 26, 55, 70, 0];

/** A guest badge with their number. */
const Guest: React.FC<{ n: number; color?: string; size?: number }> = ({ n, color = C.ink, size = 130 }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", border: `6px solid ${color}`, background: `${color}22`, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Text size={size * 0.5} color={color}>{n}</Text>
  </div>
);

/** Ten gifts, two rows of five. Open ones show a price; `hi` is outlined in amber. */
const Pile: React.FC<{ y?: number; open?: number; hi?: number; locked?: number[] }> = ({ y = 640, open = 0, hi, locked = [] }) => (
  <>{VALS.map((v, i) => {
    const x = 156 + (i % 5) * 192, yy = y + Math.floor(i / 5) * 210;
    const isOpen = i < open, on = hi === i, lk = locked.includes(i);
    return (
      <At key={i} x={x} y={yy}>
        <div style={{ width: 168, height: 168, borderRadius: 28, display: "flex", alignItems: "center", justifyContent: "center",
          border: `5px solid ${lk ? C.coral : on ? C.amber : C.dim}`, background: on ? `${C.amber}22` : C.panel, transform: `scale(${on ? 1.08 : 1})` }}>
          {lk ? <Icon name="Lock" size={86} color={C.coral} /> : isOpen ? <Text size={56} color={on ? C.amber : C.mint}>${v}</Text> : <Emoji char="🎁" size={98} />}
        </div>
      </At>
    );
  })}</>
);

/** Two result columns: first guest vs last guest, bars scaled to $100. */
const Duel: React.FC<{ a: number; b: number; ta?: number; tb?: number; a0?: number; b0?: number; ca?: string; cb?: string; base?: number }> =
  ({ a, b, ta = -1, tb = -1, a0 = 0, b0 = 0, ca = C.coral, cb = C.mint, base = 980 }) => {
    const t = useT();
    const va = tween(t, ta, ta + 0.6, a0, a), vb = tween(t, tb, tb + 0.6, b0, b);
    const col = (x: number, v: number, c: string, n: number, label: string) => (
      <>
        <div style={{ position: "absolute", left: x - 120, top: base - v * 4.4, width: 240, height: v * 4.4, borderRadius: "20px 20px 0 0", background: c }} />
        {v > 1 && <At x={x} y={base - v * 4.4 - 55}><Text size={92} color={c}>${Math.round(v)}</Text></At>}
        <At x={x - 90} y={base + 80}><Guest n={n} color={c} size={96} /></At>
        <At x={x + 45} y={base + 80}><Text size={54} color={C.ink}>{label}</Text></At>
      </>
    );
    return <>{col(290, va, ca, 1, "first")}{col(790, vb, cb, 10, "last")}</>;
  };

const HookBody: React.FC = () => {
  const at = useAt();
  const tL = at.word("Last", 2, 1.9);
  return (<>
    <Riser to={tL} volume={0.45} />
    <HookText y={290} size={100}>{"Gift swap:\n**go first or last?**"}</HookText>
    <Punch at={tL}><Duel a={28} b={77} /></Punch>
    <Sfx name="pack/kaching" at={tL} volume={0.3} />
  </>);
};

const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tBut = at.word("But", 1, 2.4), tW = at.word("wrapped", 1, 3.6);
  return (<>
    <Headline>First gets the whole pile</Headline>
    <At x={CX} y={430}><Appear from="pop"><Guest n={1} color={C.amber} /></Appear></At>
    <Pile y={650} />
    <Shake at={tW}><At x={CX} y={1060}><Appear at={tBut} from="up"><Text size={64} color={C.coral}>all wrapped</Text></Appear></At></Shake>
  </>);
};

const ContextBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t100 = at.word("100", 1, 2.2), tU = at.word("unwrap", 1, 4), tS = at.word("steal", 1, 5);
  return (<>
    <Headline>{t < tU - 0.2 ? "10 guests, 10 gifts" : "Unwrap or steal?"}</Headline>
    <Pile y={480} open={t > tU ? 4 : 0} hi={t > tS ? 3 : undefined} />
    <At x={CX} y={900}><Appear at={t100 - 0.2} out={tU - 0.3} from="pop"><Chip size={56}>$0 to $100 each</Chip></Appear></At>
    <At x={300} y={950}><Appear at={tU - 0.1} from="left"><div style={{ display: "flex", alignItems: "center", gap: 20 }}><Icon name="Gift" size={100} color={C.ink} /><Text size={60}>unwrap</Text></div></Appear></At>
    <At x={770} y={950}><Appear at={tS - 0.1} from="right"><div style={{ display: "flex", alignItems: "center", gap: 20 }}><Icon name="Hand" size={100} color={C.amber} /><Text size={60} color={C.amber}>steal</Text></div></Appear></At>
    <Sfx name="pack/paper-rip" at={tU} volume={0.35} />
  </>);
};

const UnwrapBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t50 = at.word("50", 1, 2.6);
  return (<>
    <Headline>Unwrapping is a gamble</Headline>
    <At x={CX} y={560}><Appear from="pop"><div style={{ transform: `rotate(${Math.sin(t * 9) * 5}deg)` }}><Emoji char="🎁" size={300} /></div></Appear></At>
    <Punch at={t50}><At x={CX} y={860}><Counter from={0} to={50} t0={0.5} t1={t50 + 0.1} size={170} color={C.amber} prefix="$" /></At></Punch>
    <At x={CX} y={1010}><Appear at={t50} from="fade"><Text size={56} color={C.muted}>on average</Text></Appear></At>
  </>);
};

const StealBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t9 = at.word("9", 1, 2.8), t90 = at.word("90", 1, 5);
  const open = Math.round(tween(t, t9 - 0.6, t90 - 0.8, 3, 9));
  return (<>
    <Headline>Open beats $50? Steal it.</Headline>
    <Pile y={480} open={open} hi={t > t90 - 0.3 ? 5 : t < t9 - 0.6 ? 1 : 3} />
    <Punch at={t90}><At x={CX} y={920}><Appear at={t90 - 0.2} from="slam"><Text size={140} color={C.amber} glow>$90</Text></Appear></At></Punch>
    <At x={CX} y={1050}><Appear at={t90 + 0.1} from="fade"><Text size={52} color={C.muted}>average best of 9</Text></Appear></At>
    <Sfx name="pack/kaching" at={t90} volume={0.3} />
  </>);
};

const FirstBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tN = at.word("nothing", 1, 1.4), tG = at.word("good", 1, 3.4), tT = at.word("takes", 1, 4.6);
  const x = tween(t, tT, tT + 0.6, 280, 790);
  return (<>
    <Headline>Go first, get robbed</Headline>
    <At x={280} y={520}><Appear from="pop"><Guest n={1} color={C.coral} size={170} /></Appear></At>
    <At x={790} y={520}><Appear at={tG} from="pop"><Guest n={2} color={C.mint} size={170} /></Appear></At>
    <At x={CX} y={760}><Appear at={tN - 0.1} out={tG - 0.4} from="up"><Text size={64} color={C.muted}>nothing to steal</Text></Appear></At>
    <At x={x} y={790}><Appear at={tG - 0.1} from="pop"><Chip size={88}>$81</Chip></Appear></At>
    <Arrow x1={400} y1={960} x2={670} y2={960} t0={tT} t1={tT + 0.5} bend={-70} color={C.coral} />
    <At x={280} y={790}><Appear at={tT + 0.6} from="pop"><Emoji char="🎁" size={150} /></Appear></At>
    <Sfx name="pack/crowd-aww" at={tT + 0.2} dur={1.6} volume={0.25} />
  </>);
};

const RehookBody: React.FC = () => {
  const at = useAt();
  const tN = at.word("Not", 1, 1.8);
  return (<>
    <Headline>Last gets $90?</Headline>
    <At x={CX} y={520}><Appear from="pop"><Guest n={10} color={C.mint} size={220} /></Appear></At>
    <At x={CX} y={800}><Appear at={0.2} from="up"><Text size={180} color={C.amber}>$90</Text></Appear></At>
    <Shake at={tN}><At x={CX} y={1010}><Appear at={tN - 0.05} from="slam"><Text size={84} color={C.coral}>not quite</Text></Appear></At></Shake>
  </>);
};

const LockBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t3 = at.word("3", 1, 0.9), tL = at.word("locked", 1, 2), tB = at.word("best", 1, 3.2);
  const k = Math.min(3, Math.max(0, Math.floor((t - 0.2) / Math.max(0.2, (t3 + 0.3) / 3))));
  return (<>
    <Headline>3 steals = locked</Headline>
    <Pile y={480} open={9} hi={5} locked={t > tB ? [5, 3] : t > tL ? [5] : []} />
    {[0, 1, 2].map((i) => <At key={i} x={340 + i * 200} y={930}><Icon name="Hand" size={140} color={i < k ? C.coral : C.dim} /></At>)}
    <At x={CX} y={1075}><Appear at={tL} from="up"><Text size={56} color={C.coral}>nobody can take it</Text></Appear></At>
    <Sfx name="pack/click-metal" at={tL} volume={0.45} />
    <Sfx name="pack/click-metal" at={tB} volume={0.35} />
  </>);
};

const ResultBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t2 = at.word("200,000", 1, 0.8), t28 = at.word("28", 1, 3.6), t77 = at.word("77", 1, 5.2);
  return (<>
    <Headline>{t < t28 - 0.8 ? "200,000 swaps" : "No final swap: last wins"}</Headline>
    <At x={CX} y={420}><Appear at={0} out={t28 - 0.7} from="fade"><Counter from={0} to={200000} t0={0.2} t1={t2 + 0.9} size={130} color={C.amber} /></Appear></At>
    <Punch at={t77}><Duel a={28} b={77} ta={t28 - 0.2} tb={t77 - 0.2} /></Punch>
    <Sfx name="pack/kaching" at={t77} volume={0.3} />
  </>);
};

const TwistBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tF = at.word("final", 1, 4), t91 = at.word("91", 1, 6), t57 = at.word("57", 1, 7.6);
  return (<>
    <Headline color={t > tF ? C.amber : C.ink}>{t > tF - 0.2 ? "House rule: a final swap" : "Check the house rules"}</Headline>
    <At x={CX} y={400}><Appear at={tF} out={t91 - 0.6} from="pop"><Chip size={50}>guest 1 swaps last</Chip></Appear></At>
    <Punch at={t91}><Duel a={91} b={57} a0={28} b0={77} ta={t91 - 0.2} tb={t57 - 0.2} ca={t > t91 - 0.2 ? C.mint : C.coral} cb={t > t57 - 0.2 ? C.coral : C.mint} /></Punch>
    <Sfx name="pack/swoosh" at={t91 - 0.1} volume={0.35} />
    <Sfx name="pack/wrong" at={t57} volume={0.22} />
  </>);
};

const PayoffBody: React.FC = () => {
  const at = useAt();
  const t1 = at.word("first", 1, 3.4), t2 = at.word("last", 1, 5.4);
  const q1 = at.word("Final", 1, 2.4), q2 = at.word("No", 1, 4.2);
  const row = (y: number, q: string, a: string, n: number, tq: number, ta: number) => (<>
    <At x={CX} y={y}><Appear at={tq - 0.1} from="left"><Text size={64} color={C.ink}>{q}</Text></Appear></At>
    <At x={CX} y={y + 145}><Appear at={ta - 0.2} from="slam"><div style={{ display: "flex", alignItems: "center", gap: 28 }}><Guest n={n} color={C.amber} size={130} /><Text size={104} color={C.amber}>{a}</Text></div></Appear></At>
  </>);
  return (<>
    <Headline>Ask before you draw</Headline>
    <At x={CX} y={400}><Appear from="pop"><Icon name="MessageCircleQuestion" size={120} color={C.mint} /></Appear></At>
    {row(570, "final swap?", "go first", 1, q1, t1)}
    {row(880, "no final swap?", "go last", 10, q2, t2)}
    <Sfx name="pack/correct" at={t2} volume={0.3} />
  </>);
};

const CtaBody: React.FC = () => {
  const t = useT();
  return (<>
    <Duel a={28} b={77} />
    <At x={tween(t, 0.3, 1.6, 290, 790)} y={400}><Emoji char="🎁" size={170} /></At>
    <At x={CX} y={250}><Text size={60} color={C.muted}>first or last?</Text></At>
  </>);
};

const Scene: React.FC = () => (<>
  <Span from="hook"><HookBody /></Span>
  <Span from="ruleout"><RuleoutBody /></Span>
  <Span from="context"><ContextBody /></Span>
  <Span from="unwrap"><UnwrapBody /></Span>
  <Span from="steal"><StealBody /></Span>
  <Span from="first"><FirstBody /></Span>
  <Span from="rehook"><RehookBody /></Span>
  <Span from="lock"><LockBody /></Span>
  <Span from="result"><ResultBody /></Span>
  <Span from="twist"><TwistBody /></Span>
  <Span from="payoff"><PayoffBody /></Span>
  <Span from="cta"><CtaBody /></Span>
</>);
export default Scene;
