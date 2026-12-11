// "The internet ran out of addresses in 2011. You're still online"
// claim hook -> phone, laptop, TV online; nobody made more -> 32 bits, 4.3 billion for 8.3 billion people
// -> private addresses reused by millions of homes -> router holds the one real address -> replies: which device?
// -> port tickets in a table, 65,536 per address -> re-hook: still not enough for every router
// -> provider does it one level up -> payoff: got good at sharing one -> comment: IPv6 per person?
import React from "react";
import { Appear, Arrow, At, Bits, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Stamp, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const PUBLIC = "203.0.113.7";

const Device: React.FC<{ icon: string; label?: string; color?: string; size?: number; labelSize?: number }> = ({ icon, label, color = C.ink, size = 120, labelSize = 40 }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
    <Icon name={icon} size={size} color={color} />
    {label ? <Text size={labelSize} font={F.mono} color={C.mint}>{label}</Text> : null}
  </div>
);

/** A home: rounded outline with three devices and their private addresses. */
const Home: React.FC<{ scale?: number; labels?: boolean }> = ({ scale = 1, labels = true }) => (
  <div style={{ transform: `scale(${scale})`, width: 880, height: 330, borderRadius: 40, border: `4px solid ${C.dim}`, background: `${C.panel}cc`,
    display: "flex", alignItems: "center", justifyContent: "space-around", position: "relative" }}>
    <div style={{ position: "absolute", top: -60, left: 30 }}><Icon name="House" size={80} color={C.muted} /></div>
    <Device icon="Smartphone" label={labels ? ".1.2" : undefined} labelSize={44} />
    <Device icon="Laptop" label={labels ? ".1.3" : undefined} labelSize={44} />
    <Device icon="Tv" label={labels ? ".1.4" : undefined} labelSize={44} />
  </div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t2011 = at.word("2011", 1, 1.8);
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={280} size={84}>{"Internet addresses:\n**sold out** in 2011"}</HookText>
      <At x={CX} y={720}><Appear at={0} from="pop"><Icon name="Globe" size={360} color={C.mint} glow /></Appear></At>
      <Shake at={t2011}><At x={CX} y={1020}><Appear at={0} from="slam"><Stamp size={100}>SOLD OUT</Stamp></Appear></At></Shake>
      <Sfx name="stamp" at={0.15} volume={0.4} />
    </>
  );
};

// ---------------------------------------------------------------- yet you're online
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tPhone = at.word("phone", 1, 0.5), tLaptop = at.word("laptop", 1, 1.0), tTv = at.word("TV", 1, 1.5);
  const tNobody = at.word("Nobody", 1, 2.6), tRouter = at.word("router", 1, 4.2), tSneak = at.word("sneakier", 1, 5.2);
  const devs: [string, number, number][] = [["Smartphone", 240, tPhone], ["Laptop", 540, tLaptop], ["Tv", 840, tTv]];
  return (
    <>
      <Headline>Yet you're online</Headline>
      {devs.map(([n, x, t0]) => (
        <At key={n} x={x} y={500}><Appear at={t0 - 0.2} from="pop">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <Icon name={n} size={140} color={C.ink} />
            <Chip color={C.mint} size={36}>online</Chip>
          </div>
        </Appear></At>
      ))}
      <At x={CX} y={760}><Appear at={tNobody - 0.2} out={tRouter - 0.3} from="pop"><Chip color={C.dim} text={C.ink} size={54}><s>more addresses</s></Chip></Appear></At>
      <At x={CX} y={830}><Appear at={tRouter - 0.2} from="up"><Icon name="Router" size={200} color={C.amber} glow /></Appear></At>
      <Punch at={tSneak}><At x={CX} y={1060}><Appear at={tSneak - 0.3} from="pop"><Text size={60} color={C.amber}>something sneakier</Text></Appear></At></Punch>
      <Sfx name="pack/censor-2" at={tNobody + 0.2} volume={0.2} />
      <Sfx name="pack/notify-idea" at={tSneak} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 32 bits, 4.3 billion vs 8.3 billion
const ContextBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const t32 = at.word("32", 1, 0.8), tTwo = at.word("two", 1, 1.8), tBillion = at.word("4.3", 1, 3.0), tPeople = at.word("people", 1, 5.0);
  const tPpl = at.word("8.3", 1, tPeople - 0.8);
  const wAddr = tween(t, tBillion - 0.2, tBillion + 0.5, 0, 430);
  const wPpl = tween(t, tPpl - 0.2, tPpl + 0.6, 0, 830);
  return (
    <>
      <Headline>One address = 32 bits</Headline>
      <At x={CX} y={450}><Appear at={0.05} from="fade"><Bits n={32} t0={t32 - 0.4} t1={tTwo} perRow={16} size={44} color={C.mint} /></Appear></At>
      <At x={CX} y={640}><Appear at={tTwo - 0.2} from="pop">
        <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
          <Text size={70} font={F.mono}>2<sup style={{ fontSize: 40 }}>32</sup> =</Text>
          <Counter from={0} to={4294967296} t0={tTwo} t1={tBillion + 0.3} size={70} color={C.ink} />
        </div>
      </Appear></At>
      <div style={{ position: "absolute", left: 120, top: 800 }}>
        <Text size={44} color={C.mint} style={{ opacity: wAddr > 0 ? 1 : 0 }}>addresses: 4.3 billion</Text>
        <div style={{ marginTop: 10, width: wAddr, height: 64, borderRadius: 14, background: C.mint }} />
        <Text size={44} color={C.coral} style={{ marginTop: 30, opacity: wPpl > 0 ? 1 : 0 }}>people: 8.3 billion</Text>
        <div style={{ marginTop: 10, width: wPpl, height: 64, borderRadius: 14, background: C.coral }} />
      </div>
      <Sfx name="pack/whoosh-tiny" at={tPpl} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- private addresses, reused
const PrivateBody: React.FC = () => {
  const at = useAt();
  const tMillions = at.word("Millions", 1, 5.5);
  return (
    <>
      <Headline>Private addresses</Headline>
      <Camera keys={[[0, { zoom: 1 }], [tMillions - 0.2, { zoom: 1 }], [tMillions + 0.8, { zoom: 0.62, x: CX, y: 700 }]]}>
        <At x={CX} y={600}><Appear at={0.05} from="up"><Home /></Appear></At>
        <At x={CX} y={850}><Appear at={0.6} from="pop"><Text size={64} font={F.mono} color={C.mint}>192.168.1.2</Text></Appear></At>
        {[[CX - 460, 1060], [CX + 460, 1060], [CX - 460, 180], [CX + 460, 180], [CX, 1060]].map(([x, y], i) => (
          <At key={i} x={x} y={y}><Appear at={tMillions + i * 0.12} from="pop"><Home scale={0.5} /></Appear></At>
        ))}
      </Camera>
      <At x={CX} y={1110}><Appear at={tMillions + 0.5} from="slam"><Chip color={C.amber} size={52}>same addresses, millions of homes</Chip></Appear></At>
      <Sfx name="pack/pop" at={tMillions} volume={0.3} />
      <Sfx name="pack/pop-2" at={tMillions + 0.3} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- one real address
const PublicBody: React.FC = () => {
  const at = useAt();
  const tReal = at.word("real", 1, 1.2), tStamps = at.word("stamps", 1, 2.8), tLeaves = at.word("leaves", 1, 4.0);
  return (
    <>
      <Headline>One real address</Headline>
      <At x={CX} y={520}><Appear at={0.05} from="fade"><Home /></Appear></At>
      <At x={CX} y={810}><Appear at={0.2} from="pop"><Icon name="Router" size={150} color={C.amber} glow /></Appear></At>
      <At x={CX} y={940}><Appear at={tReal - 0.2} from="pop"><Chip color={C.amber} size={50}>{PUBLIC}</Chip></Appear></At>
      <Arrow x1={CX} y1={700} x2={CX} y2={730} t0={tStamps - 0.6} t1={tStamps - 0.2} color={C.mint} />
      <At x={CX} y={1080}><Appear at={tStamps - 0.1} from="up"><Text size={48} color={C.ink}>every packet out: from {PUBLIC}</Text></Appear></At>
      <Sfx name="stamp" at={tStamps} volume={0.35} />
      <Sfx name="pack/whoosh-fast" at={tLeaves - 0.3} volume={0.2} />
    </>
  );
};

// ---------------------------------------------------------------- which device asked?
const ProblemBody: React.FC = () => {
  const at = useAt();
  const tSame = at.word("same", 1, 1.6), tWhich = at.word("Which", 1, 2.8);
  return (
    <>
      <Headline>Which device asked?</Headline>
      <At x={CX} y={520}><Appear at={0.05} from="fade"><Home labels={false} /></Appear></At>
      <At x={CX} y={790}><Icon name="Router" size={150} color={C.amber} /></At>
      <At x={CX} y={1040}><Appear at={0.2} from="up"><Icon name="Globe" size={150} color={C.mint} /></Appear></At>
      <Arrow x1={CX + 60} y1={960} x2={CX + 60} y2={870} t0={tSame - 0.5} t1={tSame} color={C.coral} />
      <Shake at={tWhich}><At x={CX + 260} y={800}><Appear at={tWhich - 0.2} from="slam"><Text size={200} color={C.coral} glow>?</Text></Appear></At></Shake>
      <Sfx name="pack/hmm" at={tWhich} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- port tickets
const ROWS: [string, string, string][] = [["40001", "Smartphone", "phone"], ["40002", "Laptop", "laptop"], ["40003", "Tv", "TV"]];
const PortsBody: React.FC = () => {
  const at = useAt();
  const tTicket = at.word("ticket", 1, 1.2), tPhone = at.word("phone", 1, 4.2), tLaptop = at.word("laptop", 1, 5.6), t65 = at.word("65,536", 1, 8.0);
  const times = [tPhone, tLaptop, tLaptop + 0.8];
  return (
    <>
      <Headline>Give each request a ticket</Headline>
      <At x={CX} y={420}><Appear at={tTicket - 0.2} from="pop"><Chip color={C.amber} size={50}>ticket = port number</Chip></Appear></At>
      {ROWS.map(([port, icon, name], i) => (
        <At key={port} x={CX} y={590 + i * 150}><Appear at={times[i] - 0.4} from="left">
          <div style={{ display: "flex", alignItems: "center", gap: 36, width: 820, padding: "18px 36px", borderRadius: 24, background: `${C.panel}ee`, border: `3px solid ${C.dim}` }}>
            <Text size={60} font={F.mono} color={C.amber}>{port}</Text>
            <Text size={60} color={C.muted}>→</Text>
            <Icon name={icon} size={80} color={C.ink} />
            <Text size={52}>{name}</Text>
          </div>
        </Appear></At>
      ))}
      <Punch at={t65 + 0.5}><At x={CX} y={1080}><Appear at={t65 - 0.3} from="up">
        <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
          <Counter from={0} to={65536} t0={t65 - 0.2} t1={t65 + 0.6} size={84} color={C.mint} />
          <Text size={48} color={C.mint}>tickets per address</Text>
        </div>
      </Appear></At></Punch>
      <Sfx name="pack/writing" at={tPhone - 0.3} volume={0.25} />
      <Sfx name="pack/click-soft" at={tLaptop - 0.3} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tStill = at.word("still", 1, 2.2), tRouter = at.word("router", 1, 3.8);
  return (
    <>
      <Headline>That fixes your house</Headline>
      <At x={CX} y={520}><Appear at={0.05} from="pop"><Chip color={C.mint} size={56}>1 house ✓</Chip></Appear></At>
      {Array.from({ length: 12 }, (_, i) => (
        <At key={i} x={190 + (i % 4) * 233} y={720 + Math.floor(i / 4) * 140}><Appear at={tStill + i * 0.08} from="pop"><Icon name="Router" size={100} color={C.ink} /></Appear></At>
      ))}
      <Punch at={tRouter}><At x={CX} y={1120}><Appear at={tRouter - 0.4} from="slam"><Text size={58} color={C.coral}>still not enough real addresses</Text></Appear></At></Punch>
      <Sfx name="pack/pop" at={tStill} volume={0.25} />
      <Sfx name="pack/wrong" at={tRouter} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- provider does it one level up
const ProviderBody: React.FC = () => {
  const at = useAt();
  const tUp = at.word("up", 1, 2.0), tPrivate = 1.2, tShare = at.word("share", 1, 6.0);
  return (
    <>
      <Headline>Same trick, one level up</Headline>
      <Camera keys={[[0, { zoom: 1.15, x: CX, y: 700 }], [tUp, { zoom: 1 }]]}>
        <At x={CX} y={680}><Appear at={0.05} from="fade">
          <div style={{ width: 920, height: 480, borderRadius: 44, border: `4px dashed ${C.mint}`, background: `${C.panel}99` }} />
        </Appear></At>
        {Array.from({ length: 8 }, (_, i) => (
          <At key={i} x={210 + (i % 4) * 220} y={590 + Math.floor(i / 4) * 190}><Appear at={0.1 + i * 0.07} from="pop">
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <Icon name="Router" size={90} color={C.ink} />
              <Appear at={tPrivate - 0.2} from="fade"><Text size={34} font={F.mono} color={C.mint}>private</Text></Appear>
            </div>
          </Appear></At>
        ))}
        <At x={CX} y={400}><Appear at={tUp - 0.2} from="down"><Chip color={C.ink} size={44}>your provider</Chip></Appear></At>
      </Camera>
      <Punch at={tShare}><At x={CX} y={1060}><Appear at={tShare - 0.3} from="slam"><Chip color={C.amber} size={60}>all share {PUBLIC}</Chip></Appear></At></Punch>
      <Sfx name="pack/whoosh-fast" at={tUp - 0.3} volume={0.2} />
      <Sfx name="pack/ding" at={tShare} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tSharing = at.word("sharing", 1, 3.2);
  const icons = ["Smartphone", "Laptop", "Tv", "Tablet", "Watch", "Gamepad2"];
  return (
    <>
      <At x={CX} y={420}><Appear at={0.05} from="pop"><Stamp size={70} color={C.coral} rotate={-6}>no new addresses</Stamp></Appear></At>
      {icons.map((n, i) => {
        const a = (i / icons.length) * Math.PI * 2 - Math.PI / 2;
        return <At key={n} x={CX + Math.cos(a) * 330} y={790 + Math.sin(a) * 230}><Appear at={0.2 + i * 0.12} from="pop"><Icon name={n} size={100} color={C.ink} /></Appear></At>;
      })}
      <Punch at={tSharing}><At x={CX} y={790}><Appear at={tSharing - 0.3} from="slam"><Chip color={C.amber} size={56}>1 address</Chip></Appear></At></Punch>
      <Sfx name="pack/ding-short" at={tSharing} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const t128 = at.word("128", 1, 2.0), tEach = at.word("each", 1, 5.0);
  return (
    <>
      <Headline>The fix: IPv6</Headline>
      <At x={CX} y={400}><Appear at={0} from="pop"><Chip color={C.mint} size={48}>IP version 6</Chip></Appear></At>
      <At x={CX} y={560}><Appear at={t128 - 0.3} from="pop"><Text size={130} font={F.mono} color={C.mint}>2<sup style={{ fontSize: 66 }}>128</sup></Text></Appear></At>
      <At x={CX} y={730}><Appear at={t128 + 0.6} from="up"><Text size={64} font={F.mono}>÷ 8.3 billion people</Text></Appear></At>
      <Punch at={tEach + 0.3}><At x={CX} y={960}><Appear at={tEach - 0.3} from="pop"><Text size={150} color={C.amber} glow>= ?</Text></Appear></At></Punch>
      <Sfx name="pack/hmm" at={tEach} volume={0.25} />
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="private"><PrivateBody /></Span>
    <Span from="public"><PublicBody /></Span>
    <Span from="problem"><ProblemBody /></Span>
    <Span from="ports"><PortsBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="provider"><ProviderBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
