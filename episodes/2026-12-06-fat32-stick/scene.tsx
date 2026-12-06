// "Why a half-empty USB stick refuses your 5 GB file": FAT32's 32-bit size field vs exFAT's 64 bits.
import React from "react";
import {
  Appear, At, Bits, C, Camera, Card, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake,
  Span, Stamp, Text, TypeOn, tween, useAt, useT,
} from "../kit";

const CX = 540;

// A drawn USB stick: metal plug on the left, body with a format label and a fill bar.
const Stick: React.FC<{ fs: string; fsColor?: string; fill?: number; w?: number; label?: string }> = ({ fs, fsColor = C.ink, fill = 0.5, w = 560, label = "32 GB" }) => {
  const h = w * 0.36;
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      <div style={{ width: w * 0.16, height: h * 0.56, background: "#9aa3ad", borderRadius: "10px 0 0 10px", position: "relative" }}>
        <div style={{ position: "absolute", left: "22%", top: "28%", width: "20%", height: "20%", background: "#5d646c" }} />
        <div style={{ position: "absolute", left: "58%", top: "28%", width: "20%", height: "20%", background: "#5d646c" }} />
      </div>
      <div style={{ width: w * 0.84, height: h, background: C.panel, border: `5px solid ${C.ink}`, borderRadius: 26, display: "flex", flexDirection: "column",
        justifyContent: "center", alignItems: "center", gap: 10, boxSizing: "border-box" }}>
        <div style={{ display: "flex", gap: 26, alignItems: "baseline" }}>
          <span style={{ fontFamily: F.bold, fontSize: w * 0.1, color: fsColor }}>{fs}</span>
          <span style={{ fontFamily: F.med, fontSize: w * 0.075, color: C.muted }}>{label}</span>
        </div>
        <div style={{ width: w * 0.64, height: w * 0.05, background: C.dim, borderRadius: 999, overflow: "hidden" }}>
          <div style={{ width: `${fill * 100}%`, height: "100%", background: C.mint }} />
        </div>
      </div>
    </div>
  );
};

const Movie: React.FC<{ size?: number; border?: string }> = ({ size = 1, border = C.amber }) => (
  <Card w={300 * size} h={300 * size} border={border}>
    <Icon name="Film" size={110 * size} color={C.ink} />
    <Text size={40 * size} font={F.mono}>movie.mp4</Text>
    <Text size={64 * size} color={C.amber}>5 GB</Text>
  </Card>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const tOne = at.word("only", 1, 1.6);
  return (
    <>
      <HookText>{"**5 GB** movie:\nFAT32 vs exFAT"}</HookText>
      <Riser to={tOne} volume={0.5} />
      <Camera keys={[[0, { zoom: 1.03 }], [at.dur, { zoom: 1.1 }]]}>
        <At x={CX} y={660}><Appear at={0} from="pop"><Movie size={1.35} /></Appear></At>
        <At x={CX} y={1040}><Appear at={0} from="pop"><Stick fs="FAT32 ?" w={680} /></Appear></At>
      </Camera>
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tHalf = at.word("half", 1, 1.0), tLarge = at.word("large", 1, 2.6), tSpace = at.word("space", 1, 3.8), tNumber = at.word("number", 1, 5.0);
  return (
    <>
      <At x={CX} y={360}><Appear at={0.05} from="down"><Stick fs="FAT32" w={600} /></Appear></At>
      <At x={CX} y={560}><Appear at={tHalf} from="up"><Text size={56} color={C.mint}>16 GB free</Text></Appear></At>
      <Shake at={tLarge}><At x={CX} y={790}><Appear at={tLarge - 0.4} from="pop" sfx="pack/wrong" volume={0.4}>
        <Card w={720} h={230} border={C.coral}>
          <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
            <Icon name="TriangleAlert" size={90} color={C.coral} />
            <Text size={52} color={C.ink}>File too large</Text>
          </div>
        </Card>
      </Appear></At></Shake>
      <At x={CX} y={1050}><Appear at={tSpace - 0.2} out={tNumber - 0.3} from="up"><Chip color={C.mint} size={50}>not out of space</Chip></Appear></At>
      <At x={CX} y={1050}><Appear at={tNumber - 0.2} from="slam"><Chip color={C.amber} size={50}>can't write the number</Chip></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- the size label: 32 bits
const Label: React.FC<{ n: number; t0: number; t1: number; size?: number; perRow?: number; name?: string; color?: string }> = ({ n, t0, t1, size = 36, perRow = 16, name = "movie.mp4", color = C.amber }) => (
  <Card w={860} h={n > 32 ? 420 : 340} border={C.ink}>
    <Text size={44} font={F.mono}>{name}</Text>
    <Text size={40} color={C.muted}>size in bytes:</Text>
    <Bits n={n} t0={t0} t1={t1} size={size} perRow={perRow} color={color} />
  </Card>
);

const ContextBody: React.FC = () => {
  const at = useAt();
  const tLabel = at.word("label", 1, 1.2), t32 = at.word("32", 2, 3.6);
  return (
    <>
      <Headline>Every file has a size label</Headline>
      <At x={CX} y={560}><Appear at={0.05} from="pop"><Icon name="FileVideo" size={170} color={C.ink} /></Appear></At>
      <At x={CX} y={900}><Appear at={tLabel} from="up"><Label n={32} t0={t32 - 0.2} t1={t32 + 0.8} /></Appear></At>
      <Punch at={t32 + 0.8}><At x={CX} y={1100}><Appear at={t32 + 0.4} from="slam"><Text size={60} color={C.amber}>FAT32: 32 bits</Text></Appear></At></Punch>
    </>
  );
};

// ---------------------------------------------------------------- doubling
const DoubleBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t10 = at.word("10", 1, 1.8), t20 = at.word("20", 1, 3.2), t30 = at.word("30", 1, 4.4);
  const lit = t < t10 ? Math.min(4, Math.floor(tween(t, 0.3, 1.6, 1, 4.99, (x) => x))) : t < t20 ? 10 : t < t30 ? 20 : 30;
  const val = 2 ** lit;
  const rows: [number, string, number][] = [[t10, "10 bits → about a thousand", 10], [t20, "20 bits → a million", 20], [t30, "30 bits → a billion", 30]];
  return (
    <>
      <Headline color={C.mint}>Each bit doubles it</Headline>
      <At x={CX} y={470}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(16, 40px)", gap: 9 }}>
          {Array.from({ length: 32 }, (_, i) => (
            <div key={i} style={{ width: 40, height: 40, borderRadius: 8, background: i < lit ? C.amber : C.dim, boxShadow: i < lit ? `0 0 14px ${C.amber}88` : "none" }} />
          ))}
        </div>
      </At>
      <At x={CX} y={640}><Text size={84} font={F.bold} color={C.amber} glow>{val.toLocaleString("en-US")}</Text></At>
      <At x={CX} y={890}>
        <div style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "center" }}>
          {rows.map(([tr, s, k]) => (
            <div key={k} style={{ opacity: t >= tr ? 1 : 0, transform: `translateY(${tween(t, tr, tr + 0.3, 20, 0)}px)` }}>
              <Text size={52} color={C.ink}>{s}</Text>
            </div>
          ))}
        </div>
      </At>
      <Sfx name="pack/digits" at={0.3} volume={0.25} dur={1.3} />
      <Sfx name="ding" at={t10} volume={0.35} /><Sfx name="ding" at={t20} volume={0.35} /><Sfx name="ding" at={t30} volume={0.4} />
    </>
  );
};

// ---------------------------------------------------------------- 32-bit max
const MaxBody: React.FC = () => {
  const at = useAt();
  const tTop = at.word("top", 1, 0.8);
  return (
    <>
      <Headline color={C.amber}>The biggest size FAT32 can write</Headline>
      <At x={CX} y={560}><Label n={32} t0={0.1} t1={tTop} /></At>
      <Punch at={tTop + 0.9}><At x={CX} y={900}><Appear at={tTop} from="up">
        <Counter from={0} to={4294967295} t0={tTop} t1={tTop + 0.9} size={92} color={C.amber} comma />
      </Appear></At></Punch>
      <At x={CX} y={1040}><Appear at={tTop + 0.9} from="up"><Text size={50} color={C.muted}>bytes</Text></Appear></At>
      <Sfx name="pack/counting-digital" at={tTop} volume={0.25} dur={0.9} />
    </>
  );
};

// ---------------------------------------------------------------- 4 GB vs 5 GB
const ShortBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tMinus = at.word("minus", 1, 1.0), tMovie = at.word("movie", 1, 2.4), tHold = at.word("hold", 1, 3.8);
  const full = 760;           // 5 GB bar width
  const lim = full * 4.294967295 / 5;
  const mw = tween(t, tMovie, tMovie + 0.8, 0, full);
  const x0 = CX - full / 2;
  return (
    <>
      <Headline>4 GB minus one byte</Headline>
      <At x={CX} y={520}><Appear at={0.05} from="pop"><Chip color={C.mint} size={56}>limit 4.29 GB</Chip></Appear></At>
      <div style={{ position: "absolute", left: x0, top: 680, width: lim, height: 110, border: `5px dashed ${C.mint}`, borderRadius: 14, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: x0, top: 690, width: mw, height: 90, background: mw > lim ? C.coral : C.amber, borderRadius: 10, opacity: t >= tMovie ? 1 : 0 }} />
      <div style={{ position: "absolute", left: x0, top: 820, width: full, textAlign: "right", opacity: t >= tMovie + 0.6 ? 1 : 0 }}>
        <span style={{ fontFamily: F.bold, fontSize: 54, color: C.coral }}>movie 5 GB</span>
      </div>
      <At x={CX} y={1040}><Appear at={tHold - 0.3} from="slam"><Stamp size={80}>DOESN'T FIT</Stamp></Appear></At>
      <Sfx name="pack/whoosh-mid" at={tMovie} volume={0.3} />
      <Sfx name="error" at={tMovie + 0.7} volume={0.35} />
      <Sfx name="stamp" at={tHold - 0.3} volume={0.4} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tTv = at.word("TV", 1, 3.0), tCam = at.word("camera", 1, 3.4), tCar = at.word("car", 1, 3.9);
  const items: [number, string, string][] = [[tTv, "Tv", "TV"], [tCam, "Camera", "camera"], [tCar, "Car", "car stereo"]];
  return (
    <>
      <Headline color={C.amber}>So why is FAT32 everywhere?</Headline>
      <At x={CX} y={520}><Appear at={0.1} from="pop"><Stick fs="FAT32" w={480} /></Appear></At>
      <At x={CX} y={850}>
        <div style={{ display: "flex", gap: 60 }}>
          {items.map(([ti, icon, name]) => (
            <Appear key={name} at={ti - 0.1} from="up">
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                <Icon name={icon} size={130} color={C.ink} />
                <Text size={42} color={C.muted}>{name}</Text>
                <Icon name="Check" size={70} color={C.mint} stroke={3} />
              </div>
            </Appear>
          ))}
        </div>
      </At>
      <Sfx name="pack/hmm" at={0.2} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- exFAT: 64 bits
const FixBody: React.FC = () => {
  const at = useAt();
  const t64 = at.word("64", 1, 1.4), tPast = at.word("past", 1, 2.6);
  return (
    <>
      <Headline color={C.mint}>exFAT: 64 bits</Headline>
      <At x={CX} y={560}><Appear at={0.05} from="pop"><Label n={64} t0={t64 - 0.3} t1={t64 + 0.9} size={30} perRow={16} color={C.mint} /></Appear></At>
      <At x={CX} y={900}><Appear at={tPast - 0.2} from="up">
        <TypeOn text="18,446,744,073,709,551,615" t0={tPast} t1={tPast + 1.0} size={62} color={C.amber} font={F.bold} />
      </Appear></At>
      <At x={CX} y={1030}><Appear at={tPast + 1.0} from="up"><Text size={50} color={C.muted}>18 billion billion bytes</Text></Appear></At>
      <Sfx name="pack/power-up" at={t64} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tRef = at.word("reformat", 1, 1.4), tOn = at.word("straight", 1, 3.0), tSame = at.word("Same", 1, 4.4);
  const reformatted = t >= tRef + 0.4;
  const slide = tween(t, tOn - 0.3, tOn + 0.4, 0, 1);
  return (
    <>
      <Headline color={C.mint}>Reformat as exFAT</Headline>
      <At x={CX} y={820}><Shake at={tRef} amp={8}><Stick fs={reformatted ? "exFAT" : "FAT32"} fsColor={reformatted ? C.mint : C.ink} fill={tween(t, tOn, tOn + 0.6, 0.5, 0.66)} w={600} /></Shake></At>
      <div style={{ position: "absolute", left: CX - 120, top: tween(slide, 0, 1, 330, 700), width: 240, opacity: 1 - tween(slide, 0.6, 1, 0, 1) }}>
        <div style={{ display: "flex", justifyContent: "center" }}><Movie size={0.8} /></div>
      </div>
      <At x={CX} y={1080}><Appear at={tSame - 0.2} from="pop"><Chip color={C.mint} size={50}>same stick, same space</Chip></Appear></At>
      <Sfx name="pack/processing" at={tRef} volume={0.25} dur={0.6} />
      <Sfx name="pack/correct" at={tOn + 0.4} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => (
  <>
    <At x={CX} y={640}><Stick fs="FAT32 ?" w={680} /></At>
    <At x={CX} y={860}><Appear at={0.2} from="pop"><Text size={60} color={C.amber}>full? not even close</Text></Appear></At>
  </>
);

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="double"><DoubleBody /></Span>
    <Span from="max"><MaxBody /></Span>
    <Span from="short"><ShortBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="fix"><FixBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
