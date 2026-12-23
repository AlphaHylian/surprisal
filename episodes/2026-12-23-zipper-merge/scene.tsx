// "Merge early or zip in late? Here's the math"
// versus hook (single long queue vs short double queue) -> rule out: early feels polite, makes the jam long
// -> 200 cars, 7.5 m each -> early: 1.5 km next to an empty lane -> zip: 2 x 100, 750 m -> re-hook: home sooner?
// -> no: 30 a minute either way, <7 min -> the win is length: spills past the exit -> MnDOT up to 40%
// -> the cheat disappears -> payoff -> CTA subscribe
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const ROAD = "#1f242d", LINE = "#d9dde5";

/** Top-down road, traffic moving up. Left lane continues; right lane closes at `top` (taper).
 *  nL / nR cars queue down from the merge point. `cutter`: y of a car driving up the empty right lane. */
const Road: React.FC<{ cx?: number; top?: number; bottom?: number; laneW?: number; nL: number; nR: number; gap?: number; carColor?: string;
  cutter?: number; exitY?: number; bracket?: string; bracketColor?: string; showN?: number; shift?: number }> =
  ({ cx = CX, top = 330, bottom = 1170, laneW = 130, nL, nR, gap = 52, carColor = C.ink, cutter, exitY, bracket, bracketColor = C.amber, showN = 999, shift = 0 }) => {
    const xL = cx - laneW / 2, xR = cx + laneW / 2;
    const cw = laneW * 0.56, ch = gap * 0.72;
    const car = (x: number, y: number, c: string, k: string) => (
      <rect key={k} x={x - cw / 2} y={y - ch / 2} width={cw} height={ch} rx={10} fill={c} />
    );
    const cars: React.ReactNode[] = [];
    for (let i = 0; i < Math.min(nL, showN); i++) cars.push(car(xL, top + 30 + i * gap + shift, carColor, `l${i}`));
    for (let i = 0; i < Math.min(nR, showN); i++) cars.push(car(xR, top + 30 + i * gap + 70 + shift, carColor, `r${i}`));
    const qEnd = top + 30 + Math.max(nL, nR > 0 ? nR + 70 / gap : 0) * gap;
    return (
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {/* asphalt */}
        <rect x={xL - laneW / 2} y={top - 20} width={laneW} height={bottom - top + 20} fill={ROAD} />
        <polygon points={`${xR - laneW / 2},${top + 70} ${xR + laneW / 2},${top + 150} ${xR + laneW / 2},${bottom} ${xR - laneW / 2},${bottom}`} fill={ROAD} />
        {/* lane line */}
        <line x1={cx} y1={top + 80} x2={cx} y2={bottom} stroke={LINE} strokeWidth={5} strokeDasharray="26 22" />
        {/* closure cones */}
        {[0, 1, 2].map((i) => <polygon key={i} points={`${xR - 30 + i * 30},${top + 92 + i * 22} ${xR - 18 + i * 30},${top + 62 + i * 22} ${xR - 6 + i * 30},${top + 92 + i * 22}`} fill={C.coral} />)}
        {exitY !== undefined && (<g>
          <polygon points={`${xL - laneW / 2},${exitY} ${xL - laneW / 2 - 150},${exitY + 110} ${xL - laneW / 2 - 150},${exitY + 190} ${xL - laneW / 2},${exitY + 80}`} fill={ROAD} />
          <text x={xL - laneW / 2 - 90} y={exitY + 250} fill={C.mint} fontFamily={F.bold} fontSize={42} textAnchor="middle">exit</text>
        </g>)}
        {cars}
        {cutter !== undefined && car(xR, cutter, C.coral, "cut")}
        {bracket && (<g>
          <line x1={xR + laneW / 2 + 30} y1={top + 10} x2={xR + laneW / 2 + 30} y2={Math.min(qEnd, bottom)} stroke={bracketColor} strokeWidth={6} />
          <line x1={xR + laneW / 2 + 16} y1={top + 10} x2={xR + laneW / 2 + 44} y2={top + 10} stroke={bracketColor} strokeWidth={6} />
          <line x1={xR + laneW / 2 + 16} y1={Math.min(qEnd, bottom)} x2={xR + laneW / 2 + 44} y2={Math.min(qEnd, bottom)} stroke={bracketColor} strokeWidth={6} />
          <text x={xR + laneW / 2 + 60} y={(top + Math.min(qEnd, bottom)) / 2 + 16} fill={bracketColor} fontFamily={F.bold} fontSize={50}>{bracket}</text>
        </g>)}
      </svg>
    );
  };

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tWins = at.word("wins", 1, 2.4);
  return (
    <>
      <Riser to={tWins} volume={0.45} />
      <HookText y={230} size={96}>{"Merge early vs\n**zip late**"}</HookText>
      <Road cx={290} top={460} laneW={100} gap={38} nL={16} nR={0} carColor={C.coral} bottom={1095} />
      <Road cx={790} top={460} laneW={100} gap={38} nL={8} nR={8} carColor={C.mint} bottom={1095} />
      <At x={290} y={1135}><Text size={44} color={C.coral}>early</Text></At>
      <At x={790} y={1135}><Text size={44} color={C.mint}>zip</Text></At>
      <Punch at={tWins}><At x={540} y={800}><Appear at={tWins - 0.2} from="pop"><Chip size={46}>½ the queue</Chip></Appear></At></Punch>
      <Sfx name="pack/ding" at={tWins} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tPolite = at.word("polite", 1, 1.0), tLong = at.word("long", 1, 3.0);
  return (
    <>
      <Headline>"Polite" merging</Headline>
      <Road nL={14} nR={0} carColor={C.ink} top={380} />
      <At x={240} y={520}><Appear at={tPolite - 0.3} from="pop"><Icon name="ThumbsUp" size={100} color={C.mint} /></Appear></At>
      <Shake at={tLong}><At x={230} y={900}><Appear at={tLong - 0.3} from="slam"><Text size={60} color={C.coral}>the long jam</Text></Appear></At></Shake>
    </>
  );
};

// ---------------------------------------------------------------- context: 200 cars, 7.5 m
const ContextBody: React.FC = () => {
  const at = useAt();
  const tCloses = at.word("closes", 1, 1.2), t200 = at.word("200", 1, 2.4), t75 = at.word("7.5", 1, 4.6);
  return (
    <>
      <Headline>One lane closes</Headline>
      <Road nL={0} nR={0} top={380} />
      <At x={720} y={420}><Appear at={tCloses - 0.3} from="pop"><Icon name="Construction" size={90} color={C.coral} /></Appear></At>
      <At x={250} y={700}><Appear at={t200 - 0.3} from="left"><Text size={90} color={C.amber}>200</Text></Appear></At>
      <At x={250} y={790}><Appear at={t200 - 0.1} from="fade"><Text size={46} color={C.muted}>cars</Text></Appear></At>
      <At x={250} y={960}><Appear at={t75 - 0.3} from="pop"><Text size={56} color={C.ink}>7.5 m each</Text></Appear></At>
      <Sfx name="pack/pop" at={t75} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- early: one lane, 1.5 km
const EarlyBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tOne = at.word("one", 1, 1.4), tKm = at.word("kilometer", 1, 4.0), tEmpty = at.word("empty", 1, 6.0);
  const n = Math.round(tween(t, tOne - 0.4, tKm, 0, 15));
  return (
    <>
      <Headline>Merge early: one lane</Headline>
      <Road nL={n} nR={0} carColor={C.coral} top={330} gap={52} bracket={t > tKm - 0.3 ? "1.5 km" : undefined} bracketColor={C.coral} />
      <At x={190} y={1040}><Appear at={tEmpty - 0.3} from="left"><Text size={46} color={C.muted} style={{ textAlign: "center", whiteSpace: "pre-line" }}>{"right lane:\nempty"}</Text></Appear></At>
      <Sfx name="pack/whoosh-short" at={tOne} volume={0.25} />
      <Sfx name="pack/ding-short" at={tKm} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- zip: two lanes, 750 m
const ZipBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tBoth = at.word("both", 1, 0.8), t100 = at.word("100", 1, 3.0), t750 = at.word("750", 1, 4.2), tHalf = at.word("Half", 1, 5.4);
  const k = tween(t, tBoth - 0.2, t100, 0, 1);
  const nL = Math.round(15 - 7 * k), nR = Math.round(8 * k);
  return (
    <>
      <Headline>Zip: both lanes to the end</Headline>
      <Road nL={nL} nR={nR} carColor={C.mint} top={330} gap={52} bracket={t > t750 - 0.3 ? "750 m" : undefined} bracketColor={C.mint} />
      <Punch at={tHalf}><At x={210} y={1040}><Appear at={tHalf - 0.3} from="slam"><Chip size={56}>half</Chip></Appear></At></Punch>
      <Sfx name="pack/swoosh" at={tBoth} volume={0.3} />
      <Sfx name="pack/correct" at={tHalf} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tSooner = at.word("sooner", 1, 1.4);
  return (
    <>
      <Headline>Home sooner?</Headline>
      <At x={CX} y={620}><Appear at={0.05} from="pop"><Icon name="House" size={220} color={C.ink} /></Appear></At>
      <At x={CX} y={940}><Appear at={tSooner - 0.3} from="slam"><Text size={160} color={C.amber} glow>?</Text></Appear></At>
      <Sfx name="pack/hmm" at={tSooner} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- same: 30 a minute, under 7 minutes
const SameBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tNo = at.word("No", 1, 0.2), t30 = at.word("30", 1, 2.6), t7 = at.word("7", 1, 5.4), tSame = at.word("Same", 1, 6.4);
  return (
    <>
      <Headline>{t < tNo + 0.6 ? "No." : "Same gate, same speed"}</Headline>
      <At x={CX} y={480}><Appear at={0.05} from="pop"><Icon name="Hourglass" size={150} color={C.ink} /></Appear></At>
      <At x={CX} y={700}><Appear at={t30 - 0.3} from="up"><Text size={72} color={C.ink}><span style={{ color: C.amber }}>30</span> cars a minute</Text></Appear></At>
      <At x={CX} y={840}><Appear at={t30 + 0.4} from="fade"><Text size={46} color={C.muted}>either way</Text></Appear></At>
      <At x={CX} y={990}><Appear at={t7 - 0.6} from="up"><div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
        <Text size={60} color={C.ink}>200 cars:</Text><Counter from={0} to={6.7} t0={t7 - 0.6} t1={t7} size={76} color={C.amber} decimals={1} suffix=" min" />
      </div></Appear></At>
      <Punch at={tSame}><At x={CX} y={1110}><Appear at={tSame - 0.2} from="slam"><Chip size={52}>same wait</Chip></Appear></At></Punch>
    </>
  );
};

// ---------------------------------------------------------------- length: spills past the exit
const LengthBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tTwice = at.word("twice", 1, 2.0), tExit = at.word("exit", 1, 4.0), tBlocks = at.word("blocks", 1, 5.4);
  const n = Math.round(tween(t, tTwice - 0.5, tExit, 8, 15));
  return (
    <>
      <Headline>The win is the length</Headline>
      <Road nL={n} nR={0} carColor={C.coral} top={330} gap={52} exitY={tExit > 0 ? 830 : undefined} />
      <Shake at={tBlocks}><At x={200} y={1130}><Appear at={tBlocks - 0.3} from="slam"><Text size={50} color={C.coral}>exit blocked</Text></Appear></At></Shake>
      <Sfx name="pack/wrong" at={tBlocks} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- measured: up to 40%
const MeasuredBody: React.FC = () => {
  const at = useAt();
  const t40 = at.word("40%", 1, 2.6);
  return (
    <>
      <Headline>Minnesota's road department</Headline>
      <At x={CX} y={560}><Appear at={0.05} from="pop"><Icon name="Construction" size={150} color={C.amber} /></Appear></At>
      <Punch at={t40}><At x={CX} y={800}><Appear at={t40 - 0.6} from="up"><div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
        <Text size={60} color={C.ink}>up to</Text><Counter from={0} to={40} t0={t40 - 0.6} t1={t40} size={150} color={C.amber} suffix="%" />
      </div></Appear></At></Punch>
      <At x={CX} y={980}><Appear at={t40} from="fade"><Text size={52} color={C.muted}>shorter backups</Text></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- the cheat
const CheatBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tEarly = at.word("early", 1, 2.0), tSkip = at.word("skip", 1, 3.6), tZip = at.word("Zip", 1, 5.6), tTurn = at.word("turn", 1, 7.4), tNobody = at.word("Nobody", 1, 8.2);
  const zip = t > tZip - 0.3;
  const cy = tween(t, tEarly, tSkip + 0.6, 1150, 420);
  return (
    <>
      <Headline>{zip ? "Zip: one from each lane" : "The cheat"}</Headline>
      {!zip && <Road nL={15} nR={0} carColor={C.ink} top={330} gap={52} cutter={cy} />}
      {!zip && <At x={210} y={760}><Appear at={tSkip - 0.3} from="pop"><Text size={54} color={C.coral} style={{ textAlign: "center", whiteSpace: "pre-line" }}>{"skips\n200"}</Text></Appear></At>}
      {zip && <Road nL={8} nR={8} carColor={C.mint} top={330} gap={52} />}
      {zip && <Punch at={tNobody}><At x={200} y={1040}><Appear at={tNobody - 0.3} from="slam"><Chip size={46}>no one gains</Chip></Appear></At></Punch>}
      <Sfx name="pack/whoosh-fast" at={tEarly} volume={0.3} />
      <Sfx name="pack/click-soft" at={tTurn} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tHalves = at.word("halves", 1, 2.6), tCheat = at.word("cheat", 1, 4.4);
  return (
    <>
      <Headline color={C.amber}>Not faster. Half the jam.</Headline>
      <Road cx={290} top={460} laneW={100} gap={38} nL={16} nR={0} carColor={C.coral} bottom={1095} />
      <Road cx={790} top={460} laneW={100} gap={38} nL={8} nR={8} carColor={C.mint} bottom={1095} />
      <At x={540} y={760}><Appear at={tHalves - 0.3} from="pop"><Chip size={44}>½ the jam</Chip></Appear></At>
      <At x={540} y={1135}><Appear at={tCheat - 0.3} from="pop"><Text size={46} color={C.mint}>nothing to cheat</Text></Appear></At>
      <Sfx name="pack/notify-idea" at={tHalves} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => (
  <>
    <Road nL={8} nR={8} carColor={C.mint} top={330} gap={52} bottom={960} />
    <At x={CX} y={1060}><Appear at={0.2} from="up"><Text size={52} color={C.muted}>glared at for zipping?</Text></Appear></At>
  </>
);

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="early"><EarlyBody /></Span>
    <Span from="zip"><ZipBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="same"><SameBody /></Span>
    <Span from="length"><LengthBody /></Span>
    <Span from="measured"><MeasuredBody /></Span>
    <Span from="cheat"><CheatBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
