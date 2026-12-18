// "One big snowman or eight small ones? One lasts 2x longer"
// versus hook (1 big vs 8 small) -> rule out: same snow, same sun -> only the outside melts
// -> cut into 8 half as wide = same snow -> each a quarter of the skin, 2x the skin -> 2x the melting
// -> re-hook: they run out sooner -> peel 1 cm a day: 30 days vs 15 -> big one is still a small one's size
// -> crushed ice vs one cube -> payoff: same snow, half the skin, 2x as long -> CTA subscribe
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const PX = 6; // pixels per cm in the peeling scene

/** A snowball: soft white disc, optional amber skin ring. */
const Ball: React.FC<{ d: number; skin?: number; ghost?: boolean }> = ({ d, skin = 0, ghost = false }) => {
  if (d <= 0.5) return <div style={{ width: 1, height: 1 }} />;
  if (ghost)
    return <div style={{ width: d, height: d, borderRadius: "50%", border: `5px dashed ${C.muted}`, boxSizing: "border-box" }} />;
  return (
    <div style={{
      width: d, height: d, borderRadius: "50%",
      background: `radial-gradient(circle at 35% 30%, #FFFFFF 0%, ${C.ink} 55%, #C9CFD6 100%)`,
      boxShadow: skin > 0 ? `0 0 0 ${Math.max(4, d * 0.04) * skin}px ${C.amber}, 0 0 ${28 * skin}px ${C.amber}` : "0 10px 30px rgba(0,0,0,0.35)",
    }} />
  );
};

/** 8 small balls in two rows of 4. */
const Eight: React.FC<{ d: number; skin?: number; gap?: number; t0?: number }> = ({ d, skin = 0, gap = 20, t0 }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(4, ${d}px)`, gap, justifyItems: "center", alignItems: "center", width: 4 * d + 3 * gap, height: 2 * d + gap }}>
    {Array.from({ length: 8 }, (_, i) =>
      t0 === undefined ? <Ball key={i} d={d} skin={skin} /> : <Appear key={i} at={t0 + i * 0.06} from="pop"><Ball d={d} skin={skin} /></Appear>)}
  </div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tTwice = at.word("twice", 1, 2.0);
  const sBig = tween(t, 0, at.dur, 1, 0.97), sSmall = tween(t, 0, at.dur, 1, 0.9);
  return (
    <>
      <Riser to={tTwice} volume={0.45} />
      <HookText y={260} size={96}>{"1 big vs 8 small:\n**2×** longer"}</HookText>
      <Camera keys={[[0, { zoom: 1 }], [at.dur, { zoom: 1.04, x: 540, y: 720 }]]}>
        <At x={CX} y={570} scale={sBig}><Ball d={300} /></At>
        <At x={CX} y={950} scale={sSmall}><Eight d={150} gap={16} /></At>
      </Camera>
      <Punch at={tTwice}><At x={900} y={560}><Appear at={tTwice - 0.15} from="slam"><Chip size={60}>2×</Chip></Appear></At></Punch>
      <Sfx name="pack/pop" at={0.1} volume={0.25} />
      <Sfx name="pack/ding" at={tTwice} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tSnow = at.word("snow", 1, 0.4), tYard = at.word("yard", 1, 1.2), tSun = at.word("sun", 1, 1.8), tPacks = at.word("packs", 1, 2.6);
  return (
    <>
      <Headline>Nothing else is different</Headline>
      <At x={CX} y={520}><Appear at={tSun - 0.3} from="pop"><Icon name="Sun" size={200} color={C.amber} glow /></Appear></At>
      <At x={CX} y={760}><Appear at={tSnow - 0.2} from="left"><Chip color={C.mint} size={58}>same snow</Chip></Appear></At>
      <At x={CX} y={870}><Appear at={tYard - 0.2} from="left"><Chip color={C.mint} size={58}>same yard</Chip></Appear></At>
      <At x={CX} y={980}><Appear at={tSun - 0.2} from="left"><Chip color={C.mint} size={58}>same sun</Chip></Appear></At>
      <At x={CX} y={1100}><Appear at={tPacks - 0.2} from="fade"><Text size={52} color={C.coral}>no harder packing</Text></Appear></At>
      <Sfx name="pack/click-soft" at={tSnow} volume={0.25} />
      <Sfx name="pack/click-soft" at={tYard} volume={0.25} />
      <Sfx name="pack/click-soft" at={tSun} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- only the outside melts
const ContextBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tOut = at.word("outside", 1, 1.8), tWaits = at.word("waits", 1, 3.2);
  const skin = tween(t, tOut - 0.3, tOut + 0.3, 0, 1);
  return (
    <>
      <Headline>Only the outside melts</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tOut, { zoom: 1.08, x: 540, y: 700 }], [at.dur, { zoom: 1.12, x: 540, y: 700 }]]}>
        <At x={CX} y={700}><Ball d={440} skin={skin} /></At>
        <At x={CX} y={700}><Appear at={tWaits - 0.3} from="fade"><Text size={56} color={C.bg} font={F.bold}>inside: waits</Text></Appear></At>
      </Camera>
      <At x={CX} y={1060}><Appear at={tOut - 0.2} from="up"><Text size={54} color={C.amber}>melting happens here</Text></Appear></At>
      <Sfx name="pack/transition-flare" at={tOut - 0.2} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- cut into 8 / skin / melt
const SplitBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tCut = at.word("cut", 1, 1.2), tEighth = at.word("eighth", 1, 4.2), tSame = at.word("same", 1, 6.5);
  const tSkin = at.beat("skin"), tQuarter = at.word("quarter", 1, tSkin + 1.4), tTwice = at.word("twice", 1, tSkin + 3.4);
  const tMelt = at.beat("melt"), tMelting = at.word("melting", 1, tMelt + 1.4);
  const split = t >= tCut + 0.2;
  const skin = tween(t, tQuarter - 0.3, tQuarter + 0.2, 0, 1);
  const shrink = tween(t, tMelt, tMelt + 2.2, 1, 0.86);
  const head = t < tSkin ? "Cut it into 8" : t < tMelt ? "8 × ¼ skin = 2× skin" : "2× the melting";
  const chip = t < tEighth - 0.2 ? null : t < tSame - 0.2 ? ["each: ⅛ of the snow", C.panel, C.ink] : t < tQuarter - 0.2 ? ["8 × ⅛ = the same snow", C.mint, C.bg] : t < tTwice - 0.2 ? ["each: ¼ of the skin", C.panel, C.ink] : ["2× the skin", C.amber, C.bg];
  return (
    <>
      <Headline>{head}</Headline>
      {!split && <At x={CX} y={660}><Ball d={360} /></At>}
      {split && <At x={CX} y={660} scale={shrink}><Eight d={180} gap={20} skin={skin} t0={tCut + 0.2} /></At>}
      {chip && <At x={CX} y={1000}><Chip key={chip[0] as string} color={chip[1] as string} text={chip[2] as string} size={58}>{chip[0]}</Chip></At>}
      {t >= tMelt && <At x={CX} y={1110}><Appear at={tMelting - 0.3} from="up"><Text size={50} color={C.coral}>for the same snow</Text></Appear></At>}
      <Sfx name="pack/swoosh-clean" at={tCut} volume={0.35} />
      <Sfx name="pack/ding-short" at={tSame} volume={0.25} />
      <Sfx name="pack/transition-flare" at={tQuarter - 0.2} volume={0.3} />
      <Sfx name="pack/ding" at={tTwice} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tSooner = at.word("sooner", 1, 1.8);
  return (
    <>
      <Headline>And they run out sooner</Headline>
      <Camera keys={[[0, { zoom: 1 }], [at.dur, { zoom: 1.18, x: 540, y: 700 }]]}>
        <At x={CX} y={700}><Icon name="Hourglass" size={300} color={C.amber} glow /></At>
      </Camera>
      <Sfx name="pack/hmm" at={tSooner - 0.2} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- peel 1 cm a day / vanish
const PeelBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tSay = at.word("Say", 1, 2.4), t30d = at.word("days", 1, 7.0), tGone = at.word("gone", 1, 9.6);
  const tVanish = at.beat("vanish"), tSize = at.word("size", 1, tVanish + 2.6);
  const day = tween(t, tGone - 0.3, tGone + 1.6, 0, 15);
  const bigW = 60 - 2 * day, smallW = 30 - 2 * day;
  return (
    <>
      <Headline>{t < tVanish ? "Peel 1 cm a day" : "Day 15"}</Headline>
      <At x={CX} y={400}><Appear at={tSay - 0.2} from="pop"><Chip color={C.panel} text={C.ink} size={52}>{`day ${Math.round(day)}`}</Chip></Appear></At>
      <At x={300} y={690}><Ball d={bigW * PX} /></At>
      <At x={780} y={690}>{smallW > 0 ? <Ball d={smallW * PX} /> : <Appear at={tVanish} from="fade"><Ball d={30 * PX} ghost /></Appear>}</At>
      <At x={300} y={940}><Text size={48} color={C.muted}>{`${Math.round(bigW)} cm`}</Text></At>
      <At x={780} y={940}><Text size={48} color={C.muted}>{`${Math.max(0, Math.round(smallW))} cm × 8`}</Text></At>
      <At x={300} y={1050}><Appear at={t30d - 0.3} from="up"><Chip color={C.mint} size={54}>30 days</Chip></Appear></At>
      <At x={780} y={1050}><Appear at={tGone - 0.1} from="up"><Chip color={C.coral} text={C.ink} size={54}>15 days</Chip></Appear></At>
      {t >= tVanish && <At x={CX} y={1130}><Appear at={tSize - 0.4} from="up"><Text size={50} color={C.amber}>still a small one's starting size</Text></Appear></At>}
      <Sfx name="pack/clock-fast" at={tGone - 0.3} dur={1.9} volume={0.25} />
      <Sfx name="pack/pop" at={tGone + 1.4} volume={0.3} />
      <Sfx name="pack/ding" at={tSize} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- crushed ice vs one cube
const Cube: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.15, background: `linear-gradient(135deg, #FFFFFF, ${C.mint})`, opacity: 0.85 }} />
);
const RealBody: React.FC = () => {
  const at = useAt();
  const tMin = at.word("minutes", 1, 1.6), tCube = at.word("cube", 1, 3.0);
  return (
    <>
      <Headline>Same in your drink</Headline>
      <At x={290} y={650}><Appear at={0.1} from="drop">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 46px)", gap: 8 }}>{Array.from({ length: 25 }, (_, i) => <Cube key={i} s={46} />)}</div>
      </Appear></At>
      <At x={790} y={650}><Appear at={tCube - 0.5} from="drop"><Cube s={250} /></Appear></At>
      <At x={290} y={900}><Appear at={tMin - 0.3} from="up"><Text size={54} color={C.coral}>crushed: minutes</Text></Appear></At>
      <At x={790} y={900}><Appear at={tCube - 0.2} from="up"><Text size={54} color={C.mint}>one cube: lasts</Text></Appear></At>
      <Sfx name="pack/pop" at={0.2} volume={0.25} />
      <Sfx name="pack/click-hard" at={tCube - 0.4} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tTwice = at.word("twice", 1, 2.4);
  return (
    <>
      <Headline color={C.amber}>Same snow, half the skin</Headline>
      <At x={CX} y={600}><Ball d={320} /></At>
      <At x={CX} y={980}><Appear at={tTwice - 0.3} from="slam"><Text size={100} color={C.amber} glow>2× as long</Text></Appear></At>
      <Sfx name="pack/notify-idea" at={tTwice} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tBig = at.word("big", 1, 1.6);
  return (
    <>
      <At x={CX} y={900}><Appear at={0.05} from="drop"><Ball d={300} /></Appear></At>
      <At x={CX} y={660}><Appear at={0.35} from="drop"><Ball d={210} /></Appear></At>
      <At x={CX} y={485}><Appear at={0.65} from="drop"><Ball d={140} /></Appear></At>
      <At x={CX} y={1110}><Appear at={tBig - 0.2} from="up"><Text size={50} color={C.muted}>build one big one</Text></Appear></At>
      <Sfx name="pack/pop" at={0.4} volume={0.25} />
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="split" to="melt"><SplitBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="peel" to="vanish"><PeelBody /></Span>
    <Span from="real"><RealBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
