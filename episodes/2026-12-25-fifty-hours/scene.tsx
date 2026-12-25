// "Christmas Day lasts 50 hours"
// claim hook (24 h vs 50 h) -> rule out: your clock says 24 -> Christmas Island, +14 -> midnight rolls west 5/13/19
// -> Baker Island, 26 h later -> 26 + 24 = 50 -> re-hook: extra 2? -> Kiribati moved the line, 1995
// -> two Christmases via Samoa -> payoff -> CTA comment (3 dates at once)
import React from "react";
import { Appear, Arrow, At, C, Chip, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;

/** A tear-off calendar page. */
const Page: React.FC<{ d: string; m?: string; size?: number; color?: string }> = ({ d, m = "DEC", size = 260, color = C.coral }) => (
  <div style={{ width: size, borderRadius: size * 0.12, overflow: "hidden", background: C.ink, boxShadow: "0 24px 50px #0009" }}>
    <div style={{ background: color, height: size * 0.28, display: "flex", alignItems: "center", justifyContent: "center" }}><Text size={size * 0.17} color={C.bg}>{m}</Text></div>
    <div style={{ height: size * 0.66, display: "flex", alignItems: "center", justifyContent: "center" }}><Text size={size * 0.52} color={C.bg} style={{ textShadow: "none" }}>{d}</Text></div>
  </div>
);

/** A labelled duration bar; 50 h = 860 px. */
const Hours: React.FC<{ y: number; h: number; from?: number; color: string; label?: string; height?: number }> = ({ y, h, from = 0, color, label, height = 90 }) => (
  <div style={{ position: "absolute", left: 110 + from * 17.2, top: y - height / 2, width: Math.max(0, h * 17.2), height, borderRadius: 18, background: color, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
    {label ? <Text size={52} color={C.bg} style={{ textShadow: "none" }}>{label}</Text> : null}
  </div>
);

/** Places from east (first) to west (last), one row each; a row lights when midnight reaches it. */
const PLACES: [string, string, number][] = [["Christmas Island", "+14", 0], ["Tokyo", "+9", 5], ["Paris", "+1", 13], ["New York", "−5", 19], ["Baker Island", "−12", 26]];
const Ladder: React.FC<{ lit: number[]; y0?: number; days?: number }> = ({ lit, y0 = 420, days = 0 }) => {
  const t = useT();
  return <>{PLACES.map(([name, off, h], i) => {
    const on = t >= lit[i], y = y0 + i * 158;
    const w = on ? tween(t, lit[i], lit[i] + 0.4, 0, 24) : 0;
    return (<React.Fragment key={name}>
      <div style={{ position: "absolute", left: 110, top: y - 58, width: 860, display: "flex", justifyContent: "space-between", opacity: on ? 1 : 0.35 }}>
        <Text size={48} color={on ? C.ink : C.muted}>{name}</Text>
        <Text size={48} color={on ? C.amber : C.muted}>{on ? (h ? `${h} h later` : "starts") : off}</Text>
      </div>
      <Hours y={y + 30} h={50} color={C.dim} height={44} />
      <Hours y={y + 30} from={h} h={Math.max(w, days ? 24 : 0)} color={i === 0 || i === 4 ? C.amber : C.mint} height={44} />
    </React.Fragment>);
  })}</>;
};

const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t50 = at.word("50", 1, 1.2);
  return (<>
    <Riser to={t50} volume={0.45} />
    <HookText y={290} size={108}>{"Christmas Day\n= **50 hours**"}</HookText>
    <At x={CX} y={610}><Page d="25" size={290} /></At>
    <At x={225} y={812}><Text size={50} color={C.muted}>your day</Text></At>
    <Hours y={905} h={24} color={C.mint} label="24 h" />
    <Punch at={t50}><Hours y={1055} h={tween(t, 0, t50, 42, 50)} color={C.amber} label="50 h" height={110} /></Punch>
    <Sfx name="pack/ding" at={t50} volume={0.3} />
  </>);
};

const RuleoutBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t24 = at.word("24", 1, 1.6), tD = at.word("date", 1, 2.6), tT = at.word("two", 1, 4.4);
  const a = t * 60;
  return (<>
    <Headline>{t < tD - 0.2 ? "Your clock says 24" : "The date lives longer"}</Headline>
    <At x={CX} y={580}>
      <svg width={420} height={420}><circle cx={210} cy={210} r={195} fill={C.panel} stroke={C.ink} strokeWidth={10} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={210} y1={35} x2={210} y2={60} stroke={C.muted} strokeWidth={8} transform={`rotate(${i * 30} 210 210)`} />)}
        <line x1={210} y1={210} x2={210} y2={105} stroke={C.ink} strokeWidth={16} strokeLinecap="round" transform={`rotate(${a} 210 210)`} />
        <line x1={210} y1={210} x2={210} y2={60} stroke={C.amber} strokeWidth={10} strokeLinecap="round" transform={`rotate(${a * 12} 210 210)`} />
      </svg></At>
    <Hours y={910} h={tween(t, 0.6, t24 + 0.1, 0, 24)} color={C.mint} label={t > t24 ? "24 h" : undefined} />
    <Hours y={1040} h={tween(t, tD, tT + 0.4, 0, 50)} color={C.amber} label={t > tT ? "2 days +" : undefined} />
    <Sfx name="pack/clock-fast" at={0.1} dur={2} volume={0.25} />
  </>);
};

const StartBody: React.FC = () => {
  const at = useAt();
  const tP = at.word("Pacific", 1, 2.8), tC = at.word("Christmas", 1, 4.4), t14 = at.word("14", 1, 6.4);
  return (<>
    <Headline>Where it begins</Headline>
    <At x={250} y={520}><Appear from="pop"><Page d="25" size={230} /></Appear></At>
    <At x={720} y={520}><Appear at={tP - 0.1} from="pop"><Icon name="TreePalm" size={260} color={C.mint} /></Appear></At>
    <At x={CX} y={760}><Appear at={tC - 0.1} from="slam"><Text size={92} color={C.amber}>Christmas Island</Text></Appear></At>
    <At x={CX} y={860}><Appear at={tC + 0.5} from="fade"><Text size={52} color={C.muted}>Kiritimati, Kiribati</Text></Appear></At>
    <Punch at={t14}><At x={CX} y={1030}><Appear at={t14 - 0.1} from="pop"><Chip size={64}>London + 14 h</Chip></Appear></At></Punch>
    <Sfx name="pack/kids-yay" at={tC} dur={1.4} volume={0.16} />
  </>);
};

const WestBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const lit = [0, at.word("5", 1, 3), at.word("13", 1, 4.6), at.word("19", 1, 6), 0];
  const tB = at.word("Baker", 1, at.beat("baker") + 1), t26 = at.word("26", 1, at.beat("baker") + 6);
  lit[4] = t26;
  return (<>
    <Headline>{t < tB - 0.2 ? "Midnight rolls west" : "Last stop: Baker Island"}</Headline>
    <Ladder lit={lit} />
    {lit.slice(1).map((x, i) => <Sfx key={i} name="pack/ding-short" at={x} volume={0.25} />)}
  </>);
};

const SumBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t24 = at.word("24", 1, 2), a = at.word("26", 1, 2.8), b = at.word("24", 2, 3.6), s = at.word("50", 1, 4.4);
  return (<>
    <Headline>First start to last end</Headline>
    <At x={345} y={420}><Text size={50} color={C.mint}>crossing the planet</Text></At>
    <Hours y={510} h={tween(t, 0, 0.6, 0, 26)} color={C.mint} label="26 h" height={110} />
    <At x={770} y={610}><Appear at={t24 - 0.5} from="fade"><Text size={50} color={C.coral}>Baker's own day</Text></Appear></At>
    <Hours y={700} from={26} h={tween(t, t24 - 0.3, t24 + 0.3, 0, 24)} color={C.coral} label={t > t24 ? "24 h" : undefined} height={110} />
    <At x={CX} y={865}><div style={{ display: "flex", gap: 24 }}>
      <Appear at={a - 0.1} from="pop"><Text size={90} color={C.mint}>26</Text></Appear>
      <Appear at={b - 0.3} from="pop"><Text size={90}>+</Text></Appear>
      <Appear at={b - 0.1} from="pop"><Text size={90} color={C.coral}>24</Text></Appear></div></At>
    <Punch at={s}><At x={CX} y={1040}><Appear at={s - 0.1} from="slam"><Text size={170} color={C.amber} glow>50 hours</Text></Appear></At></Punch>
    <Sfx name="pack/boom-short" hit={s} volume={0.35} />
  </>);
};

const RehookBody: React.FC = () => {
  const at = useAt();
  const t48 = at.word("48", 1, 2), t2 = at.word("2", 1, 3.6);
  return (<>
    <Headline>Shouldn't it be 48?</Headline>
    <At x={CX} y={440}><Appear at={0.05} from="up"><Text size={64} color={C.muted}>12 ahead + 12 behind + 24 h</Text></Appear></At>
    <Hours y={600} h={48} color={C.mint} label="48 h" height={120} />
    <At x={CX} y={760}><Appear at={t48} from="fade"><Text size={56}>so what's this?</Text></Appear></At>
    <Hours y={600} from={48} h={2} color={C.amber} height={160} />
    <Shake at={t2}><At x={CX} y={960}><Appear at={t2 - 0.1} from="slam"><Text size={190} color={C.amber} glow>+2 h</Text></Appear></At></Shake>
    <Sfx name="pack/hmm" at={t48} volume={0.3} />
  </>);
};

/** Kiribati as dots either side of the date line, which bends around the eastern islands. */
const LineBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tTwo = at.word("two", 1, 3), t95 = at.word("1995", 1, 5), tS = at.word("skipped", 1, 6.4), t14 = at.word("14", 1, 8);
  const k = tween(t, t95, tS, 0, 1);
  const x = 430 + 460 * k;
  const isles = [[190, 560], [250, 640], [215, 720], [300, 600], [600, 610], [650, 690], [760, 560], [800, 650], [780, 740]];
  return (<>
    <Headline>{t < t95 ? "Kiribati: two dates at once" : "1995: bend the line"}</Headline>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <rect x={60} y={360} width={960} height={520} rx={36} fill={C.panel} stroke={C.dim} strokeWidth={4} />
      <path d={`M 430 362 L 430 450 L ${x} 490 L ${x} 790 L 430 830 L 430 878`} fill="none" stroke={C.amber} strokeWidth={10} strokeDasharray="26 16" />
      {isles.map(([a, b], i) => <circle key={i} cx={a} cy={b} r={20} fill={i < 4 || k > 0.9 ? C.mint : C.coral} />)}
    </svg>
    <At x={225} y={425}><Appear at={tTwo - 0.2} from="pop"><Text size={54} color={C.mint}>Sunday</Text></Appear></At>
    <At x={700} y={425}><Appear at={tTwo} from="pop"><Text size={54} color={k > 0.9 ? C.mint : C.coral}>{k > 0.9 ? "Sunday too" : "Saturday"}</Text></Appear></At>
    <Punch at={t14}><At x={CX} y={1030}>{t < t14 - 0.1 ? <Text size={72} color={C.coral}>London − 10 h</Text> : <Chip size={72}>London + 14 h</Chip>}</At></Punch>
    <Sfx name="pack/warp-slide" at={t95} volume={0.3} />
    <Sfx name="pack/paper-rip" at={tS} volume={0.35} />
  </>);
};

const TwoBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t24 = at.word("24", 1, 2.4), t150 = at.word("150", 1, 4.6), tC = at.word("Cross", 1, 6), tA = at.word("again", 1, 8.4);
  const px = tween(t, tC, tA - 0.2, 280, 790);
  return (<>
    <Headline>Christmas, twice</Headline>
    <At x={260} y={560}><Appear from="pop"><Page d="26" size={250} color={C.muted} /></Appear></At>
    <At x={820} y={560}><Appear at={t24 + 0.4} from="pop"><Page d="25" size={250} /></Appear></At>
    <At x={260} y={760}><Text size={52}>Samoa</Text></At>
    <At x={820} y={760}><Appear at={t24 + 0.4} from="fade"><Text size={52}>Am. Samoa</Text></Appear></At>
    <At x={CX} y={560}><Appear at={t24 - 0.1} from="pop"><Text size={60} color={C.amber}>24 h</Text></Appear></At>
    <Arrow x1={330} y1={900} x2={750} y2={900} t0={t150 - 0.3} t1={t150 + 0.4} bend={0} color={C.mint} />
    <At x={CX} y={840}><Appear at={t150 - 0.1} from="fade"><Text size={54} color={C.mint}>150 km</Text></Appear></At>
    <At x={px} y={990}><Appear at={tC - 0.1} from="pop"><div style={{ transform: "rotate(45deg)" }}><Icon name="Plane" size={110} color={C.ink} /></div></Appear></At>
    <At x={CX} y={1115}><Appear at={tA - 0.1} from="slam"><Chip size={54}>Christmas again</Chip></Appear></At>
    <Sfx name="pack/whoosh-long" at={tC} volume={0.3} />
  </>);
};

const PayoffBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t24 = at.word("24", 1, 0.8), t50 = at.word("50", 1, 2.4);
  return (<>
    <Headline color={C.amber}>One date, 50 hours</Headline>
    <At x={CX} y={520}><Page d="25" size={290} /></At>
    <At x={205} y={745}><Text size={54} color={C.mint}>you</Text></At>
    <Hours y={830} h={tween(t, 0, t24, 0, 24)} color={C.mint} label={t > t24 - 0.1 ? "24 h" : undefined} />
    <At x={245} y={940}><Text size={54} color={C.amber}>the date</Text></At>
    <Punch at={t50}><Hours y={1040} h={tween(t, t24 + 0.5, t50, 0, 50)} color={C.amber} label={t > t50 - 0.1 ? "50 h" : undefined} height={110} /></Punch>
    <Sfx name="pack/notify-idea" at={t50} volume={0.3} />
  </>);
};

const CtaBody: React.FC = () => {
  const at = useAt();
  const tD = at.word("dates", 1, 3);
  return (<>
    <Headline>2 hours, every day</Headline>
    <At x={CX} y={560}><Appear at={0} from="pop"><Icon name="Earth" size={330} color={C.mint} stroke={1.6} /></Appear></At>
    <At x={CX} y={900}><Appear at={tD - 0.3} from="slam"><Page d="?" m="DATES" size={270} color={C.amber} /></Appear></At>
    <At x={CX} y={1110}><Appear at={tD} from="fade"><Text size={54} color={C.muted}>how many at once?</Text></Appear></At>
  </>);
};

const Scene: React.FC = () => (<>
  <Span from="hook"><HookBody /></Span>
  <Span from="ruleout"><RuleoutBody /></Span>
  <Span from="start"><StartBody /></Span>
  <Span from="west" to="baker"><WestBody /></Span>
  <Span from="sum"><SumBody /></Span>
  <Span from="rehook"><RehookBody /></Span>
  <Span from="line"><LineBody /></Span>
  <Span from="two"><TwoBody /></Span>
  <Span from="payoff"><PayoffBody /></Span>
  <Span from="cta"><CtaBody /></Span>
</>);
export default Scene;
