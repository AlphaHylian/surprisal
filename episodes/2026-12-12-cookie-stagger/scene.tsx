// "Cut your cookies like this and get 6 more"
// versus hook (rows 36 vs staggered 42) -> rule out: the gaps look tiny -> 40 cm dough, 6 cm cutter
// -> rows: 36, corners are scrap -> re-hook: no 7th across, where do 6 more come from? -> shift every 2nd row
// -> rows 5.2 cm apart, 13% closer -> 7 rows of 6 = 42 -> scrap 21% -> 9%, wins 19 in 20 -> densest packing, 1942
// -> subscribe if you always cut in rows
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const DOUGH = "#C98B4A";
const COOKIE = "#F4C27A";

type DoughProps = {
  cx: number; cy: number; px: number;     // centre and pixels per cm (dough is 40 cm)
  shift?: number; squeeze?: number;       // 0..1: every 2nd row shifted half a cookie; rows pulled to 5.2 cm
  seventh?: number;                       // 0..1 opacity of the 7th row
  n?: number;                             // cookies shown (row by row)
  grid?: number; scrap?: number;          // 0..1: square cells; coral scrap tint
  ghost?: number;                         // 0..1: a 7th cookie that doesn't fit across
};
const Dough: React.FC<DoughProps> = ({ cx, cy, px, shift = 0, squeeze = 0, seventh = 0, n = 99, grid = 0, scrap = 0, ghost = 0 }) => {
  const S = 40 * px, x0 = cx - S / 2, y0 = cy - S / 2;
  const rowGap = 6 - squeeze * (6 - 6 * Math.sqrt(3) / 2);
  const cookies: React.ReactNode[] = [];
  let k = 0;
  for (let j = 0; j < 7; j++) {
    for (let i = 0; i < 6; i++) {
      const idx = k++;
      if (j === 6 && seventh <= 0) continue;
      if (j < 6 && idx >= n) continue;
      const x = x0 + (3 + i * 6 + (j % 2) * 3 * shift) * px;
      const y = y0 + (3 + j * rowGap) * px;
      const r = 3 * px - 1.5;
      cookies.push(<div key={idx} style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r,
        background: COOKIE, border: `${Math.max(2, px * 0.25)}px solid #E0A458`, opacity: j === 6 ? seventh : 1,
        boxShadow: "inset 0 -4px 0 #D79A52" }} />);
    }
  }
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: x0, top: y0, width: S, height: S, borderRadius: 10, background: DOUGH,
        boxShadow: `0 0 0 4px #A86E36, 0 10px 40px #0008` }} />
      <div style={{ position: "absolute", left: x0, top: y0, width: S, height: S, borderRadius: 10, background: C.coral, opacity: scrap * 0.85 }} />
      {grid > 0 && Array.from({ length: 7 }, (_, i) => (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: x0 + i * 6 * px - 1.5, top: y0, width: 3, height: 36 * px, background: C.ink, opacity: grid * 0.8 }} />
          <div style={{ position: "absolute", left: x0, top: y0 + i * 6 * px - 1.5, width: 36 * px, height: 3, background: C.ink, opacity: grid * 0.8 }} />
        </React.Fragment>
      ))}
      {cookies}
      {ghost > 0 && (() => { const r = 3 * px; const x = x0 + 39 * px, y = y0 + 3 * px; return (
        <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, border: `6px dashed ${C.coral}`, opacity: ghost }} />); })()}
    </div>
  );
};

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tSix = at.word("6", 1, 2.0);
  return (
    <>
      <Riser to={tSix} volume={0.45} />
      <HookText y={250} size={84}>{"Rows: 36\nvs staggered: **42**"}</HookText>
      <Camera keys={[[0, { zoom: 1 }], [at.dur, { zoom: 1.05 }]]}>
        <Dough cx={275} cy={690} px={10} />
        <Dough cx={765} cy={690} px={10} shift={1} squeeze={1} seventh={1} />
        <At x={275} y={960}><Text size={64} font={F.bold} color={C.ink}>36</Text></At>
        <Punch at={tSix}><At x={765} y={960}><Text size={64} font={F.bold} color={C.amber} glow>{t > tSix ? "42" : "42"}</Text></At></Punch>
      </Camera>
      <Sfx name="pack/ding" at={tSix} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- the gaps look tiny
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tGaps = at.word("gaps", 1, 1.6), tArent = at.word("aren't", 1, 3.4);
  return (
    <>
      <Headline>Same dough, same cutter</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tGaps, { zoom: 1 }], [tGaps + 0.8, { zoom: 1.45, x: 540, y: 740 }]]}>
        <Dough cx={CX} cy={740} px={16} scrap={tGaps > 0 ? 0 : 0} />
      </Camera>
      <Shake at={tArent}><At x={CX} y={1110}><Appear at={tArent - 0.2} from="slam"><Chip color={C.coral} size={54}>not tiny</Chip></Appear></At></Shake>
      <Sfx name="pack/whoosh-short" at={tGaps} volume={0.3} />
      <Sfx name="pack/wrong" at={tArent} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- 40 cm dough, 6 cm cutter
const ContextBody: React.FC = () => {
  const at = useAt();
  const t40 = at.word("40", 1, 1.0), tCutter = at.word("cutter", 1, 2.4);
  return (
    <>
      <Headline>Your dough</Headline>
      <Dough cx={CX} cy={720} px={16} n={0} />
      <At x={CX} y={1060}><Appear at={t40 - 0.2} from="up"><Text size={56} font={F.bold} color={C.ink}>40 cm</Text></Appear></At>
      <At x={CX} y={720}><Appear at={tCutter - 0.2} from="drop">
        <div style={{ width: 96, height: 96, borderRadius: 48, border: `8px solid ${C.ink}`, boxShadow: `0 0 24px ${C.ink}88` }} />
      </Appear></At>
      <At x={CX} y={850}><Appear at={tCutter} from="pop"><Chip color={C.mint} size={48}>cutter: 6 cm</Chip></Appear></At>
      <Sfx name="pack/click-soft" at={tCutter} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- rows: 36, corners are scrap
const RowsBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t36 = at.word("36", 1, 2.6), tSquare = at.word("square", 1, 4.6), tScrap = at.word("scrap", 1, 6.6);
  const n = Math.floor(tween(t, 0.1, t36, 0, 36, (x) => x));
  return (
    <>
      <Headline>Straight rows</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tSquare - 0.2, { zoom: 1 }], [tSquare + 0.6, { zoom: 1.35, x: 460, y: 640 }], [tScrap + 1.2, { zoom: 1.35, x: 460, y: 640 }], [at.dur, { zoom: 1.2, x: 500, y: 680 }]]}>
        <Dough cx={CX} cy={720} px={16} n={n} grid={tween(useT(), tSquare - 0.3, tSquare + 0.2, 0, 1)} scrap={tween(useT(), tScrap - 0.2, tScrap + 0.3, 0, 1)} />
      </Camera>
      <Punch at={t36}><At x={CX} y={1110}><Appear at={t36 - 0.3} from="pop"><Chip color={C.ink} text={C.bg} size={60}>6 × 6 = 36</Chip></Appear></At></Punch>
      <Sfx name="pack/counting-digital" at={0.2} volume={0.18} dur={Math.max(0.4, t36 - 0.3)} />
      <Sfx name="pack/ding" at={t36} volume={0.3} />
      <Sfx name="pack/wrong" at={tScrap} volume={0.2} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tSeventh = at.word("seventh", 1, 1.0), tSix = at.word("6", 1, 2.6), tRows = at.word("rows", 1, 4.4);
  return (
    <>
      <Headline>Where do 6 more come from?</Headline>
      <Shake at={tSeventh + 0.2}><Dough cx={CX} cy={720} px={16} ghost={tween(t, tSeventh - 0.2, tSeventh + 0.1, 0, 1) * (t < tSix ? 1 : 0.4)} /></Shake>
      <At x={CX} y={1110}><Appear at={tSix - 0.2} out={tRows - 0.2} from="pop"><Text size={140} color={C.amber} glow>?</Text></Appear></At>
      <At x={CX} y={1110}><Appear at={tRows - 0.1} from="slam"><Chip color={C.amber} size={60}>the rows</Chip></Appear></At>
      <Sfx name="pack/wrong" at={tSeventh + 0.2} volume={0.22} />
      <Sfx name="pack/suspense-sting" at={tSix} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- shift every second row
const ShiftBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tShift = at.word("Shift", 1, 0.3), tDrops = at.word("drops", 1, 3.6);
  const shift = tween(t, tShift + 0.2, tShift + 1.4, 0, 1);
  const squeeze = tween(t, tDrops - 0.1, tDrops + 0.8, 0, 1);
  return (
    <>
      <Headline>Shift every 2nd row</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tDrops - 0.3, { zoom: 1 }], [tDrops + 0.6, { zoom: 1.3, x: 480, y: 640 }], [at.dur, { zoom: 1.33, x: 480, y: 640 }]]}>
        <Dough cx={CX} cy={720} px={16} shift={shift} squeeze={squeeze} />
      </Camera>
      <At x={CX} y={1110}><Appear at={tShift + 0.3} from="pop"><Chip color={C.mint} size={50}>half a cookie over</Chip></Appear></At>
      <Sfx name="pack/paper-slide" at={tShift + 0.2} volume={0.3} />
      <Sfx name="pack/click-soft-2" at={tDrops + 0.6} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- 5.2 cm instead of 6
const Measure: React.FC<{ x: number; y1: number; y2: number; label: string; color: string; t0: number }> = ({ x, y1, y2, label, color, t0 }) => (
  <Appear at={t0} from="fade">
    <div style={{ position: "absolute", left: x - 3, top: y1, width: 6, height: y2 - y1, background: color, boxShadow: `0 0 12px ${color}` }} />
    <div style={{ position: "absolute", left: x - 20, top: y1 - 3, width: 40, height: 6, background: color }} />
    <div style={{ position: "absolute", left: x - 20, top: y2 - 3, width: 40, height: 6, background: color }} />
    <div style={{ position: "absolute", left: x + 26, top: (y1 + y2) / 2 - 34, fontFamily: F.bold, fontSize: 52, color }}>{label}</div>
  </Appear>
);
const CloserBody: React.FC = () => {
  const at = useAt();
  const t52 = at.word("5.2", 1, 1.6), tSix = at.word("6", 1, 3.0), t13 = at.word("13%", 1, 4.4);
  // two side-by-side mini doughs, 12 px/cm; left: rows, right: staggered
  const px = 12, yTop = 420;
  return (
    <>
      <Headline>Rows sit closer</Headline>
      <Dough cx={290} cy={yTop + 240} px={px} />
      <Dough cx={790} cy={yTop + 240} px={px} shift={1} squeeze={1} />
      <Measure x={290 - 240 + 3 * px} y1={yTop + 3 * px} y2={yTop + 9 * px} label="" color={C.coral} t0={tSix - 0.3} />
      <Measure x={790 - 240 + 3 * px} y1={yTop + 3 * px} y2={yTop + (3 + 6 * Math.sqrt(3) / 2) * px} label="" color={C.mint} t0={t52 - 0.3} />
      <At x={290} y={790}><Appear at={tSix - 0.3} from="up"><Text size={64} font={F.bold} color={C.coral}>6 cm</Text></Appear></At>
      <At x={790} y={790}><Appear at={t52 - 0.3} from="up"><Text size={64} font={F.bold} color={C.mint}>5.2 cm</Text></Appear></At>
      <Punch at={t13}><At x={CX} y={1060}><Appear at={t13 - 0.3} from="slam"><Chip color={C.amber} size={60}>13% closer</Chip></Appear></At></Punch>
      <Sfx name="pack/ding-short" at={t52} volume={0.3} />
      <Sfx name="pack/ding" at={t13} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 7 rows, 42
const SevenBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t7 = at.word("7", 1, 1.4), t42 = at.word("42", 1, 4.0);
  return (
    <>
      <Headline>7 rows instead of 6</Headline>
      <Dough cx={CX} cy={720} px={16} shift={1} squeeze={1} seventh={tween(t, t7 - 0.1, t7 + 0.4, 0, 1)} />
      <At x={CX} y={1110}><Appear at={t7 + 0.4} from="up">
        <Counter from={36} to={42} t0={t7 + 0.5} t1={t42} size={88} color={C.amber} suffix=" cookies" />
      </Appear></At>
      <Sfx name="pack/pop" at={t7} volume={0.3} />
      <Sfx name="pack/kaching" at={t42} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- scrap 21 -> 9, 19 in 20
const ScrapBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t9 = at.word("9%", 1, 1.8), t19 = at.word("19", 1, 4.6);
  const bar = (w: number, c: string) => <div style={{ width: w, height: 80, borderRadius: 16, background: c, boxShadow: `0 0 18px ${c}55` }} />;
  return (
    <>
      <Headline>Less scrap</Headline>
      <div style={{ position: "absolute", left: 130, top: 430 }}>
        <Text size={50} color={C.coral} style={{ textAlign: "left" }}>straight rows: 21% scrap</Text>
        <div style={{ marginTop: 12 }}>{bar(tween(t, 0.1, 0.8, 0, 21 * 30), C.coral)}</div>
        <Text size={50} color={C.mint} style={{ marginTop: 44, textAlign: "left", opacity: t > t9 - 0.6 ? 1 : 0 }}>staggered: 9%</Text>
        <div style={{ marginTop: 12 }}>{bar(tween(t, t9 - 0.6, t9, 0, 9 * 30), C.mint)}</div>
      </div>
      <Punch at={t19}><At x={CX} y={1000}><Appear at={t19 - 0.4} from="slam"><Chip color={C.amber} size={58}>wins on 19 in 20 dough sizes</Chip></Appear></At></Punch>
      <Sfx name="pack/whoosh-tiny" at={t9 - 0.6} volume={0.3} />
      <Sfx name="pack/ding" at={t19} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t1942 = at.word("1942", 1, 2.6);
  return (
    <>
      <Headline color={C.amber}>No tighter way to pack circles</Headline>
      <Camera keys={[[0, { zoom: 1.08 }], [at.dur, { zoom: 1 }]]}>
        <Dough cx={CX} cy={700} px={14} shift={1} squeeze={1} seventh={1} />
      </Camera>
      <Punch at={t1942}><At x={CX} y={1040}><Appear at={t1942 - 0.3} from="slam"><Chip color={C.mint} size={60}>proved: 1942</Chip></Appear></At></Punch>
      <Sfx name="pack/notify-idea" at={0.2} volume={0.3} />
      <Sfx name="pack/ding" at={t1942} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tRows = at.word("rows", 1, 2.0);
  return (
    <>
      <Dough cx={CX} cy={660} px={14} />
      <At x={CX} y={1060}><Appear at={tRows - 0.4} from="pop"><Text size={52} color={C.muted}>straight rows?</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="rows"><RowsBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="shift"><ShiftBody /></Span>
    <Span from="closer"><CloserBody /></Span>
    <Span from="seven"><SevenBody /></Span>
    <Span from="scrap"><ScrapBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
