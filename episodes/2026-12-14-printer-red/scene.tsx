// "Your printer has no red ink. So how does it print red?"
// claim hook (no red ink, prints red) -> rule out: just C M Y K -> screen adds light, paper only takes away
// -> white paper bounces R G B -> each ink eats one -> re-hook: nothing red in the box -> magenta eats green,
// yellow eats blue, red is left -> cyan + yellow leaves green -> all three: muddy dark, so black ink
// -> payoff: it takes away everything else -> CTA: out of yellow, which can it still print? (blue)
import React from "react";
import { Appear, At, C, Camera, Chip, Emoji, F, Headline, HookText, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const INK: Record<string, string> = { C: "#19B5E6", M: "#E0338A", Y: "#F5DC2A", K: "#2A2A2E" };
const LIGHT: Record<string, string> = { R: "#FF4040", G: "#3DDC84", B: "#4D7CFF" };
const EATS: Record<string, string> = { C: "R", M: "G", Y: "B" };

const Cartridge: React.FC<{ ink: string; w?: number; empty?: boolean }> = ({ ink, w = 130, empty }) => (
  <div style={{ width: w, height: w * 1.5, borderRadius: 18, background: C.panel, border: `4px solid ${empty ? C.muted : INK[ink]}`,
    position: "relative", boxShadow: "0 12px 30px #0008", opacity: empty ? 0.5 : 1 }}>
    <div style={{ position: "absolute", left: 10, right: 10, bottom: 10, height: empty ? 6 : w * 1.5 - 60, borderRadius: 10,
      background: INK[ink], border: ink === "K" ? `2px solid ${C.muted}` : undefined }} />
    <div style={{ position: "absolute", top: 8, width: "100%", textAlign: "center", fontFamily: F.bold, fontSize: w * 0.3,
      color: ink === "Y" && !empty ? C.bg : C.ink, zIndex: 2 }}>{ink}</div>
  </div>
);
const Cartridges: React.FC<{ y: number; w?: number; emptyY?: boolean; only?: string[] }> = ({ y, w = 130, emptyY, only }) => (
  <At x={CX} y={y}>
    <div style={{ display: "flex", gap: 34 }}>
      {(only ?? ["C", "M", "Y", "K"]).map((k) => <Cartridge key={k} ink={k} w={w} empty={emptyY && k === "Y"} />)}
    </div>
  </At>
);

/** White light comes in, hits the paper (with ink layers on it), and R G B bounce back up,
 *  except the ones the inks eat. `layers`: [ink, opacity 0..1]. `glow`: a channel to highlight. */
const Paper: React.FC<{ layers?: [string, number][]; y?: number; rays?: number; glow?: string }> = ({ layers = [], y = 960, rays = 1, glow }) => {
  const px = 330, pw = 420;
  const hit = { x: CX, y };
  const outs: [string, number, number][] = [["R", 700, 430], ["G", 800, 470], ["B", 900, 530]];
  // how much of each channel survives every layer
  const left = (ch: string) => layers.reduce((v, [ink, o]) => (EATS[ink] === ch ? v * (1 - 0.92 * o) : v), 1);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        {Object.entries(LIGHT).map(([k, c]) => (
          <marker key={k} id={`a${k}`} markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill={c} /></marker>
        ))}
        <marker id="aW" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill={C.ink} /></marker>
      </defs>
      <rect x={px} y={y} width={pw} height={110} rx={8} fill="#F4F1EA" />
      {layers.map(([ink, o], i) => (
        <rect key={i} x={px} y={y} width={pw} height={110} rx={8} fill={INK[ink]} opacity={o * 0.85} style={{ mixBlendMode: "multiply" }} />
      ))}
      <line x1={180} y1={430} x2={hit.x - 12} y2={hit.y - 14} stroke={C.ink} strokeWidth={14} markerEnd="url(#aW)" opacity={rays} />
      {outs.map(([ch, x2, y2]) => {
        const v = left(ch);
        const len = 0.25 + 0.75 * v;
        const ex = hit.x + (x2 - hit.x) * len, ey = hit.y - 14 + (y2 - hit.y + 14) * len;
        return (
          <g key={ch} opacity={rays * (0.25 + 0.75 * v)}>
            <line x1={hit.x + 8} y1={hit.y - 14} x2={ex} y2={ey} stroke={LIGHT[ch]} strokeWidth={glow === ch ? 20 : 14} markerEnd={`url(#a${ch})`}
              style={{ filter: glow === ch ? `drop-shadow(0 0 18px ${LIGHT[ch]})` : undefined }} />
            {v < 0.5 && <text x={ex + 6} y={ey + 6} fill={C.coral} fontFamily="Space Grotesk Bold" fontSize={56}>✕</text>}
          </g>
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const tNo = at.word("red", 2, 1.6);
  return (
    <>
      <Riser to={tNo} volume={0.45} />
      <HookText y={250} size={96}>{"No red ink.\n**Prints red.**"}</HookText>
      <Cartridges y={600} w={120} />
      <At x={CX} y={960}>
        <div style={{ width: 340, height: 250, background: "#F4F1EA", borderRadius: 10, boxShadow: "0 14px 40px #000a", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Emoji char="🍎" size={190} />
        </div>
      </At>
      <Punch at={tNo}><At x={CX} y={1130}><Appear at={tNo - 0.1} from="slam"><Text size={46} color={C.coral}>no red cartridge needed</Text></Appear></At></Punch>
      <Sfx name="pack/ding" at={tNo} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tRed = at.word("red", 1, 0.3), tGreen = at.word("green", 1, 0.8), tBlue = at.word("blue", 1, 1.3);
  const tCyan = at.word("cyan", 1, 2.2), tApple = at.word("apple", 1, 5.2);
  return (
    <>
      <Headline>What's in the box</Headline>
      <At x={CX} y={420}>
        <div style={{ display: "flex", gap: 44 }}>
          {([["R", tRed], ["G", tGreen], ["B", tBlue]] as [string, number][]).map(([k, tt]) => (
            <Appear key={k} at={tt - 0.15} from="pop"><Text size={72} color={LIGHT[k]} style={{ textDecoration: "line-through", textDecorationColor: C.coral, textDecorationThickness: 8 }}>{k === "R" ? "red" : k === "G" ? "green" : "blue"}</Text></Appear>
          ))}
        </div>
      </At>
      <Appear at={tCyan - 0.2} from="up"><Cartridges y={690} w={120} /></Appear>
      <At x={CX} y={1010}><Appear at={tApple - 0.4} from="pop"><Emoji char="🍎" size={150} /></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- screen adds, paper takes away
const ContextBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tScreen = at.word("screen", 1, 0.3), tPaper = at.word("Paper", 1, 2.6), tAway = at.word("away", 1, 4.6);
  return (
    <>
      <Headline>Screen adds. Paper subtracts.</Headline>
      <At x={290} y={650}><Appear at={tScreen - 0.1} from="left">
        <div style={{ width: 300, height: 380, borderRadius: 20, background: "#05070C", border: `6px solid ${C.dim}`, display: "flex", gap: 18, alignItems: "center", justifyContent: "center" }}>
          {["R", "G", "B"].map((k) => <div key={k} style={{ width: 54, height: 240, borderRadius: 10, background: LIGHT[k], boxShadow: `0 0 30px ${LIGHT[k]}` }} />)}
        </div>
      </Appear></At>
      <At x={290} y={920}><Appear at={tScreen + 0.4} from="pop"><Text size={90} color={C.mint}>+ light</Text></Appear></At>
      <At x={790} y={650}><Appear at={tPaper - 0.2} from="right">
        <div style={{ width: 300, height: 380, borderRadius: 8, background: "#F4F1EA", boxShadow: "0 14px 40px #000a" }} />
      </Appear></At>
      <At x={790} y={920}><Appear at={tAway - 0.3} from="pop"><Text size={90} color={C.coral}>− light</Text></Appear></At>
      <Sfx name="pack/switch" at={tScreen} volume={0.3} />
      <Sfx name="pack/paper-slide" at={tPaper} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- white paper bounces R G B
const PaperBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tAll = at.word("all", 1, 1.4);
  return (
    <>
      <Headline>White paper bounces it all</Headline>
      <Paper rays={tween(t, 0.1, tAll, 0, 1)} />
      <At x={210} y={380}><Text size={46} color={C.ink}>white light</Text></At>
      <At x={CX} y={1130}><Appear at={tAll} from="up"><Text size={50} color={C.ink}>red + green + blue</Text></Appear></At>
      <Sfx name="pack/whoosh-short" at={0.3} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- each ink eats one
const InksBody: React.FC = () => {
  const at = useAt();
  const tFilter = at.word("filter", 1, 1.0);
  const rows: [string, string, number][] = [["C", "R", at.word("Cyan", 1, 2.4)], ["M", "G", at.word("Magenta", 1, 3.6)], ["Y", "B", at.word("Yellow", 1, 4.8)]];
  const names: Record<string, string> = { R: "red", G: "green", B: "blue" };
  return (
    <>
      <Headline>Each ink eats one</Headline>
      <At x={CX} y={420}><Appear at={tFilter - 0.2} from="pop"><Chip color={C.mint} size={50}>ink = a filter</Chip></Appear></At>
      {rows.map(([ink, ch, tt], i) => (
        <At key={ink} x={CX} y={600 + i * 190}><Appear at={tt - 0.2} from="left">
          <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
            <Cartridge ink={ink} w={90} />
            <Text size={58} color={C.ink}>eats</Text>
            <div style={{ width: 90, height: 90, borderRadius: 45, background: LIGHT[ch], boxShadow: `0 0 24px ${LIGHT[ch]}` }} />
            <Text size={58} color={LIGHT[ch]} style={{ width: 170, textAlign: "left" }}>{names[ch]}</Text>
          </div>
        </Appear></At>
      ))}
      {rows.map(([ink, , tt]) => <Sfx key={ink} name="pack/pop-bubble" at={tt} volume={0.3} />)}
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tNothing = at.word("nothing", 1, 1.4);
  return (
    <>
      <Headline>Nothing red in the box</Headline>
      <Cartridges y={640} w={130} />
      <At x={CX} y={1000}><Appear at={tNothing - 0.2} from="pop"><Text size={150} color={C.amber} glow>?</Text></Appear></At>
      <Sfx name="pack/suspense-sting" at={tNothing} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- magenta + yellow = red
const RedBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tM = at.word("magenta", 1, 0.5), tY = at.word("Yellow", 1, 2.4), tRed = at.word("red", 1, 5.6);
  const m = tween(t, tM - 0.1, tM + 0.5, 0, 1), y = tween(t, tY - 0.1, tY + 0.5, 0, 1);
  return (
    <>
      <Headline>Magenta + yellow</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tRed - 0.3, { zoom: 1 }], [tRed + 0.4, { zoom: 1.25, x: 620, y: 700 }], [at.dur, { zoom: 1.28, x: 620, y: 700 }]]}>
        <Paper layers={[["M", m], ["Y", y]]} glow={t > tRed - 0.2 ? "R" : undefined} />
      </Camera>
      <At x={CX} y={1130}><Appear at={tRed - 0.2} from="slam"><Chip color={LIGHT.R} text={C.ink} size={60}>red is left</Chip></Appear></At>
      <Sfx name="pack/click-soft" at={tM} volume={0.3} />
      <Sfx name="pack/click-soft-2" at={tY} volume={0.3} />
      <Sfx name="pack/ding" at={tRed} volume={0.32} />
    </>
  );
};

// ---------------------------------------------------------------- cyan + yellow = green
const GreenBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tGreen = at.word("green", 1, 3.6);
  const c = tween(t, 0.1, 0.7, 0, 1), y = tween(t, 0.5, 1.1, 0, 1);
  return (
    <>
      <Headline>Cyan + yellow</Headline>
      <Paper layers={[["C", c], ["Y", y]]} glow={t > tGreen - 0.2 ? "G" : undefined} />
      <At x={CX} y={1130}><Appear at={tGreen - 0.2} from="pop"><Chip color={LIGHT.G} size={56}>green is left</Chip></Appear></At>
      <Sfx name="pack/ding-short" at={tGreen} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- all three, and black ink
const BlackBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tAll = at.word("All", 1, 0.2), tMuddy = at.word("muddy", 1, 2.6), tBlack = at.word("black", 1, 5.4);
  const k = tween(t, tAll, tAll + 0.9, 0, 1);
  return (
    <>
      <Headline>All three</Headline>
      <Paper layers={[["C", k], ["M", k], ["Y", k]]} />
      <At x={CX} y={1015}><Appear at={tMuddy - 0.2} out={tBlack - 0.4} from="pop"><Chip color="#4A3B32" text={C.ink} size={46}>muddy dark</Chip></Appear></At>
      <At x={CX} y={560}><Appear at={tBlack - 0.4} from="drop"><Cartridge ink="K" w={130} /></Appear></At>
      <Sfx name="pack/thud-heavy" at={tBlack - 0.1} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tElse = at.word("everything", 1, 2.4);
  return (
    <>
      <Headline color={C.amber}>It takes away everything else</Headline>
      <At x={CX} y={720}>
        <div style={{ width: 420, height: 320, background: "#F4F1EA", borderRadius: 10, boxShadow: "0 14px 40px #000a", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Emoji char="🍎" size={230} />
        </div>
      </At>
      <At x={CX} y={1050}><Appear at={tElse - 0.3} from="up"><Text size={54} color={C.ink}>white − green − blue = <span style={{ color: LIGHT.R }}>red</span></Text></Appear></At>
      <Sfx name="pack/notify-idea" at={0.2} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA: out of yellow
const CtaBody: React.FC = () => {
  const at = useAt();
  const tOut = at.word("yellow", 1, 1.6), tWhich = at.word("which", 1, 4.0);
  return (
    <>
      <Shake at={tOut}><Cartridges y={560} w={120} emptyY={useT() > tOut - 0.2} /></Shake>
      <At x={CX} y={900}><Appear at={tWhich - 1.4} from="up">
        <div style={{ display: "flex", gap: 30 }}>
          {["R", "G", "B"].map((k) => <div key={k} style={{ width: 120, height: 120, borderRadius: 60, background: LIGHT[k], boxShadow: `0 0 26px ${LIGHT[k]}` }} />)}
        </div>
      </Appear></At>
      <At x={CX} y={1090}><Appear at={tWhich - 0.2} from="pop"><Text size={54} color={C.amber}>which one still prints?</Text></Appear></At>
      <Sfx name="pack/wrong" at={tOut} volume={0.2} />
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="paper"><PaperBody /></Span>
    <Span from="inks"><InksBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="red"><RedBody /></Span>
    <Span from="green"><GreenBody /></Span>
    <Span from="black"><BlackBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
