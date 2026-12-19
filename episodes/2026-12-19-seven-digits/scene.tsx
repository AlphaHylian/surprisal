// "Why dividing by 7 always shows the same 6 digits"
// claim hook (ring 142857 + 100/7) -> rule out: no glitch, 100 -> 14.285714, 50 -> 7.142857 -> long division
// -> 10/7 = 1 r 3, 30/7 = 4 r 2 -> only remainders 1..6 -> loop 142857 -> re-hook: why the same for every bill?
// -> the loop visits all six remainders -> 2/7 joins at remainder 2: 285714 -> payoff: one loop -> CTA: 13?
import React from "react";
import { Appear, At, C, Camera, Chip, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const DIG = "142857";
const REM = [1, 3, 2, 6, 4, 5]; // remainder before each digit of 1/7

/** The six digits of 1/7 on a ring. lit[i] = 0..1 how lit digit i is; rem shows remainders inside;
 *  start marks where reading begins; spin draws the travelling dot (0..6 = position in digits). */
const Ring: React.FC<{ lit?: number[]; rem?: number[]; start?: number; dot?: number; r?: number; size?: number; color?: string }> =
  ({ lit = [1, 1, 1, 1, 1, 1], rem, start, dot, r = 250, size = 120, color = C.amber }) => {
    const pos = (i: number, rad = r) => {
      const a = (-90 + i * 60) * Math.PI / 180;
      return [rad * Math.cos(a), rad * Math.sin(a)];
    };
    const W = 2 * r + size * 1.6;
    return (
      <div style={{ position: "relative", width: W, height: W }}>
        <svg width={W} height={W} style={{ position: "absolute", left: 0, top: 0 }}>
          <circle cx={W / 2} cy={W / 2} r={r} fill="none" stroke={C.dim} strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" />
          {dot !== undefined && (() => {
            const [x, y] = pos(dot % 6);
            return <circle cx={W / 2 + x} cy={W / 2 + y} r={size * 0.62} fill="none" stroke={C.mint} strokeWidth={8} />;
          })()}
        </svg>
        {DIG.split("").map((d, i) => {
          const [x, y] = pos(i);
          const l = lit[i] ?? 0;
          const isStart = start === i;
          return (
            <div key={i} style={{ position: "absolute", left: W / 2 + x, top: W / 2 + y, transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * l})`,
              fontFamily: F.mono, fontSize: size, color: isStart ? C.mint : l > 0.5 ? color : C.muted, opacity: 0.25 + 0.75 * l,
              textShadow: l > 0.5 ? `0 0 26px ${isStart ? C.mint : color}99` : "none" }}>{d}</div>
          );
        })}
        {rem && REM.map((q, i) => {
          const [x, y] = pos(i, r * 0.55);
          const l = rem[i] ?? 0;
          return (
            <div key={`r${i}`} style={{ position: "absolute", left: W / 2 + x, top: W / 2 + y, transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * l})`,
              width: 84, height: 84, borderRadius: 42, display: "flex", alignItems: "center", justifyContent: "center",
              background: l > 0.5 ? `${C.mint}33` : C.panel, border: `4px solid ${l > 0.5 ? C.mint : C.dim}`, opacity: 0.2 + 0.8 * l,
              fontFamily: F.bold, fontSize: 50, color: l > 0.5 ? C.mint : C.muted }}>{q}</div>
          );
        })}
      </div>
    );
  };

/** "100 ÷ 7 = 14.285714…" with the repeating digits in amber. */
const Division: React.FC<{ a: string; whole: string; dec: string; size?: number }> = ({ a, whole, dec, size = 72 }) => (
  <div style={{ fontFamily: F.mono, fontSize: size, color: C.ink, whiteSpace: "nowrap", textShadow: "0 4px 18px #0008" }}>
    {a} ÷ 7 = {whole}.<span style={{ color: C.amber }}>{dec}</span><span style={{ color: C.muted }}>…</span>
  </div>
);

const lit = (t: number, times: number[]) => times.map((tt) => tween(t, tt - 0.1, tt + 0.15, 0, 1));

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tSix = at.word("6", 1, 2.0);
  return (
    <>
      <Riser to={tSix} volume={0.45} />
      <HookText y={250} size={104}>{"÷ 7 = always\n**142857**"}</HookText>
      <Camera keys={[[0, { zoom: 1 }], [at.dur, { zoom: 1.06, x: 540, y: 720 }]]}>
        <At x={CX} y={720}><Ring r={200} size={100} dot={Math.floor(t * 3)} /></At>
      </Camera>
      <At x={CX} y={1070}><Division a="100" whole="14" dec="285714" size={64} /></At>
      <Punch at={tSix}><At x={CX} y={720}><Appear at={tSix - 0.1} from="slam"><Text size={70} color={C.ink}>same 6</Text></Appear></At></Punch>
      <Sfx name="pack/click-soft" at={0} volume={0.2} />
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tGlitch = at.word("glitch", 1, 0.6), tLuck = at.word("luck", 1, 1.6);
  const t100 = at.word("100", 1, 2.4), t50 = at.word("50", 1, 5.0);
  return (
    <>
      <Headline>Not a glitch</Headline>
      <At x={CX} y={450}><Appear at={tGlitch - 0.2} from="left">
        <div style={{ display: "flex", gap: 40 }}>
          <Text size={56} color={C.coral} style={{ textDecoration: "line-through" }}>glitch</Text>
          <Appear at={tLuck - 0.3} from="left"><Text size={56} color={C.coral} style={{ textDecoration: "line-through" }}>luck</Text></Appear>
        </div>
      </Appear></At>
      <At x={CX} y={680}><Appear at={t100 - 0.2} from="up"><Division a="100" whole="14" dec="285714" /></Appear></At>
      <At x={CX} y={880}><Appear at={t50 - 0.2} from="up"><Division a="50" whole="7" dec="142857" /></Appear></At>
      <At x={CX} y={1060}><Appear at={t50 + 1.0} from="fade"><Text size={48} color={C.muted}>same digits, new start</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- context
const ContextBody: React.FC = () => {
  const at = useAt();
  const tSchool = at.word("school", 1, 2.6);
  return (
    <>
      <Headline>It's long division</Headline>
      <At x={CX} y={620}><Appear at={0.05} from="pop"><Icon name="Calculator" size={300} color={C.ink} /></Appear></At>
      <At x={CX} y={960}><Appear at={tSchool - 0.4} from="up">
        <div style={{ fontFamily: F.mono, fontSize: 86, color: C.mint }}>7 ) 1.000000</div>
      </Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- first steps
const FirstBody: React.FC = () => {
  const at = useAt();
  const t10 = at.word("10", 1, 1.4), tR3 = at.word("3", 1, 3.2), t30 = at.word("30", 1, 3.8), tR2 = at.word("2", 1, 5.6);
  const Row: React.FC<{ a: string; q: string; r: string; tq: number }> = ({ a, q, r, tq }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 30, fontFamily: F.mono, fontSize: 80, whiteSpace: "nowrap" }}>
      <span style={{ color: C.ink }}>{a} ÷ 7 = <span style={{ color: C.amber }}>{q}</span></span>
      <Appear at={tq} from="pop"><span style={{ color: C.mint, fontSize: 64 }}>r {r}</span></Appear>
    </div>
  );
  const t = useT();
  return (
    <>
      <Headline>1 ÷ 7</Headline>
      <At x={CX} y={450}><Text size={110} font={F.mono} color={C.ink}>0.<span style={{ color: C.amber }}>{t > t30 + 0.5 ? "14" : t > t10 + 0.5 ? "1" : ""}</span></Text></At>
      <At x={CX} y={680}><Appear at={t10 - 0.2} from="up"><Row a="10" q="1" r="3" tq={tR3 - 0.1} /></Appear></At>
      <At x={CX} y={880}><Appear at={t30 - 0.2} from="up"><Row a="30" q="4" r="2" tq={tR2 - 0.1} /></Appear></At>
      <Sfx name="pack/ding-short" at={tR3} volume={0.25} />
      <Sfx name="pack/ding-short" at={tR2} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- only 6 remainders
const OnlyBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tRem = at.word("remainder", 1, 1.4), tDivide = at.word("divide", 1, 3.0), tOnly = at.word("only", 2, 4.6), tSix = at.word("6", 1, 5.6);
  return (
    <>
      <Headline>{t < tDivide ? "Digit comes from remainder" : "Only 6 remainders"}</Headline>
      <At x={CX} y={500}><Appear at={Math.min(0.3, tRem - 0.3)} from="pop">
        <div style={{ display: "flex", alignItems: "center", gap: 30, fontFamily: F.mono, fontSize: 76, whiteSpace: "nowrap" }}>
          <span style={{ color: C.mint }}>r 2</span><span style={{ color: C.muted }}>→</span><span style={{ color: C.ink }}>20 ÷ 7</span><span style={{ color: C.muted }}>→</span><span style={{ color: C.amber }}>2</span>
        </div>
      </Appear></At>
      <At x={CX} y={800}><Appear at={tOnly - 0.3} from="up">
        <div style={{ display: "flex", gap: 18 }}>
          {[1, 2, 3, 4, 5, 6].map((n, i) => (
            <div key={n} style={{ width: 120, height: 130, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center",
              background: `${C.mint}22`, border: `5px solid ${C.mint}`, fontFamily: F.bold, fontSize: 76, color: C.mint,
              opacity: tween(t, tOnly - 0.3 + i * 0.12, tOnly + i * 0.12, 0, 1) }}>{n}</div>
          ))}
        </div>
      </Appear></At>
      <At x={CX} y={1010}><Appear at={tSix} from="fade"><Text size={46} color={C.muted}>(0 means it split evenly)</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- loop
const LoopBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tBack = at.word("back", 1, 2.0), tLoop = at.word("loop", 1, 3.0);
  const tD = [at.word("1", 1, 4.4), at.word("4", 1, 4.9), at.word("2", 1, 5.4), at.word("8", 1, 5.9), at.word("5", 1, 6.4), at.word("7", 1, 6.9)];
  return (
    <>
      <Headline>{t < tBack ? "Within 6 steps…" : "…it loops forever"}</Headline>
      <At x={CX} y={700}><Ring lit={lit(t, tD)} dot={t > tD[5] + 0.3 ? Math.floor((t - tD[5]) * 4) : undefined} /></At>
      <At x={CX} y={700}><Appear at={tLoop - 0.2} from="pop"><Icon name="RefreshCw" size={140} color={C.mint} /></Appear></At>
      {tD.map((tt, i) => <Sfx key={i} name="pack/click-soft" at={tt} volume={0.3} />)}
      <Sfx name="pack/ding" at={tLoop} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tEvery = at.word("every", 1, 1.6), tNew = at.word("new", 1, 2.8);
  return (
    <>
      <Headline>Why the same 6 for every bill?</Headline>
      <Camera keys={[[0, { zoom: 1 }], [at.dur, { zoom: 1.12, x: 540, y: 700 }]]}>
        <At x={CX} y={560}><Appear at={0.1} from="left"><Division a="100" whole="14" dec="285714" size={64} /></Appear></At>
        <At x={CX} y={700}><Appear at={tEvery - 0.1} from="left"><Division a="50" whole="7" dec="142857" size={64} /></Appear></At>
        <At x={CX} y={840}><Appear at={tEvery + 0.1} from="left"><Division a="30" whole="4" dec="285714" size={64} /></Appear></At>
      </Camera>
      <Shake at={tNew}><At x={CX} y={1030}><Appear at={tNew - 0.2} from="slam"><Text size={120} color={C.amber} glow>?</Text></Appear></At></Shake>
      <Sfx name="pack/hmm" at={tNew} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- visits every remainder
const VisitsBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const first = at.word("1", 1, 2.6);
  const tR = [first, at.word("3", 1, first + 0.4), at.word("2", 1, first + 0.8), at.word("6", 1, first + 1.2), at.word("4", 1, first + 1.6), at.word("5", 1, first + 2.0)];
  const tAll = at.word("All", 1, first + 2.6);
  return (
    <>
      <Headline>One loop, every remainder</Headline>
      <At x={CX} y={680}><Ring rem={lit(t, tR)} lit={lit(t, tR)} /></At>
      <Punch at={tAll}><At x={CX} y={1080}><Appear at={tAll - 0.15} from="slam"><Chip color={C.mint} size={64}>all six: 1 2 3 4 5 6</Chip></Appear></At></Punch>
      {tR.map((tt, i) => <Sfx key={i} name="pack/click-soft" at={tt} volume={0.3} />)}
    </>
  );
};

// ---------------------------------------------------------------- other amounts join the loop
const EnterBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tTwo = at.word("sevenths", 1, 2.6), tStarts = at.word("starts", 1, 3.4), tNum = at.word("8", 1, 4.4) - 0.5, tRing = at.word("ring", 1, 6.4);
  const tDig = [at.word("2", 3, tNum), at.word("8", 1, tNum + 0.4), at.word("5", 1, tNum + 0.8), at.word("7", 1, tNum + 1.2), at.word("1", 1, tNum + 1.6), at.word("4", 1, tNum + 2.0)];
  const readN = tDig.filter((x) => t >= x - 0.1).length;
  const litArr = [0, 1, 2, 3, 4, 5].map((i) => (((i - 2 + 6) % 6) < readN ? 1 : 0.15));
  return (
    <>
      <Headline>Join the loop anywhere</Headline>
      <At x={CX} y={660}><Ring rem={[0.2, 0.2, t > tStarts ? 1 : 0.2, 0.2, 0.2, 0.2]} lit={t > tNum ? litArr : [1, 1, 1, 1, 1, 1].map(() => 0.35)} start={t > tStarts ? 2 : undefined} /></At>
      <At x={CX} y={1070}><Appear at={tTwo - 0.2} from="up"><Division a="2" whole="0" dec={"285714".slice(0, t > tNum ? readN : 0)} size={70} /></Appear></At>
      <Sfx name="pack/notify-idea" at={tRing} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tOne = at.word("one", 1, 3.0), tLands = at.word("lands", 1, 4.4);
  return (
    <>
      <Headline color={C.amber}>Longest loop possible</Headline>
      <At x={CX} y={680}><Ring r={220} size={104} dot={Math.floor(t * 3)} /></At>
      <At x={CX} y={680}><Appear at={tOne - 0.2} from="pop"><Text size={80} color={C.ink}>1 loop</Text></Appear></At>
      <At x={CX} y={1080}><Appear at={tLands - 0.3} from="up"><Text size={60} color={C.ink}>every bill lands on it</Text></Appear></At>
      <Sfx name="pack/ding" at={tLands} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const t13 = at.word("13", 1, 1.0), tHow = at.word("How", 1, 1.6);
  return (
    <>
      <At x={CX} y={520}><Appear at={0.05} from="pop"><Text size={180} font={F.mono} color={C.ink}>1 ÷ 13</Text></Appear></At>
      <Shake at={tHow + 0.5}><At x={CX} y={820}><Appear at={tHow} from="slam"><Text size={130} color={C.amber} glow>? digits</Text></Appear></At></Shake>
      <Sfx name="pack/hmm" at={tHow + 0.4} volume={0.3} />
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="first"><FirstBody /></Span>
    <Span from="only"><OnlyBody /></Span>
    <Span from="loop"><LoopBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="visits"><VisitsBody /></Span>
    <Span from="enter"><EnterBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
