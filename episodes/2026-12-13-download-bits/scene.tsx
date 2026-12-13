// "Why 100 megabit internet takes 84 seconds for 1 GB"
// claim hook -> rule out: not slow, not cheated, it's the units -> plan in megabits, bar in megabytes
// -> 8 bits a byte: 12.5 MB/s -> 1,000 MB / 12.5 = 80 s -> re-hook: a perfect line takes 84, where do 4 s go?
// -> packets carry labels -> 1,460 of 1,538 bytes are your game, 95% -> 11.9 MB/s, 84 s
// -> divide by 8, lose 5% -> comment: 500 megabits, 50 GB?
import React from "react";
import { Appear, At, Bar, Bits, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;

/** A download window: icon, file name, a progress bar and a time readout. */
const DownloadCard: React.FC<{ fill: number; t0: number; t1: number; label: React.ReactNode; right?: React.ReactNode }> = ({ fill, t0, t1, label, right }) => (
  <div style={{ width: 880, padding: "34px 40px", background: C.panel, borderRadius: 28, border: `3px solid ${C.muted}55`, boxShadow: "0 16px 50px #0009",
    display: "flex", flexDirection: "column", gap: 26 }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Icon name="Download" size={84} color={C.mint} />
        <Text size={58} font={F.bold} color={C.ink}>game.zip · 1 GB</Text>
      </div>
      {right}
    </div>
    <Bar to={fill} t0={t0} t1={t1} w={800} h={52} />
    <div style={{ display: "flex", justifyContent: "center" }}>{label}</div>
  </div>
);

/** One packet: coral label strip, then mint payload. */
const Packet: React.FC<{ w?: number; h?: number; lab?: number }> = ({ w = 220, h = 110, lab = 0.25 }) => (
  <div style={{ width: w, height: h, display: "flex", borderRadius: 14, overflow: "hidden", boxShadow: "0 8px 24px #0008" }}>
    <div style={{ width: w * lab, background: C.coral }} />
    <div style={{ flex: 1, background: C.mint }} />
  </div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t84 = at.word("84", 1, 1.3), t10 = at.word("10", 1, 2.4);
  return (
    <>
      <Riser to={t84} volume={0.45} />
      <HookText y={290} size={96}>{"100 Mbps:\n1 GB in **84 s**, not 10"}</HookText>
      <Camera keys={[[0, { zoom: 1 }], [at.dur, { zoom: 1.06 }]]}>
        <At x={CX} y={800}><Appear at={0} from="pop">
          <DownloadCard fill={0.95} t0={0} t1={Math.max(0.6, t84)}
            label={<Counter from={0} to={84} t0={0} t1={Math.max(0.6, t84)} size={84} color={C.amber} suffix=" s" sfx={false} />}
            right={<Text size={48} font={F.mono} color={C.muted}>100 Mbps</Text>} />
        </Appear></At>
      </Camera>
      <Sfx name="pack/ding" at={t84} volume={0.3} />
      <Sfx name="pack/whoosh-short" at={t10 - 0.1} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tSlow = at.word("slow", 1, 0.8), tCheat = at.word("cheating", 1, 1.8), tUnits = at.word("units", 1, 3.4);
  return (
    <>
      <Headline>Not slow. Not cheated.</Headline>
      <At x={CX} y={520}><Appear at={0.05} from="pop"><Icon name="Wifi" size={240} color={C.mint} glow /></Appear></At>
      <At x={300} y={800}><Appear at={tSlow - 0.4} from="left"><Chip color={C.panel} text={C.ink} size={56}>slow line</Chip></Appear></At>
      <At x={300} y={800}><Appear at={tSlow} from="slam"><div style={{ width: 330, height: 12, background: C.coral, borderRadius: 6, transform: "rotate(-6deg)" }} /></Appear></At>
      <At x={780} y={800}><Appear at={tCheat - 0.5} from="right"><Chip color={C.panel} text={C.ink} size={56}>cheating ISP</Chip></Appear></At>
      <At x={780} y={800}><Appear at={tCheat} from="slam"><div style={{ width: 360, height: 12, background: C.coral, borderRadius: 6, transform: "rotate(-6deg)" }} /></Appear></At>
      <Punch at={tUnits}><At x={CX} y={1050}><Appear at={tUnits - 0.4} from="pop"><Chip color={C.amber} size={72}>it's the units</Chip></Appear></At></Punch>
      <Sfx name="pack/wrong" at={tSlow} volume={0.2} />
      <Sfx name="pack/wrong" at={tCheat} volume={0.2} />
      <Sfx name="pack/ding-short" at={tUnits} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- megabits vs megabytes
const ContextBody: React.FC = () => {
  const at = useAt();
  const tPlan = at.word("megabits", 1, 1.2), tBar = at.word("megabytes", 1, 3.2);
  return (
    <>
      <Headline>Same letters, different units</Headline>
      <At x={CX} y={560}><Appear at={0.05} from="left">
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <Icon name="Router" size={140} color={C.ink} />
          <Text size={96} font={F.mono} color={C.ink}>100 M<span style={{ color: C.amber }}>b</span>/s</Text>
        </div>
      </Appear></At>
      <At x={CX} y={690}><Appear at={tPlan - 0.2} from="up"><Text size={50} color={C.muted} font={F.med}>bits: what you're sold</Text></Appear></At>
      <At x={CX} y={900}><Appear at={tBar - 1.0} from="right">
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <Icon name="Download" size={140} color={C.mint} />
          <Text size={96} font={F.mono} color={C.ink}>?? M<span style={{ color: C.amber }}>B</span>/s</Text>
        </div>
      </Appear></At>
      <At x={CX} y={1030}><Appear at={tBar - 0.2} from="up"><Text size={50} color={C.muted} font={F.med}>bytes: what you see</Text></Appear></At>
      <Sfx name="pack/key-press" at={tPlan} volume={0.3} />
      <Sfx name="pack/key-press" at={tBar} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 8 bits a byte
const BitsBody: React.FC = () => {
  const at = useAt();
  const t8 = at.word("8", 1, 1.0), t125 = at.word("12.5", 1, 3.6);
  return (
    <>
      <Headline>1 byte = 8 bits</Headline>
      <At x={CX} y={500}><Appear at={0.05} from="pop"><Bits n={8} t0={0.1} t1={Math.max(0.5, t8)} size={90} perRow={8} /></Appear></At>
      <At x={CX} y={640}><Appear at={t8} from="up"><Text size={56} font={F.bold} color={C.amber}>= 1 byte</Text></Appear></At>
      <At x={CX} y={830}><Appear at={t8 + 0.3} from="up"><Text size={70} font={F.mono} color={C.ink}>100 ÷ 8</Text></Appear></At>
      <Punch at={t125}><At x={CX} y={1020}><Appear at={t125 - 0.8} from="pop">
        <Counter from={100} to={12.5} t0={t125 - 0.8} t1={t125} decimals={1} size={120} color={C.amber} suffix=" MB/s" />
      </Appear></At></Punch>
      <Sfx name="pack/ding" at={t125} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 80 seconds
const EightyBody: React.FC = () => {
  const at = useAt();
  const tDiv = at.word("Divide", 1, 1.8), t80 = at.word("80", 1, 3.4);
  return (
    <>
      <Headline>1,000 MB ÷ 12.5 MB/s</Headline>
      <At x={CX} y={720}><Appear at={0.05} from="pop">
        <DownloadCard fill={1} t0={tDiv - 0.2} t1={t80}
          label={<Counter from={0} to={80} t0={tDiv - 0.2} t1={t80} size={110} color={C.amber} suffix=" s" />}
          right={<Text size={48} font={F.mono} color={C.muted}>12.5 MB/s</Text>} />
      </Appear></At>
      <At x={CX} y={1080}><Appear at={t80} from="up"><Chip color={C.mint} size={52}>not 10: 8 times longer</Chip></Appear></At>
      <Sfx name="pack/ding" at={t80} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const t84 = at.word("84", 1, 1.6), t4 = at.word("4", 1, 3.4);
  return (
    <>
      <Headline>Where do 4 seconds go?</Headline>
      <At x={CX} y={600}><Appear at={0.05} from="pop"><Text size={150} font={F.bold} color={C.muted}>80 s</Text></Appear></At>
      <Shake at={t84}><At x={CX} y={830}><Appear at={t84 - 0.3} from="slam"><Text size={170} font={F.bold} color={C.coral}>84 s</Text></Appear></At></Shake>
      <Punch at={t4}><At x={CX} y={1060}><Appear at={t4 - 0.3} from="pop"><Chip color={C.amber} size={70}>+4 s ?</Chip></Appear></At></Punch>
      <Sfx name="pack/glitch-2" at={t84} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- packets with labels
const PacketsBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tCut = at.word("cut", 1, 1.6), tLab = at.word("labels", 1, 3.6);
  const tTo = at.word("going", 1, 4.6), tFrom = at.word("from", 1, 5.6), tPiece = at.word("piece", 1, 6.6);
  const split = tween(t, tCut - 0.2, tCut + 0.6, 0, 1);
  return (
    <>
      <Headline>Cut into packets</Headline>
        <At x={CX} y={540}>
          <div style={{ display: "flex", gap: 24 * split }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ transform: `translateY(${Math.sin(i * 1.7) * 30 * split}px)` }}>
                {t > tLab - 0.4 ? <Packet w={200} h={120} lab={0.3} /> :
                  <div style={{ width: 200, height: 120, background: C.mint, borderRadius: split > 0.05 ? 14 : 0 }} />}
              </div>
            ))}
          </div>
        </At>
      <At x={CX} y={820}><Appear at={tTo - 0.3} from="left"><Chip color={C.coral} text={C.ink} size={52}>to: your PC</Chip></Appear></At>
      <At x={CX} y={940}><Appear at={tFrom - 0.3} from="left"><Chip color={C.coral} text={C.ink} size={52}>from: the server</Chip></Appear></At>
      <At x={CX} y={1060}><Appear at={tPiece - 0.3} from="left"><Chip color={C.coral} text={C.ink} size={52}>piece #48,213</Chip></Appear></At>
      <Sfx name="pack/paper-slide" at={tCut - 0.1} volume={0.3} />
      <Sfx name="pack/key-press" at={tTo} volume={0.3} />
      <Sfx name="pack/key-press" at={tFrom} volume={0.3} />
      <Sfx name="pack/key-press" at={tPiece} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 1,460 of 1,538
const ShareBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t1538 = at.word("1,538", 1, 1.4), t1460 = at.word("1,460", 1, 3.2), t95 = at.word("95%", 1, 5.0);
  const W = 900, lab = W * 78 / 1538;
  const grow = tween(t, 0.1, t1538, 0, 1);
  return (
    <>
      <Headline>One packet on the wire</Headline>
      <At x={CX} y={560}>
        <div style={{ width: W * grow, height: 150, display: "flex", borderRadius: 18, overflow: "hidden", boxShadow: "0 10px 30px #0009" }}>
          <div style={{ width: lab, background: C.coral, flexShrink: 0 }} />
          <div style={{ flex: 1, background: t > t1460 - 0.3 ? C.mint : C.dim }} />
        </div>
      </At>
      <At x={CX} y={720}><Appear at={t1538 - 0.3} from="up"><Text size={64} font={F.mono} color={C.ink}>1,538 bytes sent</Text></Appear></At>
      <At x={CX} y={840}><Appear at={t1460 - 0.3} from="up"><Text size={64} font={F.mono} color={C.mint}>1,460 are your game</Text></Appear></At>
      <Punch at={t95}><At x={CX} y={1040}><Appear at={t95 - 0.8} from="pop">
        <Counter from={0} to={95} t0={t95 - 0.8} t1={t95} size={140} color={C.amber} suffix="%" />
      </Appear></At></Punch>
      <Sfx name="pack/ding" at={t95} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 11.9 MB/s, 84 s
const ResultBody: React.FC = () => {
  const at = useAt();
  const t119 = at.word("11.9", 1, 1.6), t84 = at.word("84", 1, 4.4);
  return (
    <>
      <Headline>12.5 × 95%</Headline>
      <At x={CX} y={480}><Appear at={0.05} from="pop">
        <Counter from={12.5} to={11.9} t0={0.2} t1={Math.max(0.5, t119)} decimals={1} size={110} color={C.ink} suffix=" MB/s" />
      </Appear></At>
      <At x={CX} y={820}><Appear at={t119 + 0.2} from="pop">
        <DownloadCard fill={1} t0={t119 + 0.3} t1={t84}
          label={<Counter from={0} to={84} t0={t119 + 0.3} t1={t84} size={110} color={C.amber} suffix=" s" />} />
      </Appear></At>
      <Sfx name="pack/ding" at={t84} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const t8 = at.word("8", 1, 0.8), t5 = at.word("5%", 1, 2.0), tBuys = at.word("buys", 1, 3.4);
  return (
    <>
      <At x={CX} y={460}><Appear at={t8 - 0.3} from="slam"><Text size={150} font={F.bold} color={C.amber} glow>÷ 8</Text></Appear></At>
      <At x={CX} y={680}><Appear at={t5 - 0.3} from="slam"><Text size={130} font={F.bold} color={C.coral}>− 5%</Text></Appear></At>
      <Punch at={tBuys}><At x={CX} y={950}><Appear at={tBuys - 0.6} from="up"><Chip color={C.mint} size={60}>100 Mbps ≈ 11.9 MB/s</Chip></Appear></At></Punch>
      <Sfx name="stamp" at={t8} volume={0.3} />
      <Sfx name="stamp" at={t5} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const t50 = at.word("50", 1, 2.6);
  return (
    <>
      <At x={CX} y={520}><Appear at={0} from="pop"><Text size={110} font={F.mono} color={C.ink}>500 Mbps</Text></Appear></At>
      <At x={CX} y={720}><Appear at={t50 - 0.3} from="pop"><Text size={110} font={F.mono} color={C.ink}>50 GB</Text></Appear></At>
      <At x={CX} y={950}><Appear at={t50 + 0.4} from="up"><Text size={120} font={F.bold} color={C.amber}>? minutes</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="bits"><BitsBody /></Span>
    <Span from="eighty"><EightyBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="packets"><PacketsBody /></Span>
    <Span from="share"><ShareBody /></Span>
    <Span from="result"><ResultBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
