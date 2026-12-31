// "Midnight on TV or a stream? One is 34 seconds late"
// versus hook -> not your Wi-Fi -> 6 s files -> start 3 files back = 18 s -> antenna: no files -> 19 s vs 53 s
// -> re-hook -> phone asks a time server -> round trip, add half -> worst case 40 ms -> payoff -> CTA subscribe
import React from "react";
import { Appear, Arrow, At, C, Chip, Counter, Emoji, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;

/** A TV screen with something on it and a label under it. */
const Screen: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string; label?: string; children?: React.ReactNode }> =
  ({ x, y, w = 430, h = 300, color = C.ink, label, children }) => (<>
    <At x={x} y={y}><div style={{ width: w, height: h, borderRadius: 28, border: `9px solid ${color}`, background: C.panel, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div></At>
    {label ? <At x={x} y={y + h / 2 + 55}><Text size={56} color={color}>{label}</Text></At> : null}
  </>);

/** Expanding firework burst. */
const Burst: React.FC<{ x: number; y: number; t0?: number; r?: number; color?: string }> = ({ x, y, t0 = 0, r = 130, color = C.amber }) => {
  const t = useT();
  const p = t < t0 ? 0 : 0.45 + 0.55 * (((t - t0) * 0.9) % 1);
  return p === 0 ? null : (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 1.25 - p }}>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return <line key={i} x1={x + Math.cos(a) * r * p * 0.55} y1={y + Math.sin(a) * r * p * 0.55} x2={x + Math.cos(a) * r * p} y2={y + Math.sin(a) * r * p} stroke={i % 2 ? color : C.mint} strokeWidth={9} strokeLinecap="round" />;
      })}
    </svg>
  );
};

const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tL = at.word("late", 1, 2.4);
  return (<>
    <Riser to={tL} volume={0.45} />
    <HookText y={280} size={86}>{"Midnight: TV or stream?\n**One is 34 s late**"}</HookText>
    <Punch at={tL}>
      <Screen x={290} y={690} color={C.mint} label="TV antenna"><Text size={110} color={C.amber}>0:00</Text></Screen>
      <Burst x={290} y={500} r={120} />
      <Screen x={790} y={690} color={C.coral} label="stream"><Text size={110} color={C.coral}>{`0:${34 - Math.floor(t)}`}</Text></Screen>
      <At x={CX} y={1040}><Appear at={tL - 0.1} from="slam"><Chip size={72} color={C.coral}>34 seconds apart</Chip></Appear></At>
    </Punch>
  </>);
};

const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tF = at.word("faster", 1, 1.5), tB = at.word("built", 1, 3.4);
  return (<>
    <Headline>It's not your Wi-Fi</Headline>
    <At x={CX} y={560}><Appear from="pop"><Icon name="Wifi" size={330} color={C.mint} /></Appear></At>
    <Shake at={tF}><At x={CX} y={840}><Appear at={tF - 0.1} from="up"><Text size={66} color={C.coral}>faster line: still late</Text></Appear></At></Shake>
    <At x={CX} y={1010}><Appear at={tB - 0.1} from="slam"><Chip size={76}>the wait is built in</Chip></Appear></At>
  </>);
};

/** One 6-second video file. */
const Seg: React.FC<{ x: number; y: number; n: number; fill?: number; color?: string; w?: number }> = ({ x, y, n, fill = 1, color = C.mint, w = 150 }) => (
  <At x={x} y={y}>
    <div style={{ width: w, height: 170, borderRadius: 20, border: `5px solid ${fill >= 1 ? color : C.muted}`, background: C.panel, position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: `${color}44` }} />
      <Text size={56} color={fill >= 1 ? C.ink : C.muted}>{n}</Text>
    </div>
  </At>
);

const ChunksBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tC = at.word("cut", 1, 1.6), t6 = at.word("6", 1, 3.4);
  const gap = tween(t, tC, tC + 0.4, 0, 1);
  return (<>
    <Headline>A stream is a pile of files</Headline>
    <At x={CX} y={460}><Appear from="pop"><Icon name="Video" size={190} color={C.amber} /></Appear></At>
    {[0, 1, 2, 3, 4].map((i) => <Seg key={i} x={CX + (i - 2) * (148 + gap * 40)} y={740} n={i + 1} />)}
    <At x={CX} y={960}><Appear at={t6 - 0.1} from="slam"><Text size={92} color={C.amber}>6 seconds each</Text></Appear></At>
    <Sfx name="pack/paper-rip" at={tC} volume={0.35} />
  </>);
};

const WaitBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tF = at.word("finished", 1, 2), tP = at.word("player", 1, 3), t3 = at.word("3", 1, 3.8), tH = at.word("hiccup", 1, 5), t18 = at.word("18", 1, 7);
  const X = (i: number) => 165 + i * 188;
  return (<>
    <Headline>{t < tP - 0.2 ? "Finish first, then send" : "Start 3 files back"}</Headline>
    {[0, 1, 2, 3].map((i) => <Seg key={i} x={X(i)} y={560} n={i + 1} color={t > t3 && i > 0 ? C.amber : C.mint} />)}
    <Seg x={X(4)} y={560} n={5} fill={tween(t, 0.2, t18 + 3, 0.05, 0.9, (x) => x)} color={C.coral} />
    <At x={X(4)} y={700}><Appear at={0.4} from="fade"><Text size={42} color={C.coral}>filming</Text></Appear></At>
    <At x={X(4)} y={405}><Appear at={tF - 0.1} out={tP} from="pop"><Icon name="Lock" size={80} color={C.coral} /></Appear></At>
    <At x={X(1) - 75} y={735}><Appear at={t3 - 0.1} from="up"><Icon name="CirclePlay" size={110} color={C.amber} /></Appear></At>
    <At x={X(1) - 75} y={835}><Appear at={t3 + 0.1} from="fade"><Text size={50} color={C.amber}>you</Text></Appear></At>
    <At x={690} y={835}><Appear at={tH - 0.1} out={t18 - 0.4} from="right"><Text size={56} color={C.muted}>spare video, just in case</Text></Appear></At>
    <Punch at={t18}><At x={CX} y={1030}><Appear at={t18 - 0.1} from="slam"><Text size={120} color={C.amber}>3 x 6 = 18 s</Text></Appear></At></Punch>
  </>);
};

const AntennaBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t1 = at.word("100", 1, 2.6), tT = at.word("third", 1, 3.8);
  return (<>
    <Headline>An antenna has no files</Headline>
    <At x={210} y={640}><Appear from="pop"><Icon name="RadioTower" size={260} color={C.mint} /></Appear></At>
    <At x={870} y={640}><Appear from="pop"><Icon name="Tv" size={220} color={C.ink} /></Appear></At>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      {[0, 1, 2, 3].map((i) => { const p = (t * 0.9 + i / 4) % 1; const x = 340 + p * 390; return <path key={i} d={`M ${x} 560 Q ${x + 45} 640 ${x} 720`} fill="none" stroke={C.mint} strokeWidth={9} strokeLinecap="round" opacity={Math.sin(p * Math.PI)} />; })}
    </svg>
    <At x={CX} y={850}><Appear at={t1 - 0.1} from="up"><Text size={72} color={C.ink}>100 km</Text></Appear></At>
    <At x={CX} y={1000}><Appear at={tT - 0.1} from="slam"><Text size={120} color={C.amber}>0.33 ms</Text></Appear></At>
  </>);
};

const MeasuredBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t19 = at.word("19", 1, 3), t53 = at.word("53", 1, 6);
  const row = (y: number, label: string, v: number, t0: number, c: string) => {
    const k = tween(t, t0 - 0.3, t0 + 0.4, 0, v);
    return (<>
      <At x={CX} y={y - 85} style={{ width: 880 }}><Text size={58} color={C.ink}>{label}</Text></At>
      <div style={{ position: "absolute", left: 100, top: y - 40, width: k * 12.4, height: 100, borderRadius: 20, background: c }} />
      {k > 1 ? <At x={100 + k * 12.4 + 110} y={y + 10}><Text size={84} color={c}>{Math.round(k)} s</Text></At> : null}
    </>);
  };
  return (<>
    <Headline>Seconds behind the field</Headline>
    <At x={CX} y={420}><Appear from="pop"><Emoji char="🏈" size={110} /></Appear></At>
    {row(620, "antenna", 19, t19, C.mint)}
    {row(870, "YouTube TV", 53, t53, C.coral)}
    <At x={CX} y={1070}><Appear at={t53 + 0.4} from="fade"><Text size={46} color={C.muted}>Super Bowl 2026, Stats Perform</Text></Appear></At>
  </>);
};

const RehookBody: React.FC = () => {
  const at = useAt();
  const tW = at.word("What", 1, 1.6);
  return (<>
    <Headline>Even TV is late</Headline>
    <Screen x={290} y={570} color={C.muted} label="19 s"><Icon name="Tv" size={150} color={C.muted} /></Screen>
    <Screen x={790} y={570} color={C.muted} label="53 s"><Icon name="Wifi" size={150} color={C.muted} /></Screen>
    <Shake at={tW}><At x={CX} y={980}><Appear at={tW - 0.05} from="slam"><Text size={92} color={C.amber}>So count with what?</Text></Appear></At></Shake>
    <Sfx name="pack/suspense-sting" at={tW} volume={0.25} />
  </>);
};

const PhoneBody: React.FC = () => {
  const at = useAt();
  const tA = at.word("asks", 1, 1), tE = at.word("exact", 1, 2.4);
  return (<>
    <Headline>Your phone asks</Headline>
    <At x={230} y={650}><Appear from="pop"><Icon name="Smartphone" size={300} color={C.amber} /></Appear></At>
    <At x={850} y={650}><Appear at={tA - 0.1} from="pop"><Icon name="Server" size={260} color={C.mint} /></Appear></At>
    <Arrow x1={380} y1={560} x2={690} y2={560} t0={tA} t1={tA + 0.5} bend={90} />
    <At x={CX} y={400}><Appear at={tA + 0.1} from="up"><Text size={60} color={C.amber}>what time is it?</Text></Appear></At>
    <Arrow x1={700} y1={760} x2={400} y2={760} t0={tE} t1={tE + 0.5} bend={-90} color={C.mint} />
    <At x={CX} y={940}><Appear at={tE} from="up"><Text size={84} color={C.mint}>23:59:50.000</Text></Appear></At>
    <At x={850} y={840}><Appear at={tA + 0.2} from="fade"><Text size={46} color={C.muted}>time server</Text></Appear></At>
  </>);
};

const HalfBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tR = at.word("round", 1, 3), t80 = at.word("80", 1, 4), tH = at.word("half", 1, 5.6);
  const p = tween(t, 0.3, t80, 0, 2, (x) => x);
  const x = p < 1 ? 250 + p * 580 : 830 - (p - 1) * 580;
  return (<>
    <Headline>{t < tH - 0.4 ? "Time the round trip" : "Then add half"}</Headline>
    <At x={150} y={520}><Icon name="Smartphone" size={190} color={C.amber} /></At>
    <At x={930} y={520}><Icon name="Server" size={170} color={C.mint} /></At>
    <div style={{ position: "absolute", left: 250, top: 516, width: 580, height: 8, borderRadius: 4, background: C.dim }} />
    <At x={x} y={520}><div style={{ width: 54, height: 54, borderRadius: "50%", background: p < 1 ? C.amber : C.mint }} /></At>
    <At x={CX} y={740}><Appear at={tR - 0.1} from="pop"><Counter from={0} to={80} t0={tR} t1={t80 + 0.1} size={130} color={C.ink} suffix=" ms" /></Appear></At>
    <Punch at={tH}><At x={CX} y={980}><Appear at={tH - 0.1} from="slam"><Text size={92} color={C.amber}>server time + 40 ms</Text></Appear></At></Punch>
  </>);
};

const WorstBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tS = at.word("side", 1, 2), t40 = at.word("40", 1, 3);
  const s = tween(t, 0.7, tS + 0.2, 0.5, 1);
  return (<>
    <Headline>The worst case</Headline>
    <div style={{ position: "absolute", left: 100, top: 520, width: 880, height: 150, borderRadius: 30, overflow: "hidden", display: "flex", background: C.dim }}>
      <div style={{ width: `${s * 100}%`, background: C.amber }} />
      <div style={{ flex: 1, background: C.mint }} />
    </div>
    <At x={CX} y={450}><Text size={58} color={C.muted}>80 ms: there vs back</Text></At>
    <At x={CX} y={740}><Appear at={tS} from="up"><Text size={56} color={C.amber}>all on one side</Text></Appear></At>
    <Punch at={t40}><At x={CX} y={950}><Appear at={t40 - 0.1} from="slam"><Text size={124} color={C.amber}>off by 40 ms</Text></Appear></At></Punch>
    <At x={CX} y={1075}><Appear at={t40 + 0.4} from="fade"><Text size={50} color={C.muted}>not 34 seconds</Text></Appear></At>
  </>);
};

const PayoffBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tC = at.word("clock", 1, 1.6), tS = at.word("stream", 1, 2.8);
  const n = Math.max(0, 3 - Math.floor(t / Math.max(0.2, (tC + 0.3) / 3)));
  return (<>
    <Headline>Count from your phone</Headline>
    <At x={320} y={680}><div style={{ width: 380, height: 640, borderRadius: 56, border: `10px solid ${C.amber}`, background: C.panel, display: "flex", alignItems: "center", justifyContent: "center" }}><Text size={n ? 230 : 120} color={C.amber}>{n ? n : "0:00"}</Text></div></At>
    {n === 0 ? <Burst x={320} y={530} t0={tC} r={150} /> : null}
    <Appear at={tS - 0.2} from="right"><Screen x={800} y={680} w={380} h={270} color={C.coral} label="stream"><Text size={100} color={C.coral}>0:34</Text></Screen></Appear>
    <Sfx name="pack/correct" at={tC + 0.3} volume={0.3} />
  </>);
};

const CtaBody: React.FC = () => {
  const at = useAt();
  const tN = at.word("neighbors", 1, 1);
  return (<>
    <Screen x={290} y={690} color={C.mint} label="neighbors"><Text size={110} color={C.amber}>0:00</Text></Screen>
    <Burst x={290} y={490} r={130} t0={tN} />
    <Screen x={790} y={690} color={C.coral} label="you"><Text size={110} color={C.coral}>0:34</Text></Screen>
    <At x={CX} y={290}><Text size={72} color={C.muted}>who cheers first?</Text></At>
  </>);
};

const Scene: React.FC = () => (<>
  <Span from="hook"><HookBody /></Span>
  <Span from="ruleout"><RuleoutBody /></Span>
  <Span from="chunks"><ChunksBody /></Span>
  <Span from="wait"><WaitBody /></Span>
  <Span from="antenna"><AntennaBody /></Span>
  <Span from="measured"><MeasuredBody /></Span>
  <Span from="rehook"><RehookBody /></Span>
  <Span from="phone"><PhoneBody /></Span>
  <Span from="half"><HalfBody /></Span>
  <Span from="worst"><WorstBody /></Span>
  <Span from="payoff"><PayoffBody /></Span>
  <Span from="cta"><CtaBody /></Span>
</>);
export default Scene;
