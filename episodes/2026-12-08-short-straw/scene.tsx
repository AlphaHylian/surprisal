// "Drawing straws: is it safer to go first or last?"
// versus hook -> last feels safer, isn't -> 6 straws, 1 in 6 -> second: 5/6 x 1/5 -> cancels -> third cancels
// -> re-hook: last, 5 in 6 you never pull -> it reaches you 1 in 6, then it's short every time
// -> lay them in a row -> 1 in 6 either way -> subscribe (loops to the hook)
import React from "react";
import { Appear, At, C, Chip, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const SHORT = 3; // index of the short straw in the hand (hidden)

/** One straw: a tall rounded bar with stripes. */
const Straw: React.FC<{ h: number; color?: string; w?: number }> = ({ h, color = C.amber, w = 40 }) => (
  <div style={{ width: w, height: h, borderRadius: w / 2, background: `repeating-linear-gradient(180deg, ${color} 0 26px, ${color}aa 26px 40px)`,
    boxShadow: `0 0 18px ${color}55`, border: `3px solid ${C.bg}` }} />
);

/** A fist of straws: tops level, the bottoms hidden behind the hand. `lift[i]` raises straw i (pulled), `gone[i]` hides it,
 *  `reveal` drops the hand so the lengths show. */
const Hand: React.FC<{ n?: number; lift?: number[]; gone?: boolean[]; reveal?: number; shortAt?: number; wobble?: number }> =
  ({ n = 6, lift = [], gone = [], reveal = 0, shortAt = SHORT, wobble = 0 }) => {
    const t = useT();
    const gap = 70;
    const w0 = (n - 1) * gap;
    return (
      <div style={{ position: "relative", width: 560, height: 560 }}>
        {Array.from({ length: n }, (_, i) => {
          if (gone[i]) return null;
          const short = i === shortAt;
          const h = short ? 250 : 430;
          const up = lift[i] ?? 0;
          const wob = wobble ? Math.sin(t * 6 + i) * wobble : 0;
          return (
            <div key={i} style={{ position: "absolute", left: 280 - w0 / 2 + i * gap - 20, top: 40 - up + wob }}>
              <Straw h={h} color={short && reveal > 0.5 ? C.coral : C.amber} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 60, top: 230 + reveal * 400, width: 440, height: 250, borderRadius: 90,
          background: `linear-gradient(180deg, #E9B48A, #C98A60)`, border: `6px solid ${C.bg}`, opacity: 1 - reveal,
          boxShadow: "0 20px 40px #0009" }}>
          {[0, 1, 2, 3].map((k) => (
            <div key={k} style={{ position: "absolute", left: 40 + k * 95, top: 20, width: 80, height: 60, borderRadius: 30, background: "#00000014" }} />
          ))}
        </div>
      </div>
    );
  };

/** A fraction, optionally with numbers struck out. */
const Frac: React.FC<{ n: string; d: string; color?: string; size?: number; strikeN?: number; strikeD?: number }> =
  ({ n, d, color = C.ink, size = 96, strikeN = 0, strikeD = 0 }) => {
    const strike = (s: number) => (s > 0 ? { textDecoration: "line-through", textDecorationColor: C.coral, textDecorationThickness: 8, opacity: 1 - 0.55 * s } : {});
    return (
      <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", fontFamily: F.bold, fontSize: size, color, lineHeight: 1 }}>
        <span style={strike(strikeN) as React.CSSProperties}>{n}</span>
        <div style={{ width: size * 0.9, height: 8, borderRadius: 4, background: color, margin: "10px 0" }} />
        <span style={strike(strikeD) as React.CSSProperties}>{d}</span>
      </div>
    );
  };
const Op: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 80 }) => (
  <span style={{ fontFamily: F.bold, fontSize: size, color: C.muted, margin: "0 18px" }}>{children}</span>
);

/** Six people in a line (you are the last, amber). */
const Line: React.FC<{ hi?: number; labels?: string[]; labelColor?: string }> = ({ hi = 5, labels, labelColor = C.amber }) => (
  <div style={{ display: "flex", gap: 22 }}>
    {Array.from({ length: 6 }, (_, i) => (
      <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <Icon name="User" size={120} color={i === hi ? C.amber : C.ink} glow={i === hi} />
        <Text size={42} color={i === hi ? C.amber : C.muted}>{i === hi ? "you" : `${i + 1}`}</Text>
        {labels && <Text size={44} color={labelColor}>{labels[i]}</Text>}
      </div>
    ))}
  </div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tLast = at.word("last", 1, 2.2);
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={260} size={100}>{"Pull **first**\nvs pull **last**"}</HookText>
      <At x={CX} y={760}><Appear at={0} from="up"><Hand wobble={4} lift={[tween(t, 0.4, 0.9, 0, 40), 0, 0, 0, 0, tween(t, tLast - 0.3, tLast, 0, 40)]} /></Appear></At>
      <At x={250} y={500}><Appear at={0} from="pop"><Chip color={C.mint} size={48}>1st?</Chip></Appear></At>
      <At x={830} y={500}><Appear at={tLast - 0.4} from="pop"><Chip color={C.amber} size={48}>last?</Chip></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- last feels safer
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tSafer = at.word("safer", 1, 1.0), tOther = at.word("Someone", 1, 1.8), tIsnt = at.word("isn't", 1, 3.6), tRisk = at.word("riskier", 1, 4.6);
  return (
    <>
      <Headline>Last feels safer</Headline>
      <At x={CX} y={560}><Appear at={0.05} from="up"><Line /></Appear></At>
      <At x={CX} y={800}><Appear at={tOther - 0.2} from="pop"><Text size={54} color={C.muted}>someone else might pull it</Text></Appear></At>
      <At x={CX} y={960}><Appear at={tIsnt - 0.2} from="slam"><Chip color={C.coral} size={56}>not safer</Chip></Appear></At>
      <At x={CX} y={1080}><Appear at={tRisk - 0.4} from="slam"><Chip color={C.coral} size={56}>not riskier</Chip></Appear></At>
      <Sfx name="pack/hmm" at={tSafer} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 6 straws, 1 short, 1 in 6
const ContextBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tShort = at.word("short", 1, 1.0), t16 = at.word("chance", 1, 2.6);
  return (
    <>
      <Headline>6 straws, 1 short</Headline>
      <At x={CX} y={660}><Appear at={0.05} from="fade"><Hand reveal={tween(t, tShort - 0.3, tShort + 0.3, 0, 1)} /></Appear></At>
      <Punch at={t16}><At x={CX} y={1060}><Appear at={t16 - 0.2} from="pop"><Text size={110} color={C.amber} glow>1 in 6</Text></Appear></At></Punch>
      <Sfx name="pack/paper-slide" at={tShort - 0.3} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- second
const SecondBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tMissed = at.word("missed", 1, 2.2), t56 = at.word("6", 1, 3.2), tAmong = at.word("among", 1, 4.4);
  return (
    <>
      <Headline>Go second</Headline>
      <At x={CX} y={560}><Appear at={0.05} from="fade"><Hand lift={[tween(t, 0.3, 0.8, 0, 160)]} gone={[tAmong > 0 && t > tAmong - 0.2]} /></Appear></At>
      <At x={260} y={1000}><Appear at={tMissed - 0.2} from="pop"><div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Frac n="5" d="6" color={C.mint} size={90} /><Text size={40} color={C.muted}>1st misses</Text></div></Appear></At>
      <At x={820} y={1000}><Appear at={tAmong - 0.2} from="pop"><div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Frac n="1" d="5" color={C.amber} size={90} /><Text size={40} color={C.muted}>short of 5</Text></div></Appear></At>
      <Sfx name="pack/paper-slide" at={0.35} volume={0.3} />
      <Sfx name="pack/click" at={t56} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- 5/6 x 1/5 = 1/6
const CancelBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tTimes = at.word("times", 1, 1.0), tAgain = at.word("again", 1, 2.6);
  const s = tween(t, tTimes + 0.2, tTimes + 0.7, 0, 1);
  return (
    <>
      <Headline>Second: same chance</Headline>
      <At x={CX} y={640}><Appear at={0.05} from="pop"><div style={{ display: "flex", alignItems: "center" }}>
        <Frac n="5" d="6" strikeN={s} /><Op>×</Op><Frac n="1" d="5" strikeD={s} />
        <Appear at={tAgain - 0.6} from="left"><div style={{ display: "flex", alignItems: "center" }}><Op>=</Op><Frac n="1" d="6" color={C.amber} size={120} /></div></Appear>
      </div></Appear></At>
      <Punch at={tAgain}><At x={CX} y={1000}><Appear at={tAgain - 0.1} from="slam"><Chip color={C.amber} size={60}>1 in 6 again</Chip></Appear></At></Punch>
      <Sfx name="pack/pencil" at={tTimes + 0.2} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- third
const ThirdBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t45 = at.word("4", 1, 1.6), t14 = at.word("one", 1, 2.4), tCancels = at.word("cancels", 1, 3.4), tBack = at.word("back", 1, 4.6);
  const s = tween(t, tCancels - 0.2, tCancels + 0.4, 0, 1);
  return (
    <>
      <Headline>Third?</Headline>
      <At x={CX} y={640}><div style={{ display: "flex", alignItems: "center" }}>
        <Appear at={0.05} from="pop"><Frac n="5" d="6" size={88} strikeN={s} /></Appear>
        <Appear at={t45 - 0.3} from="pop"><div style={{ display: "flex", alignItems: "center" }}><Op size={70}>×</Op><Frac n="4" d="5" size={88} strikeN={s} strikeD={s} /></div></Appear>
        <Appear at={t14 - 0.3} from="pop"><div style={{ display: "flex", alignItems: "center" }}><Op size={70}>×</Op><Frac n="1" d="4" size={88} strikeD={s} /></div></Appear>
      </div></At>
      <Punch at={tBack}><At x={CX} y={980}><Appear at={tBack - 0.2} from="slam"><Frac n="1" d="6" color={C.amber} size={130} /></Appear></At></Punch>
      <Sfx name="pack/pencil" at={tCancels - 0.2} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tNever = at.word("never", 1, 2.0), tHelp = at.word("help", 1, 3.4);
  return (
    <>
      <Headline>Go last?</Headline>
      <At x={CX} y={560}><Appear at={0.05} from="up"><Line /></Appear></At>
      <At x={CX} y={850}><Appear at={tNever - 0.3} from="pop"><Text size={64} color={C.mint}>5 in 6: you never pull</Text></Appear></At>
      <At x={CX} y={1030}><Appear at={tHelp - 0.3} from="pop"><Text size={110} color={C.amber}>?</Text></Appear></At>
      <Sfx name="pack/hmm" at={tHelp - 0.2} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- it reaches you 1 in 6, then always short
const LastBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tReach = at.word("reaches", 1, 0.6), tLeft = at.word("left", 1, 2.8), tEvery = at.word("every", 1, 4.0);
  const goneN = Math.floor(tween(t, 0.1, tReach + 0.6, 0, 5.01, (x) => x));
  const gone = [0, 1, 2, 4, 5].map((_, k) => k < goneN);
  const gArr = [gone[0], gone[1], gone[2], false, gone[3], gone[4]];
  return (
    <>
      <Headline>When it reaches you</Headline>
      <At x={CX} y={620}><Hand gone={gArr} reveal={tween(t, tLeft, tLeft + 0.5, 0, 1)} /></At>
      <At x={CX} y={980}><Appear at={tReach + 0.3} out={tEvery - 0.5} from="pop"><Chip color={C.mint} size={56}>reaches you: 1 in 6</Chip></Appear></At>
      <Shake at={tEvery}><At x={CX} y={980}><Appear at={tEvery - 0.2} from="slam"><Chip color={C.coral} size={60}>then short: every time</Chip></Appear></At></Shake>
      <Sfx name="pack/paper-slide" at={0.3} volume={0.25} />
      <Sfx name="pack/wrong" at={tEvery} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- lay them in a row
const RowBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tRow = at.word("row", 1, 2.0), tReading = at.word("reading", 1, 4.4), tEqual = at.word("equally", 1, 6.2);
  // the short straw hops between spots while the voice says "equally likely in every spot"
  const spot = t < tEqual - 0.3 ? 3 : Math.floor((t - tEqual + 0.3) * 5) % 6;
  const read = Math.floor(tween(t, tReading - 0.2, tReading + 1.0, 0, 6.01, (x) => x));
  return (
    <>
      <Headline>Lay them in a row first</Headline>
      <At x={CX} y={640}><Appear at={tRow - 0.4} from="up">
        <div style={{ display: "flex", gap: 34, alignItems: "flex-start" }}>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: 110 }}>
              <Text size={46} color={i < read ? C.amber : C.muted}>{i + 1}</Text>
              <div style={{ height: 380, display: "flex", alignItems: "flex-start" }}>
                <Straw h={i === spot ? 200 : 380} color={i === spot ? C.coral : C.amber} />
              </div>
            </div>
          ))}
        </div>
      </Appear></At>
      <At x={CX} y={1060}><Appear at={tEqual - 0.2} from="pop"><Text size={60} color={C.amber}>each spot: 1 in 6</Text></Appear></At>
      <Sfx name="pack/paper-flip" at={tRow - 0.3} volume={0.3} />
      <Sfx name="pack/click-soft" at={tReading} volume={0.25} />
      <Sfx name="pack/wheel-spin" at={tEqual - 0.3} volume={0.25} dur={1.6} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tEither = at.word("either", 1, 2.2), tFind = at.word("find", 1, 4.0);
  return (
    <>
      <Headline>First or last</Headline>
      <At x={CX} y={600}><Appear at={0.05} from="up"><Line hi={-1} labels={["1/6", "1/6", "1/6", "1/6", "1/6", "1/6"]} /></Appear></At>
      <Punch at={tEither}><At x={CX} y={890}><Appear at={tEither - 0.3} from="slam"><Text size={100} color={C.amber} glow>1 in 6 either way</Text></Appear></At></Punch>
      <At x={CX} y={1070}><Appear at={tFind - 0.4} from="pop"><Text size={52} color={C.mint} width={860}>the order only changes when you find out</Text></Appear></At>
      <Sfx name="pack/correct" at={tEither} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const t = useT();
  return (
    <>
      <At x={CX} y={650}><Appear at={0.05} from="fade"><Hand wobble={4} lift={[0, 0, 0, 0, 0, tween(t, 0.3, 0.8, 0, 40)]} /></Appear></At>
      <At x={CX} y={1080}><Appear at={0.2} from="pop"><Text size={48} color={C.muted}>waited till last?</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="second"><SecondBody /></Span>
    <Span from="cancel"><CancelBody /></Span>
    <Span from="third"><ThirdBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="last"><LastBody /></Span>
    <Span from="row"><RowBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
