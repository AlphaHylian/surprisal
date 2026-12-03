// "How 6 characters can name 56 billion links": a short link is a table key; 62^6 codes; random codes clash
// at ~281,000 (birthday); a base-62 counter never does. claim hook -> no compression -> table -> 62 symbols
// -> 62^6 -> re-hook (random?) -> coin flip at 281,000 -> wrong page -> count: 1,000,000 = 4c92 -> payoff -> CTA comment (7 chars?)
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;

/** A row of code slots, one character per box. */
const Slots: React.FC<{ chars: string[]; w?: number; gap?: number; color?: string; hi?: number[]; hiColor?: string }> =
  ({ chars, w = 120, gap = 16, color = C.mint, hi = [], hiColor = C.amber }) => (
    <div style={{ display: "flex", gap }}>
      {chars.map((ch, i) => (
        <div key={i} style={{ width: w, height: w * 1.25, borderRadius: 18, background: C.panel,
          border: `5px solid ${hi.includes(i) ? hiColor : color}`, display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: F.mono, fontSize: w * 0.58, color: hi.includes(i) ? hiColor : C.ink }}>{ch}</div>
      ))}
    </div>
  );

const LongUrl: React.FC<{ size?: number; color?: string }> = ({ size = 40, color = C.muted }) => (
  <div style={{ width: 900, fontFamily: F.mono, fontSize: size, color, lineHeight: 1.25, wordBreak: "break-all", textAlign: "center" }}>
    https://shop.example.com/winter/gifts/item?id=88412&amp;ref=newsletter&amp;utm_source=mail&amp;size=xl
  </div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={270} size={104}>{"6 characters =\n**56 billion** links"}</HookText>
      <Camera keys={[[0, { zoom: 1.0 }], [at.dur, { zoom: 1.08, x: CX, y: 900 }]]}>
        <At x={CX} y={660}><Appear at={0} from="fade"><LongUrl /></Appear></At>
        <At x={CX} y={800}><Icon name="ArrowDown" size={90} color={C.amber} /></At>
        <At x={CX} y={960}><Appear at={0} from="pop"><Slots chars={["a", "Z", "3", "k", "9", "Q"]} /></Appear></At>
      </Camera>
      <Sfx name="pack/key-press" at={0.15} volume={0.4} />
    </>
  );
};

// ---------------------------------------------------------------- no compression
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tNo = at.word("compression", 1, 0.5), tSqueezed = at.word("squeezed", 1, 2.0);
  return (
    <>
      <Headline>Not compression</Headline>
      <At x={CX} y={600}><LongUrl size={44} color={C.ink} /></At>
      <At x={CX} y={900}><Appear at={tNo - 0.2} from="pop"><Icon name="Shrink" size={150} color={C.coral} /></Appear></At>
      <At x={CX} y={1080}><Appear at={tSqueezed - 0.2} from="slam"><Chip color={C.coral} size={60}>not squeezed in</Chip></Appear></At>
      <Sfx name="pack/wrong" at={tSqueezed} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- the table
const Row: React.FC<{ code: string; url: string; hi?: boolean }> = ({ code, url, hi }) => (
  <div style={{ display: "flex", gap: 30, alignItems: "center", fontFamily: F.mono, fontSize: 44, whiteSpace: "nowrap" }}>
    <span style={{ color: hi ? C.amber : C.mint, width: 200 }}>{code}</span>
    <span style={{ color: C.muted }}>→</span>
    <span style={{ color: C.ink, width: 560, overflow: "hidden", textOverflow: "ellipsis" }}>{url}</span>
  </div>
);
const ContextBody: React.FC = () => {
  const at = useAt();
  const tShort = at.word("Short", 1, 1.0), tLong = at.word("long", 1, 2.2), tNew = at.word("new", 1, 4.0);
  return (
    <>
      <Headline>Keep a table</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tNew - 0.2, { zoom: 1 }], [tNew + 0.5, { zoom: 1.18, x: CX, y: 860 }]]}>
        <At x={CX} y={700}>
          <div style={{ padding: 40, borderRadius: 24, background: C.panel, display: "flex", flexDirection: "column", gap: 26 }}>
            <Appear at={0} from="left"><Row code="aZ3k9Q" url="shop.example.com/winter/gifts…" /></Appear>
            <Appear at={tLong - 0.3} from="left"><Row code="x81bTe" url="news.example.org/2026/12/03/…" /></Appear>
            <Appear at={tNew - 0.3} from="left"><Row code="??????" url="your new link…" hi /></Appear>
          </div>
        </At>
      </Camera>
      <At x={CX} y={1080}><Appear at={tNew - 0.1} from="up"><Text size={56} color={C.amber}>each code: new</Text></Appear></At>
      <Sfx name="pack/paper-slide" at={0.1} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 62 symbols
const AlphabetBody: React.FC = () => {
  const at = useAt();
  const tDig = at.word("digits", 1, 0.4), tSmall = at.word("small", 1, 1.0), tCap = at.word("capitals", 1, 1.7), t62 = at.word("62", 1, 2.8);
  const line = (y: number, t: number, a: string, n: string) => (
    <At x={CX} y={y}><Appear at={t - 0.2} from="left">
      <div style={{ display: "flex", gap: 40, alignItems: "baseline", whiteSpace: "nowrap" }}>
        <Text size={64} font={F.mono} color={C.ink}>{a}</Text><Text size={64} color={C.mint}>{n}</Text>
      </div>
    </Appear></At>
  );
  return (
    <>
      <Headline>Symbols per spot</Headline>
      {line(480, tDig, "0 1 2 … 9", "10")}
      {line(620, tSmall, "a b c … z", "26")}
      {line(760, tCap, "A B C … Z", "26")}
      <Punch at={t62}><At x={CX} y={980}><Appear at={t62 - 0.3} from="slam"><Text size={170} color={C.amber} glow>62</Text></Appear></At></Punch>
      <Sfx name="pack/ding" at={t62} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 62^6
const CountBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tSix = at.word("62", 1, 1.0), tOver = at.word("over", 1, 3.0);
  const shown = Math.min(6, Math.floor(tween(t, 0.1, Math.max(0.6, tSix), 1, 6.99)));
  return (
    <>
      <Headline>Six spots</Headline>
      <At x={CX} y={560}><Slots chars={Array.from({ length: 6 }, (_, i) => (i < shown ? "62" : ""))} w={128} /></At>
      <At x={CX} y={780}><Appear at={tSix - 0.3} from="up"><Text size={80} font={F.mono} color={C.ink}>62⁶</Text></Appear></At>
      <At x={CX} y={980}><Appear at={tOver - 0.4} from="pop">
        <Counter from={0} to={56800235584} t0={tOver - 0.4} t1={tOver + 0.8} size={104} color={C.amber} />
      </Appear></At>
      <At x={CX} y={1110}><Appear at={tOver + 0.6} from="up"><Text size={48} color={C.muted}>codes</Text></Appear></At>
      {[0, 1, 2, 3, 4, 5].map((i) => <Sfx key={i} name="pack/key-press" at={0.1 + (i * (Math.max(0.6, tSix) - 0.1)) / 5.99} volume={0.3} />)}
    </>
  );
};

// ---------------------------------------------------------------- re-hook: random?
const RehookBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tTrap = at.word("trap", 1, 2.4);
  const rot = Math.sin(t * 7) * 10;
  return (
    <>
      <At x={CX} y={600} rotate={rot}><Icon name="Dices" size={260} color={C.mint} /></At>
      <At x={CX} y={900}><Appear at={0.1} from="pop"><Text size={84} color={C.ink}>random codes?</Text></Appear></At>
      <At x={CX} y={1060}><Appear at={tTrap - 0.3} from="slam"><Chip color={C.coral} size={66}>the trap</Chip></Appear></At>
      <Sfx name="pack/suspense-sting" at={tTrap} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- clash at 281,000
const ClashBody: React.FC = () => {
  const at = useAt();
  const tN = at.word("281,000", 1, 1.6), tCoin = at.word("coin", 1, 3.0), tShare = at.word("share", 1, 4.0);
  return (
    <>
      <Headline>Random codes collide</Headline>
      <At x={CX} y={500}><Counter from={0} to={281000} t0={0.2} t1={tN + 0.2} size={120} color={C.ink} /></At>
      <At x={CX} y={630}><Text size={50} color={C.muted}>links</Text></At>
      <At x={CX} y={800}><Appear at={tCoin - 0.3} from="pop"><Text size={120} color={C.amber} glow>50%</Text></Appear></At>
      <At x={CX} y={1000}><Appear at={tShare - 0.4} from="up">
        <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
          <Slots chars={["k", "9", "Q", "2", "x", "A"]} w={74} gap={10} color={C.coral} hi={[0, 1, 2, 3, 4, 5]} hiColor={C.coral} />
        </div>
      </Appear></At>
      <At x={CX} y={1120}><Appear at={tShare} from="up"><Text size={44} color={C.coral}>same code, twice</Text></Appear></At>
      <Sfx name="pack/cash-ting" at={tCoin} volume={0.3} />
      <Sfx name="pack/glitch" at={tShare} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- wrong page
const WrongBody: React.FC = () => {
  const at = useAt();
  const tStr = at.word("stranger's", 1, 1.4);
  return (
    <>
      <Headline>Wrong page</Headline>
      <Shake at={tStr}>
        <At x={CX} y={640}><Icon name="Link" size={220} color={C.ink} /></At>
        <At x={CX} y={900}><Appear at={tStr - 0.3} from="slam"><Text size={80} color={C.coral}>a stranger's page</Text></Appear></At>
      </Shake>
      <Sfx name="pack/access-denied" at={tStr} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- count: 1,000,000 = 4c92
const CounterBody: React.FC = () => {
  const at = useAt();
  const tCount = at.word("count", 1, 0.5), tM = at.word("1,000,000", 1, 1.6), tFour = at.word("four", 1, 2.8), tTwice = at.word("twice", 1, 5.0);
  return (
    <>
      <Headline>Count instead</Headline>
      <At x={CX} y={480}><Appear at={tCount - 0.2} from="pop">
        <Counter from={999990} to={1000000} t0={tCount} t1={tM + 0.2} size={110} color={C.ink} />
      </Appear></At>
      <At x={CX} y={630}><Appear at={tM} from="up"><Text size={50} color={C.muted}>in base 62</Text></Appear></At>
      <At x={CX} y={830}><Appear at={tFour - 0.3} from="slam"><Slots chars={["4", "c", "9", "2"]} w={140} hi={[0, 1, 2, 3]} /></Appear></At>
      <At x={CX} y={1020}><Appear at={tTwice - 0.5} from="up"><Chip color={C.mint} size={56}>never repeats</Chip></Appear></At>
      <Sfx name="pack/key-press" at={tFour} volume={0.35} />
      <Sfx name="pack/correct" at={tTwice} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tB = at.word("56", 1, 3.0);
  return (
    <>
      <At x={CX} y={520}><Slots chars={["0", "0", "4", "c", "9", "2"]} w={120} /></At>
      <At x={CX} y={740}><Appear at={0.2} from="up"><Text size={60} color={C.mint}>counter + 6 characters</Text></Appear></At>
      <Punch at={tB}><At x={CX} y={950}><Appear at={tB - 0.4} from="slam"><Text size={100} color={C.amber} glow>56,800,235,584</Text></Appear></At></Punch>
      <At x={CX} y={1090}><Appear at={tB} from="up"><Text size={48} color={C.muted}>links before you run out</Text></Appear></At>
      <Sfx name="pack/kaching" at={tB} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA: 7 characters?
const CtaBody: React.FC = () => {
  const at = useAt();
  const tSeven = at.word("seven", 1, 1.4);
  return (
    <>
      <At x={CX} y={620}><Appear at={tSeven - 0.3} from="pop"><Slots chars={["?", "?", "?", "?", "?", "?", "?"]} w={110} gap={12} hi={[6]} /></Appear></At>
      <At x={CX} y={900}><Appear at={tSeven} from="up"><Text size={72} color={C.amber}>7 characters = ?</Text></Appear></At>
      <Sfx name="pack/hmm" at={tSeven + 0.3} volume={0.25} />
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="alphabet"><AlphabetBody /></Span>
    <Span from="count"><CountBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="clash"><ClashBody /></Span>
    <Span from="wrong"><WrongBody /></Span>
    <Span from="counter"><CounterBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
