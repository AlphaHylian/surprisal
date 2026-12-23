// "Why red + green makes yellow on screens but mud in paint"
// claim hook (short) -> rule out: paint gives mud, neither wrong -> screen adds, paint takes away
// -> pixel: 3 lights, yellow = R+G on -> eye: 3 sensors, same signal -> re-hook: why mud?
// -> red paint 9/10 red, 1/10 rest -> green paint opposite -> 0.9 x 0.1 = 0.09 -> a tenth of everything = mud
// -> payoff: light adds, paint multiplies, CMY -> CTA: cyan + yellow ink = ?
import React from "react";
import { Appear, At, C, Camera, Chip, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const RED = "#ff3b30", GREEN = "#34e05a", BLUE = "#3b6bff", YEL = "#ffe500", MUD = "#57502c";
const CYAN = "#19d3f0", MAG = "#ff2fb4", INKY = "#ffe14a";

/** Two (or three) glowing light discs that add up where they overlap (screen blend). */
const Lights: React.FC<{ y?: number; r?: number; gap?: number; sep?: number; colors?: string[]; glow?: boolean; blend?: "screen" | "multiply"; bg?: string }> =
  ({ y = 700, r = 220, sep = 1, colors = [RED, GREEN], blend = "screen", bg }) => {
    const d = r * 1.1 * sep;
    const pos = colors.length === 2 ? [[-d / 2, 0], [d / 2, 0]] : [[-d / 2, -d * 0.35], [d / 2, -d * 0.35], [0, d * 0.5]];
    return (
      <div style={{ position: "absolute", left: CX - 600, top: y - 600, width: 1200, height: 1200, isolation: "isolate", background: bg }}>
        {colors.map((c, i) => (
          <div key={i} style={{ position: "absolute", left: 600 + pos[i][0] - r, top: 600 + pos[i][1] - r, width: 2 * r, height: 2 * r,
            borderRadius: "50%", background: c, mixBlendMode: blend, opacity: 1,
            boxShadow: blend === "screen" ? `0 0 60px ${c}88` : undefined }} />
        ))}
      </div>
    );
  };

/** A paint blob. */
const Blob: React.FC<{ color: string; size?: number; label?: string }> = ({ color, size = 200, label }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
    <div style={{ width: size, height: size * 0.86, background: color, borderRadius: "48% 52% 44% 56% / 55% 45% 55% 45%",
      boxShadow: `inset -14px -18px 0 ${"#00000033"}` }} />
    {label && <Text size={44} color={C.muted}>{label}</Text>}
  </div>
);

/** Three bars: how much red, green and blue light comes back (0..1). */
const RGBBars: React.FC<{ v: number[]; h?: number; w?: number; labels?: boolean; showVals?: boolean }> = ({ v, h = 360, w = 110, showVals = true }) => (
  <div style={{ display: "flex", gap: 36, alignItems: "flex-end", height: h + 70 }}>
    {[RED, GREEN, BLUE].map((c, i) => (
      <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        {showVals && <Text size={44} font={F.mono} color={C.ink}>{v[i].toFixed(v[i] < 0.1 && v[i] > 0 ? 2 : 1)}</Text>}
        <div style={{ width: w, height: Math.max(6, v[i] * h), background: c, borderRadius: 14, boxShadow: `0 0 24px ${c}66` }} />
      </div>
    ))}
  </div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tYel = at.word("yellow", 1, 1.6);
  return (
    <>
      <Riser to={tYel} volume={0.45} />
      <HookText y={250} size={104}>{"red + green\n= **yellow**"}</HookText>
      <Camera keys={[[0, { zoom: 1 }], [at.dur, { zoom: 1.06 }]]}>
        <Lights y={780} r={230} sep={tween(t, 0, 1.2, 1.25, 1)} />
      </Camera>
      <Sfx name="pack/power-up" at={0.1} volume={0.25} />
      <Sfx name="pack/ding" at={tYel} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- rule out: paint gives mud
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tMud = at.word("mud", 1, 1.4), tOpp = at.word("opposite", 1, 3.0), tWrong = at.word("wrong", 1, 4.6);
  return (
    <>
      <Headline>In paint?</Headline>
      <At x={300} y={560}><Appear at={0.05} from="left"><Blob color={RED} size={190} /></Appear></At>
      <At x={780} y={560}><Appear at={0.2} from="right"><Blob color={GREEN} size={190} /></Appear></At>
      <At x={CX} y={560}><Text size={90} color={C.muted}>+</Text></At>
      <Shake at={tMud}><At x={CX} y={850}><Appear at={tMud - 0.2} from="slam"><Blob color={MUD} size={240} label="mud" /></Appear></At></Shake>
      <At x={CX} y={1100}><Appear at={tOpp - 0.2} out={tWrong - 0.2} from="up"><Text size={54} color={C.coral}>same colors, opposite answer</Text></Appear></At>
      <At x={CX} y={1100}><Appear at={tWrong - 0.2} from="pop"><Text size={54} color={C.mint}>both are right</Text></Appear></At>
      <Sfx name="pack/splat" at={tMud} volume={0.4} />
    </>
  );
};

// ---------------------------------------------------------------- context: adds vs takes away
const ContextBody: React.FC = () => {
  const at = useAt();
  const tAdds = at.word("adds", 1, 2.4), tAway = at.word("away", 1, 3.8);
  return (
    <>
      <Headline>Opposite math</Headline>
      <At x={290} y={600}><Appear at={0.05} from="up"><Icon name="Monitor" size={220} color={C.ink} /></Appear></At>
      <At x={790} y={600}><Appear at={0.25} from="up"><Icon name="Palette" size={220} color={C.ink} /></Appear></At>
      <Punch at={tAdds}><At x={290} y={880}><Appear at={tAdds - 0.25} from="pop"><Text size={64} color={C.amber}>+ light</Text></Appear></At></Punch>
      <Punch at={tAway}><At x={790} y={880}><Appear at={tAway - 0.25} from="pop"><Text size={64} color={C.coral}>− light</Text></Appear></At></Punch>
    </>
  );
};

// ---------------------------------------------------------------- pixel: three lights
const PixelBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tZoom = at.word("pixel", 1, 0.9), tRed = at.word("red", 1, 2.4), tYellow = at.word("yellow", 1, 4.4), tOff = at.word("off", 1, 6.4);
  const blue = tween(t, tOff - 0.4, tOff + 0.1, 1, 0.08);
  const full = tween(t, tYellow, tYellow + 0.6, 0.8, 1);
  const sub = (c: string, o: number) => <div style={{ width: 150, height: 460, background: c, opacity: o, borderRadius: 18, boxShadow: `0 0 ${40 * o}px ${c}` }} />;
  const show = t > tOff + 0.2;
  return (
    <>
      <Headline>One pixel = 3 lights</Headline>
      <Camera keys={[[0, { zoom: 0.6, x: 540, y: 680 }], [tZoom + 0.6, { zoom: 1, x: 540, y: 680 }]]}>
        <At x={CX} y={680}><Appear at={tRed - 0.5} from="fade">
          <div style={{ display: "flex", gap: 26, padding: 26, background: "#0b0d12", borderRadius: 26, border: `4px solid ${C.muted}` }}>
            {sub(RED, full)}{sub(GREEN, full)}{sub(BLUE, blue)}
          </div>
        </Appear></At>
      </Camera>
      <At x={CX} y={1060}><Appear at={tOff + 0.1} from="pop">
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Text size={56} color={C.ink}>looks like</Text>
          <div style={{ width: 90, height: 90, borderRadius: 18, background: YEL, boxShadow: `0 0 30px ${YEL}` }} />
        </div>
      </Appear></At>
      {show && <Sfx name="pack/switch" at={tOff} volume={0.3} />}
      <Sfx name="pack/zoom-in-out" at={0.1} volume={0.2} />
    </>
  );
};

// ---------------------------------------------------------------- eye: three sensors, same signal
const EyeBody: React.FC = () => {
  const at = useAt();
  const tThree = at.word("three", 1, 1.0), tYel = at.word("Yellow", 1, 2.6), tRG = at.word("plus", 1, 6.0), tApart = at.word("apart", 1, 9.0);
  // cone signals (L, M, S) for yellow vs red+green light: equal by construction (Rayleigh match)
  const col = (title: string, swatch: React.ReactNode, t0: number) => (
    <Appear at={t0} from="up">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        {swatch}
        <Text size={44} color={C.muted}>{title}</Text>
        <div style={{ display: "flex", gap: 20, alignItems: "flex-end", height: 260 }}>
          {[[RED, 0.9], [GREEN, 0.75], [BLUE, 0.04]].map(([c, v], i) => (
            <div key={i} style={{ width: 70, height: Math.max(6, (v as number) * 240), background: c as string, borderRadius: 10 }} />
          ))}
        </div>
      </div>
    </Appear>
  );
  return (
    <>
      <Headline>Your eye: 3 color sensors</Headline>
      <At x={CX} y={420}><Appear at={tThree - 0.3} from="pop"><Icon name="Eye" size={130} color={C.ink} /></Appear></At>
      <At x={290} y={790}>{col("yellow light", <div style={{ width: 90, height: 90, borderRadius: "50%", background: YEL, boxShadow: `0 0 30px ${YEL}` }} />, tYel - 0.3)}</At>
      <At x={790} y={790}>{col("red + green light", <div style={{ display: "flex" }}><div style={{ width: 90, height: 90, borderRadius: "50%", background: RED }} /><div style={{ width: 90, height: 90, borderRadius: "50%", background: GREEN, marginLeft: -30, mixBlendMode: "screen" }} /></div>, tRG - 0.3)}</At>
      <Punch at={tApart}><At x={CX} y={1110}><Appear at={tApart - 0.4} from="slam"><Chip size={52}>same signal = same color</Chip></Appear></At></Punch>
      <Sfx name="pack/correct" at={tApart} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tMud = at.word("mud", 1, 1.2);
  return (
    <>
      <Headline>So why mud?</Headline>
      <At x={CX} y={660}><Appear at={0.05} from="pop"><Blob color={MUD} size={300} /></Appear></At>
      <At x={CX} y={1000}><Appear at={tMud - 0.2} from="slam"><Text size={160} color={C.amber} glow>?</Text></Appear></At>
      <Sfx name="pack/hmm" at={tMud} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- red paint eats light
const EatsBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tEats = at.word("eats", 1, 1.6), t9 = at.word("9", 1, 3.6), t1 = at.word("1", 1, 5.8);
  const r = tween(t, t9 - 0.2, t9 + 0.4, 0, 0.9), gb = tween(t, t1 - 0.2, t1 + 0.4, 0, 0.1);
  return (
    <>
      <Headline>Red paint eats light</Headline>
      <At x={250} y={620}><Appear at={0.05} from="left"><Blob color={RED} size={220} label="red paint" /></Appear></At>
      <At x={250} y={980}><Appear at={tEats - 0.2} from="pop"><Text size={50} color={C.coral}>makes none</Text></Appear></At>
      <At x={720} y={730}><Appear at={t9 - 0.6} from="up"><RGBBars v={[r, gb, gb]} /></Appear></At>
      <At x={720} y={1080}><Appear at={t9 - 0.4} from="fade"><Text size={42} color={C.muted}>light sent back</Text></Appear></At>
      <Sfx name="pack/pop" at={t9} volume={0.3} />
      <Sfx name="pack/pop-2" at={t1} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- green paint, then mix
const GreenBody: React.FC = () => {
  const at = useAt();
  const tOpp = at.word("opposite", 1, 1.2), tMix = at.word("Mix", 1, 2.2), tBoth = at.word("both", 1, 4.0);
  return (
    <>
      <Headline>Green paint: the opposite</Headline>
      <At x={290} y={640}><Appear at={0.05} from="up"><RGBBars v={[0.9, 0.1, 0.1]} h={260} w={80} /></Appear></At>
      <At x={790} y={640}><Appear at={tOpp - 0.3} from="up"><RGBBars v={[0.1, 0.9, 0.1]} h={260} w={80} /></Appear></At>
      <At x={290} y={900}><Appear at={0.1} from="fade"><Blob color={RED} size={110} /></Appear></At>
      <At x={790} y={900}><Appear at={tOpp - 0.2} from="fade"><Blob color={GREEN} size={110} /></Appear></At>
      <At x={CX} y={1090}><Appear at={tMix - 0.2} from="pop"><Text size={54} color={C.amber}>{tBoth > 0 ? "each color must survive both" : ""}</Text></Appear></At>
      <Sfx name="pack/splat" at={tMix} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 0.9 x 0.1
const TimesBody: React.FC = () => {
  const at = useAt();
  const tRed = at.word("Red", 1, 0.2), tThen = at.word("then", 1, 1.6), tOut = at.word("out", 1, 3.6), tGreen = at.word("Green", 1, 4.4);
  const row = (c: string, a: string, b: string, t0: number, t1: number, t2: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 22, fontFamily: F.mono }}>
      <div style={{ width: 60, height: 60, borderRadius: "50%", background: c, boxShadow: `0 0 20px ${c}` }} />
      <Appear at={t0} from="pop"><Text size={84} font={F.mono}>{a}</Text></Appear>
      <Appear at={t1} from="pop"><Text size={84} font={F.mono} color={C.muted}>× {b}</Text></Appear>
      <Appear at={t2} from="slam"><Text size={84} font={F.mono} color={C.amber}>= 0.09</Text></Appear>
    </div>
  );
  return (
    <>
      <Headline>Survive both</Headline>
      <At x={CX} y={560}>{row(RED, "0.9", "0.1", tRed, tThen, tOut - 0.3)}</At>
      <At x={CX} y={780}>{row(GREEN, "0.1", "0.9", tGreen - 0.3, tGreen - 0.3, tGreen)}</At>
      <At x={CX} y={1030}><Appear at={tOut - 0.2} from="up"><Text size={58} color={C.ink}>about <span style={{ color: C.amber }}>1 in 10</span> gets out</Text></Appear></At>
      <Sfx name="pack/kaching" at={tOut - 0.3} volume={0.25} />
      <Sfx name="pack/ding-short" at={tGreen} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- a tenth of everything = mud
const MudBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tTenth = at.word("tenth", 1, 0.6), tMud = at.word("muddy", 1, 2.0);
  const k = tween(t, tTenth - 0.2, tTenth + 0.6, 1, 0);
  return (
    <>
      <Headline>A tenth of everything</Headline>
      <At x={300} y={700}><RGBBars v={[0.9 * k + 0.09 * (1 - k), 0.9 * k + 0.09 * (1 - k), 0.1 * k + 0.01 * (1 - k)]} h={360} w={90} /></At>
      <Shake at={tMud}><At x={790} y={700}><Appear at={tMud - 0.3} from="slam"><Blob color={MUD} size={280} label="dark mud" /></Appear></At></Shake>
      <Sfx name="pack/drop-dark" at={tTenth} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff: + vs x, CMY
const PayoffBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tBright = at.word("brighter", 1, 2.2), tMult = at.word("multiplies", 1, 3.8), tDark = at.word("darker", 1, 5.6), tPrint = at.word("printers", 1, 7.0);
  const cmy = t > tPrint - 0.3;
  return (
    <>
      <Headline color={C.amber}>{cmy ? "So printers use these" : "Light adds. Paint multiplies."}</Headline>
      {!cmy && <>
        <At x={290} y={620}><Appear at={0.05} from="up"><Text size={150} color={C.amber} font={F.mono}>+</Text></Appear></At>
        <At x={790} y={620}><Appear at={tMult - 0.2} from="up"><Text size={150} color={C.coral} font={F.mono}>×</Text></Appear></At>
        <At x={290} y={860}><Appear at={tBright - 0.3} from="pop"><Text size={56} color={C.ink}>brighter</Text></Appear></At>
        <At x={790} y={860}><Appear at={tDark - 0.3} from="pop"><Text size={56} color={C.ink}>darker</Text></Appear></At>
      </>}
      {cmy && <Appear at={tPrint - 0.3} from="pop"><Lights y={720} r={170} colors={[CYAN, MAG, INKY]} blend="multiply" bg="#ffffff00" /></Appear>}
      <Sfx name="pack/notify-idea" at={tPrint} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA: cyan + yellow ink = ?
const CtaBody: React.FC = () => {
  const at = useAt();
  const tYel = at.word("yellow", 1, 1.6);
  return (
    <>
      <At x={CX} y={680}>
        <div style={{ position: "relative", width: 600, height: 400, isolation: "isolate" }}>
          <div style={{ position: "absolute", left: 40, top: 40, width: 320, height: 320, borderRadius: "50%", background: CYAN }} />
          <div style={{ position: "absolute", left: 240, top: 40, width: 320, height: 320, borderRadius: "50%", background: INKY, clipPath: "none" }} />
        </div>
      </At>
      <At x={CX} y={680}><Appear at={tYel} from="slam"><div style={{ width: 170, height: 170, borderRadius: "50%", background: C.bg, border: `6px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Text size={120} color={C.amber}>?</Text></div></Appear></At>
      <At x={CX} y={1010}><Appear at={0.2} from="up"><Text size={50} color={C.muted}>cyan ink + yellow ink = ?</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="pixel"><PixelBody /></Span>
    <Span from="eye"><EyeBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="eats"><EatsBody /></Span>
    <Span from="green"><GreenBody /></Span>
    <Span from="times"><TimesBody /></Span>
    <Span from="mud"><MudBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
