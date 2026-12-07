// "Why a 25 MB email limit rejects your 20 MB file": Base64 in email.
// claim hook -> room to spare, nothing added -> 64 safe characters -> 6 bits vs 8 -> 3 bytes = 4 pieces of 6
// -> Hi! = SGkh -> a third bigger -> re-hook: one more tax -> line breaks: 37% -> 27 > 25, max 18 -> CTA 16 characters
import React from "react";
import { Appear, Arrow, At, C, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const BYTES = ["01001000", "01101001", "00100001"]; // H i !
const SIX = ["010010", "000110", "100100", "100001"]; // S G k h (verify.py)
const BYTE_COL = [C.mint, C.amber, C.coral];

/** An attachment card: paperclip, name, size. */
const FileCard: React.FC<{ size: string; color?: string }> = ({ size, color = C.ink }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "24px 36px", borderRadius: 24, background: C.panel, border: `3px solid ${color}55` }}>
    <Icon name="Paperclip" size={80} color={C.mint} />
    <div style={{ display: "flex", flexDirection: "column" }}>
      <span style={{ fontFamily: F.mono, fontSize: 46, color: C.ink }}>holiday.mov</span>
      <span style={{ fontFamily: F.bold, fontSize: 56, color }}>{size}</span>
    </div>
  </div>
);

/** A size meter from 0 to 30 MB with a dashed 25 MB limit line; `fill` in MB. */
const Meter: React.FC<{ fill: number; color?: string; w?: number }> = ({ fill, color = C.mint, w = 860 }) => {
  const lim = (25 / 30) * w;
  return (
    <div style={{ position: "relative", width: w, height: 150 }}>
      <div style={{ position: "absolute", top: 50, width: w, height: 70, borderRadius: 18, background: C.dim, overflow: "hidden" }}>
        <div style={{ width: Math.min(w, (fill / 30) * w), height: "100%", background: color, boxShadow: `0 0 30px ${color}88` }} />
      </div>
      <div style={{ position: "absolute", left: lim - 3, top: 30, width: 0, height: 110, borderLeft: `6px dashed ${C.ink}` }} />
      <div style={{ position: "absolute", left: lim - 120, top: -30, width: 240, textAlign: "center", fontFamily: F.bold, fontSize: 44, color: C.ink }}>limit 25 MB</div>
    </div>
  );
};

const BitRow: React.FC<{ groups: string[]; colorOf: (k: number) => string; size?: number; gap?: number }> = ({ groups, colorOf, size = 50, gap = 26 }) => {
  let k = 0;
  return (
    <div style={{ display: "flex", gap }}>
      {groups.map((g, i) => (
        <div key={i} style={{ display: "flex", padding: "6px 10px", borderRadius: 12, background: `${C.ink}10` }}>
          {g.split("").map((b, j) => { const c = colorOf(k++); return <span key={j} style={{ fontFamily: F.mono, fontSize: size, color: c }}>{b}</span>; })}
        </div>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const fill = tween(t, 0.2, 1.6, 0, 27.4);
  const over = fill > 25;
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={270} size={104}>{"**20 MB** won't fit\nin **25 MB**"}</HookText>
      <At x={CX} y={620}><Appear at={0} from="up"><FileCard size="20 MB" /></Appear></At>
      <Shake at={1.5}><At x={CX} y={900}><Meter fill={fill} color={over ? C.coral : C.mint} /></At></Shake>
      <At x={CX} y={1080}><Appear at={1.5} from="slam"><Chip color={C.coral} size={52}>message too large</Chip></Appear></At>
      <Sfx name="pack/access-denied" at={1.5} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- room to spare, nothing added
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tAdded = at.word("added", 1, 1.8), tTravel = at.word("travel", 1, 3.4);
  return (
    <>
      <Headline>Room to spare</Headline>
      <At x={CX} y={520}><Appear at={0.05} from="fade"><Meter fill={20} /></Appear></At>
      <At x={CX} y={650}><Appear at={0.4} from="pop"><Chip color={C.mint} size={44}>5 MB free</Chip></Appear></At>
      <At x={CX} y={800}><Appear at={tAdded - 0.3} from="pop"><Text size={58} color={C.ink}>nothing added</Text></Appear></At>
      <At x={CX} y={980}><Appear at={tTravel - 0.4} from="slam">
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Icon name="Mail" size={120} color={C.amber} /><Text size={60} color={C.amber}>can't travel as is</Text>
        </div>
      </Appear></At>
      <Sfx name="pack/thud-heavy" at={tTravel - 0.3} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 64 safe characters
const ContextBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t64 = at.word("64", 1, 2.2);
  const shown = Math.floor(tween(t, t64 - 0.6, t64 + 1.6, 0, 64, (x) => x));
  return (
    <>
      <Headline>Email carries text</Headline>
      <At x={CX} y={700}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 92px)", gap: 10 }}>
          {ALPHA.split("").map((ch, i) => (
            <div key={i} style={{ width: 92, height: 72, borderRadius: 12, background: i < shown ? `${C.mint}30` : `${C.ink}08`,
              border: `2px solid ${i < shown ? C.mint : C.dim}`, display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: F.mono, fontSize: 46, color: i < shown ? C.ink : C.dim }}>{ch}</div>
          ))}
        </div>
      </At>
      <At x={CX} y={1100}><Appear at={t64 + 0.2} from="pop"><Chip color={C.amber} size={56}>64 characters</Chip></Appear></At>
      <Sfx name="pack/digits" at={t64 - 0.5} volume={0.2} dur={1.6} />
    </>
  );
};

// ---------------------------------------------------------------- 6 bits vs 8
const BitsBody: React.FC = () => {
  const at = useAt();
  const t6 = at.word("holds", 1, 2.2), t8 = at.word("byte", 1, 3.4);
  const boxes = (n: number, col: string) => (
    <div style={{ display: "flex", gap: 12 }}>{Array.from({ length: n }, (_, i) => (
      <div key={i} style={{ width: 70, height: 70, borderRadius: 12, background: col, boxShadow: `0 0 14px ${col}88` }} />))}</div>
  );
  return (
    <>
      <Headline>6 bits vs 8</Headline>
      <Punch at={0.5}><At x={CX} y={440}><Appear at={0.05} from="pop"><Text size={120} color={C.ink}>64 = 2<sup style={{ fontSize: 70 }}>6</sup></Text></Appear></At></Punch>
      <At x={CX} y={650}><Appear at={t6 - 0.3} from="left">
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}><Text size={50} color={C.mint} style={{ width: 230, textAlign: "right" }}>character</Text>{boxes(6, C.mint)}<div style={{ width: 164 }} /></div>
      </Appear></At>
      <At x={CX} y={830}><Appear at={t8 - 0.3} from="left">
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}><Text size={50} color={C.amber} style={{ width: 230, textAlign: "right" }}>your byte</Text>{boxes(8, C.amber)}</div>
      </Appear></At>
      <At x={CX} y={1040}><Appear at={t8 + 0.4} from="pop"><Text size={58} color={C.coral}>doesn't fit</Text></Appear></At>
      <Sfx name="pack/pop" at={t6} volume={0.3} />
      <Sfx name="pack/wrong" at={t8 + 0.4} volume={0.2} />
    </>
  );
};

// ---------------------------------------------------------------- 3 bytes -> 4 pieces of 6
const RegroupBody: React.FC = () => {
  const at = useAt();
  const t24 = at.word("24", 1, 1.2), tCut = at.word("cut", 1, 2.2);
  const col8 = (k: number) => BYTE_COL[Math.floor(k / 8)];
  return (
    <>
      <Headline>3 bytes, 24 bits</Headline>
      <At x={CX} y={500}><Appear at={0.05} from="up"><BitRow groups={BYTES} colorOf={col8} size={52} /></Appear></At>
      <At x={CX} y={610}><Appear at={t24 - 0.2} from="pop"><Text size={48} color={C.muted}>3 × 8 = 24 bits</Text></Appear></At>
      <Arrow x1={CX} y1={680} x2={CX} y2={800} t0={tCut} t1={tCut + 0.3} color={C.mint} />
      <At x={CX} y={890}><Appear at={tCut + 0.2} from="pop"><BitRow groups={SIX} colorOf={col8} size={52} gap={22} /></Appear></At>
      <At x={CX} y={1010}><Appear at={tCut + 0.6} from="pop"><Text size={48} color={C.mint}>4 × 6 = 24 bits</Text></Appear></At>
      <Sfx name="pack/whoosh-mid" at={tCut} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- Hi! -> SGkh
const ExampleBody: React.FC = () => {
  const at = useAt();
  const tS = at.word("letters", 1, 2.4) + 0.3;
  const tile = (ch: string, col: string) => (
    <div style={{ width: 130, height: 130, borderRadius: 18, border: `4px solid ${col}`, background: `${col}22`, display: "flex", alignItems: "center",
      justifyContent: "center", fontFamily: F.mono, fontSize: 90, color: C.ink }}>{ch}</div>
  );
  return (
    <>
      <Headline>"Hi!" goes out as…</Headline>
      <At x={CX} y={500}><Appear at={0.05} from="up"><div style={{ display: "flex", gap: 20 }}>{["H", "i", "!"].map((c, i) => <div key={i}>{tile(c, BYTE_COL[i])}</div>)}</div></Appear></At>
      <At x={CX} y={660}><Appear at={0.4} from="fade"><Text size={40} color={C.muted} font={F.mono}>18 · 6 · 36 · 33</Text></Appear></At>
      <Arrow x1={CX} y1={710} x2={CX} y2={800} t0={tS - 0.5} t1={tS - 0.2} color={C.mint} />
      <Punch at={tS + 0.8}><At x={CX} y={900}><Appear at={tS - 0.2} from="pop"><div style={{ display: "flex", gap: 20 }}>{["S", "G", "k", "h"].map((c, i) => <div key={i}>{tile(c, C.amber)}</div>)}</div></Appear></At></Punch>
      <At x={CX} y={1075}><Appear at={tS + 0.8} from="pop"><Text size={50} color={C.amber}>3 letters in, 4 out</Text></Appear></At>
      <Sfx name="pack/digits-2" at={tS - 0.2} volume={0.25} dur={1.0} />
    </>
  );
};

// ---------------------------------------------------------------- a third bigger
const ThirdBody: React.FC = () => {
  const at = useAt();
  const tThird = at.word("third", 1, 3.0);
  return (
    <>
      <Headline>Every 3 bytes → 4</Headline>
      <At x={CX} y={480}><Appear at={0.05} from="pop"><div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 90, height: 90, borderRadius: 14, background: BYTE_COL[i] }} />)}
        <Text size={70} color={C.muted}>→</Text>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 90, height: 90, borderRadius: 14, background: C.amber }} />)}
      </div></Appear></At>
      <At x={CX} y={730}><Appear at={0.6} from="fade"><Counter from={20} to={26.7} t0={tThird - 1.0} t1={tThird} size={140} color={C.amber} decimals={1} suffix=" MB" /></Appear></At>
      <At x={CX} y={950}><Appear at={tThird - 0.2} from="slam"><Chip color={C.coral} size={60}>+33%</Chip></Appear></At>
      <Sfx name="pack/thud-heavy" at={tThird - 0.1} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tTax = at.word("tax", 1, 1.0);
  return (
    <>
      <Headline>One more tax</Headline>
      <Shake at={tTax}><At x={CX} y={700}><Appear at={0.05} from="drop"><Icon name="ReceiptText" size={340} color={C.coral} /></Appear></At></Shake>
      <Sfx name="pack/glitch" at={tTax} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- line breaks
const LINES = ["SGkhIFlvdXIgZmlsZSBpcyBhIHRoaXJk", "IGJpZ2dlciBiZWZvcmUgaXQgbGVhdmVz", "LiBBbmQgdGhlcmUncyBvbmUgbW9yZSB0", "YXggb24gdG9wIG9mIHRoYXQuIExpbmVz"];
const LinesBody: React.FC = () => {
  const at = useAt();
  const t76 = at.word("76", 1, 1.8), t2 = at.word("2", 1, 3.6), t37 = at.word("37%", 1, 5.2);
  return (
    <>
      <Headline>Line breaks</Headline>
      <At x={CX} y={560}><Appear at={0.05} from="up">
        <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "20px 26px", borderRadius: 18, background: `${C.ink}0d` }}>
          {LINES.map((l, i) => (
            <div key={i} style={{ fontFamily: F.mono, fontSize: 36, color: C.ink, whiteSpace: "nowrap" }}>{l}…
              <Appear at={t2 - 0.2 + i * 0.1} from="pop" style={{ display: "inline-block" }}><span style={{ color: C.coral, marginLeft: 10 }}>↵↵</span></Appear>
            </div>
          ))}
        </div>
      </Appear></At>
      <At x={CX} y={790}><Appear at={t76 - 0.3} from="pop"><Text size={50} color={C.muted}>76 characters a line, +2 per break</Text></Appear></At>
      <Punch at={t37}><At x={CX} y={980}><Counter from={33} to={37} t0={t37 - 0.8} t1={t37} size={150} color={C.amber} prefix="+" suffix="%" /></At></Punch>
      <Sfx name="pack/click" at={t2} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t27 = at.word("27", 1, 1.6), tOver = at.word("Over", 1, 2.4), t18 = at.word("biggest", 1, 3.6) + 0.5;
  const fill = t < t18 - 0.3 ? tween(t, 0.2, t27, 20, 27.4) : tween(t, t18 - 0.3, t18, 27.4, 18.3);
  const col = t < t18 - 0.3 ? (fill > 25 ? C.coral : C.mint) : C.amber;
  return (
    <>
      <Headline>20 leaves as 27</Headline>
      <At x={CX} y={480}><Appear at={0.05} from="pop"><Counter from={20} to={27.4} t0={0.2} t1={t27} size={130} color={col} decimals={1} suffix=" MB" /></Appear></At>
      <Shake at={tOver}><At x={CX} y={720}><Meter fill={fill} color={col} /></At></Shake>
      <At x={CX} y={900}><Appear at={tOver - 0.2} out={t18 - 0.5} from="slam"><Chip color={C.coral} size={56}>over the limit</Chip></Appear></At>
      <Punch at={t18}><At x={CX} y={930}><Appear at={t18 - 0.2} from="pop"><Chip color={C.amber} size={60}>biggest file: 18 MB</Chip></Appear></At></Punch>
      <Sfx name="pack/access-denied" at={tOver} volume={0.25} />
      <Sfx name="pack/correct" at={t18} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tBig = at.word("big", 1, 3.2);
  return (
    <>
      <Headline>Only 16 characters?</Headline>
      <At x={CX} y={560}><Appear at={0.1} from="up">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 92px)", gap: 10 }}>
          {"0123456789ABCDEF".split("").map((ch, i) => (
            <div key={i} style={{ width: 92, height: 80, borderRadius: 12, border: `2px solid ${C.mint}`, background: `${C.mint}22`, display: "flex",
              alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 48, color: C.ink }}>{ch}</div>
          ))}
        </div>
      </Appear></At>
      <At x={CX} y={900}><Appear at={tBig - 0.4} from="pop"><Text size={90} color={C.amber}>20 MB → ? MB</Text></Appear></At>
      <Sfx name="pack/message" at={0.2} volume={0.3} />
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="bits"><BitsBody /></Span>
    <Span from="regroup"><RegroupBody /></Span>
    <Span from="example"><ExampleBody /></Span>
    <Span from="third"><ThirdBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="lines"><LinesBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
