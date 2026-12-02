// "3 for 2 or 30% off? The small print decides": the cheapest is free, so 3 for 2 saves cheapest / total.
// versus hook -> sounds like a third off -> small print -> 20,20,20: 33% -> 30,20,10: the 10 is free -> 17%, 42 vs 50
// -> re-hook -> two at 20, third above 17 -> only wanted two: saves nothing, 30% saves 12 -> payoff -> CTA subscribe
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;

/** A shop price tag. `free` crosses the price out in coral and stamps FREE. */
const Tag: React.FC<{ price: number | string; w?: number; free?: boolean; color?: string; label?: string; dim?: boolean }> =
  ({ price, w = 230, free = false, color = C.ink, label, dim = false }) => (
    <div style={{ position: "relative", width: w, height: w * 1.15, opacity: dim ? 0.35 : 1 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: C.panel, border: `6px solid ${free ? C.amber : color}`,
        boxShadow: "0 16px 40px #0008", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: w * 0.14, height: w * 0.14, borderRadius: "50%", border: `5px solid ${C.muted}`, position: "absolute", top: w * 0.09 }} />
        <div style={{ fontFamily: F.bold, fontSize: typeof price === "number" ? w * 0.36 : w * 0.25, color: free ? C.muted : C.ink, marginTop: w * 0.18,
          textDecoration: free ? "line-through" : "none", textDecorationColor: C.coral, textDecorationThickness: 8, whiteSpace: "nowrap" }}>{typeof price === "number" ? `€${price}` : price}</div>
        {label && <div style={{ fontFamily: F.med, fontSize: Math.max(40, w * 0.15), color: C.muted }}>{label}</div>}
      </div>
      {free && (
        <div style={{ position: "absolute", left: "50%", bottom: -30, transform: "translateX(-50%) rotate(-8deg)", background: C.amber,
          color: C.bg, fontFamily: F.bold, fontSize: Math.max(40, w * 0.2), padding: "4px 22px", borderRadius: 14 }}>FREE</div>
      )}
    </div>
  );

const Row: React.FC<{ prices: (number | string)[]; y: number; w?: number; free?: number; gap?: number; showN?: number }> =
  ({ prices, y, w = 230, free = -1, gap = 60, showN = 99 }) => {
    const total = prices.length * w + (prices.length - 1) * gap;
    return (
      <>
        {prices.map((p, i) => (
          <At key={i} x={CX - total / 2 + w / 2 + i * (w + gap)} y={y}>
            <div style={{ opacity: i < showN ? 1 : 0 }}><Tag price={p} w={w} free={i === free} /></div>
          </At>
        ))}
      </>
    );
  };

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={270} size={110}>{"3 for 2 vs\n**30% off**"}</HookText>
      <Camera keys={[[0, { zoom: 1.0 }], [at.dur, { zoom: 1.07 }]]}>
        <At x={300} y={760}><Appear at={0} from="left"><Tag price="3 for 2" w={330} color={C.mint} /></Appear></At>
        <At x={780} y={760}><Appear at={0} from="right"><Tag price="-30%" w={330} color={C.coral} /></Appear></At>
        <At x={CX} y={760}><Text size={70} color={C.muted}>vs</Text></At>
      </Camera>
      <Sfx name="pack/cash-ting" at={0.2} volume={0.4} />
    </>
  );
};

// ---------------------------------------------------------------- rule out: sounds like a third off
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tThird = at.word("third", 1, 1.0), tNever = at.word("never", 1, 2.2);
  return (
    <>
      <Headline>Sounds like…</Headline>
      <At x={CX} y={620}><Appear at={tThird - 0.3} from="pop"><Text size={150} color={C.ink}>⅓ off</Text></Appear></At>
      <At x={CX} y={900}><Appear at={tNever - 0.2} from="slam"><Chip color={C.coral} size={66}>almost never</Chip></Appear></At>
      <Sfx name="pack/wrong" at={tNever} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- small print: cheapest is free
const ContextBody: React.FC = () => {
  const at = useAt();
  const tThree = at.word("three", 1, 1.4), tCheap = at.word("cheapest", 1, 2.4);
  return (
    <>
      <Headline>The small print</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tCheap, { zoom: 1 }], [tCheap + 0.6, { zoom: 1.25, x: CX, y: 760 }]]}>
        <At x={CX} y={680}>
          <div style={{ width: 860, padding: "40px 40px", borderRadius: 24, background: C.panel, border: `4px dashed ${C.muted}` }}>
            <div style={{ fontFamily: F.mono, fontSize: 48, color: C.muted, lineHeight: 1.4 }}>
              *Buy any 3:<br />
              <span style={{ color: C.amber }}>the cheapest item</span><br />
              will be free.
            </div>
          </div>
        </At>
      </Camera>
      <At x={CX} y={1050}><Appear at={tThree - 0.2} from="up"><Text size={56} color={C.ink}>3 items in your basket</Text></Appear></At>
      <Sfx name="pack/paper-slide" at={0.1} volume={0.35} />
      <Sfx name="pack/ding" at={tCheap} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- equal: 20,20,20 -> 33%
const EqualBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t40 = at.word("40", 1, 2.0), t33 = at.word("33%", 1, 3.8), tWins = at.word("wins", 1, 5.4);
  const shown = Math.floor(tween(t, 0, 1.0, 0, 3.99));
  return (
    <>
      <Headline>Three gifts at €20</Headline>
      <Row prices={[20, 20, 20]} y={560} free={t >= t40 - 0.3 ? 2 : -1} showN={shown} />
      {[0, 1, 2].map((i) => <Sfx key={i} name="pack/pop" at={(i + 1) / 3.99} volume={0.3} />)}
      <At x={CX} y={860}><Appear at={t40 - 0.3} from="up"><Text size={68} color={C.ink} font={F.mono}>pay €40, not €60</Text></Appear></At>
      <Punch at={t33}><At x={CX} y={1040}><Appear at={t33 - 0.3} from="slam"><Text size={130} color={C.mint} glow>33% off</Text></Appear></At></Punch>
      <At x={850} y={300}><Appear at={tWins - 0.3} from="pop"><Icon name="Check" size={100} color={C.mint} /></Appear></At>
      <Sfx name="pack/kaching" at={t40} volume={0.35} />
      <Sfx name="pack/correct" at={tWins} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- real basket: 30,20,10 -> the 10 is free
const RealBody: React.FC = () => {
  const at = useAt();
  const t30 = at.word("30", 1, 1.2), tGuess = at.word("Guess", 1, 3.0), t10 = at.word("10", 2, 4.4);
  return (
    <>
      <Headline>Your real basket</Headline>
      <Camera keys={[[0, { zoom: 1 }], [t10 - 0.2, { zoom: 1 }], [t10 + 0.4, { zoom: 1.35, x: 830, y: 660 }]]}>
        <Appear at={t30 - 0.3} from="up"><Row prices={[30, 20, 10]} y={640} free={-1} /></Appear>
        <At x={830} y={640}><Appear at={t10 - 0.2} from="slam">
          <div style={{ position: "relative", width: 230, height: 265 }}><Tag price={10} w={230} free /></div>
        </Appear></At>
      </Camera>
      <At x={CX} y={1050}><Appear at={tGuess - 0.2} out={t10 - 0.3} from="pop"><Text size={80} color={C.amber}>?</Text></Appear></At>
      <Sfx name="pack/wrong" at={t10} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- save 10 of 60 = 17%; 30% off: 42 vs 50
const SaveBody: React.FC = () => {
  const at = useAt();
  const t17 = at.word("17%", 1, 2.4), t42 = at.word("42", 1, 4.6), t50 = at.word("50", 1, 5.6);
  return (
    <>
      <Headline>What you save</Headline>
      <At x={CX} y={480}><Text size={72} color={C.ink} font={F.mono}>€10 of €60</Text></At>
      <At x={CX} y={640}><Appear at={t17 - 0.3} from="slam"><Text size={150} color={C.coral} glow>17%</Text></Appear></At>
      <At x={CX} y={900}><Appear at={t42 - 0.4} from="up">
        <div style={{ display: "flex", gap: 40, alignItems: "baseline", whiteSpace: "nowrap" }}>
          <Text size={60} color={C.muted}>30% off:</Text>
          <Text size={96} color={C.mint}>€42</Text>
        </div>
      </Appear></At>
      <At x={CX} y={1070}><Appear at={t50 - 0.3} from="up">
        <div style={{ display: "flex", gap: 40, alignItems: "baseline", whiteSpace: "nowrap" }}>
          <Text size={60} color={C.muted}>3 for 2:</Text>
          <Text size={96} color={C.coral}>€50</Text>
        </div>
      </Appear></At>
      <Sfx name="pack/cash-register" at={t42 - 0.2} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const rot = Math.sin(t * 6) * 6;
  return (
    <>
      <At x={CX} y={560} rotate={rot}><Tag price="3 for 2" w={360} color={C.mint} /></At>
      <At x={CX} y={1000}><Appear at={0.1} from="pop"><Text size={84} color={C.amber}>ever a win?</Text></Appear></At>
      <Sfx name="pack/whoosh-soft" at={0} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- close prices: two at 20, third above 17
const CloseBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tTwo = at.word("Two", 1, 3.0), t17 = at.word("17", 1, 5.6);
  const third = Math.round(tween(t, tTwo + 0.4, t17 + 0.2, 10, 18));
  const pct = third / (40 + third) * 100;
  return (
    <>
      <Headline>Nearly equal prices</Headline>
      <Appear at={tTwo - 0.3} from="up"><Row prices={[20, 20, third]} y={560} free={2} /></Appear>
      <At x={CX} y={900}><Appear at={tTwo} from="pop">
        <Text size={96} color={pct > 30 ? C.mint : C.coral} font={F.mono}>{pct.toFixed(0)}% off</Text>
      </Appear></At>
      <At x={CX} y={1080}><Appear at={t17 - 0.3} from="slam"><Chip color={C.amber} size={60}>third above €17</Chip></Appear></At>
      <Sfx name="pack/counting-digital" at={tTwo + 0.4} volume={0.16} dur={Math.max(0.5, t17 - tTwo - 0.2)} />
    </>
  );
};

// ---------------------------------------------------------------- only wanted two
const TwoBody: React.FC = () => {
  const at = useAt();
  const tNothing = at.word("nothing", 1, 2.6), t12 = at.word("12", 1, 4.6);
  return (
    <>
      <Headline>Only wanted two?</Headline>
      <At x={360} y={560}><Tag price={20} w={210} /></At>
      <At x={620} y={560}><Tag price={20} w={210} /></At>
      <At x={880} y={560}><Appear at={0.5} from="drop"><Tag price={20} w={210} free /></Appear></At>
      <At x={CX} y={880}><Appear at={tNothing - 0.3} from="pop"><Text size={64} color={C.coral}>3 for 2: you still pay €40</Text></Appear></At>
      <At x={CX} y={1060}><Appear at={t12 - 0.3} from="slam"><Text size={84} color={C.mint}>30% off: save €12</Text></Appear></At>
      <Sfx name="pack/kaching" at={t12} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tOther = at.word("Otherwise", 1, 2.8);
  return (
    <>
      <Row prices={[20, 19, 18]} y={520} free={2} w={210} />
      <At x={CX} y={830}><Appear at={0.2} from="up"><Text size={60} color={C.mint}>same price? 3 for 2</Text></Appear></At>
      <Punch at={tOther}><At x={CX} y={1020}><Appear at={tOther - 0.3} from="slam"><Text size={120} color={C.amber} glow>else: 30%</Text></Appear></At></Punch>
      <Sfx name="pack/correct" at={tOther} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tThird = at.word("third", 1, 1.6);
  return (
    <>
      <At x={300} y={640}><Tag price="3 for 2" w={300} color={C.mint} /></At>
      <At x={780} y={640}><Tag price="-30%" w={300} color={C.coral} /></At>
      <At x={CX} y={1040}><Appear at={tThird - 0.3} from="pop"><Text size={60} color={C.muted}>thought it was ⅓ off?</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="equal"><EqualBody /></Span>
    <Span from="real"><RealBody /></Span>
    <Span from="save"><SaveBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="close"><CloseBody /></Span>
    <Span from="two"><TwoBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
