// "How your phone makes login codes with no signal": TOTP (RFC 6238) on HOTP (RFC 4226), with the RFC's test secret.
// claim hook -> nothing is sent -> shared secret from the QR code -> 30 s blocks since 1970 -> HMAC: 20 bytes
// -> re-hook: 48 digits, how do you get 6? -> last 4 bits = 6 -> read 4 bytes: 612,008,425 -> 008425
// -> bank does the same -> payoff -> CTA codes per day (2,880).
import React from "react";
import { Appear, At, C, Camera, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Span, Text, tween, useAt, useT } from "../kit";

const HASH = "97766a1721db247a81e94d335f623e743c8ef3c6".match(/../g)!; // HMAC-SHA-1(RFC test secret, block 59,868,720 = 30 Nov 2026 18:00 UTC)
const CODE = "008 425";

/** A phone outline with content inside. */
const Phone: React.FC<{ children?: React.ReactNode; w?: number; h?: number; offline?: boolean }> = ({ children, w = 380, h = 640, offline = false }) => (
  <div style={{ width: w, height: h, borderRadius: 52, border: `8px solid ${C.ink}`, background: C.panel, position: "relative",
    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
    {offline && <div style={{ position: "absolute", top: 34, display: "flex", gap: 14 }}><Icon name="Plane" size={52} color={C.muted} /><Icon name="WifiOff" size={52} color={C.coral} /></div>}
    {children}
  </div>
);

const CodeText: React.FC<{ size?: number; color?: string }> = ({ size = 80, color = C.amber }) => (
  <div style={{ fontFamily: F.mono, fontSize: size, color, whiteSpace: "nowrap", letterSpacing: 2 }}>{CODE}</div>
);

/** 20 hash bytes in a 5 x 4 grid. `hi` = indices to highlight, `last` highlights byte 19. */
const ByteGrid: React.FC<{ show?: number; hi?: number[]; hiColor?: string; last?: boolean; size?: number }> = ({ show = 0, hi = [], hiColor = C.amber, last = false, size = 62 }) => {
  const t = useT();
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(5, auto)", gap: 14 }}>
      {HASH.map((b, i) => {
        const o = tween(t, show + i * 0.04, show + i * 0.04 + 0.15, 0, 1);
        const isHi = hi.includes(i) || (last && i === 19);
        return (
          <div key={i} style={{ opacity: o, fontFamily: F.mono, fontSize: size, padding: "6px 16px", borderRadius: 12,
            background: isHi ? (last && i === 19 ? C.mint : hiColor) : C.panel, color: isHi ? C.bg : C.ink, border: `3px solid ${C.dim}` }}>{b}</div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const tBank = at.word("bank", 1, 2.0);
  return (
    <>
      <Riser to={tBank} volume={0.45} />
      <HookText y={270} size={96}>{"No signal.\nBank knows your **code**."}</HookText>
      <Camera keys={[[0, { zoom: 1.0 }], [at.dur, { zoom: 1.05 }]]}>
        <At x={300} y={800}><Appear at={0} from="pop"><Phone w={330} h={540} offline><CodeText size={62} /></Phone></Appear></At>
        <At x={790} y={800}><Appear at={0} from="pop"><div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
          <Icon name="Landmark" size={190} color={C.ink} stroke={1.6} />
          <Appear at={tBank - 0.15} from="slam"><CodeText size={62} /></Appear>
        </div></Appear></At>
      </Camera>
      <Sfx name="pack/ding" at={tBank} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- rule out
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tNothing = at.word("Nothing", 1, 0.2), tSame = at.word("same", 1, 2.8), tMoment = at.word("moment", 1, 4.4);
  return (
    <>
      <Headline>Nothing is sent</Headline>
      <At x={540} y={560}><Appear at={tNothing} from="pop"><div style={{ display: "flex", alignItems: "center", gap: 60 }}>
        <Icon name="Landmark" size={150} color={C.ink} stroke={1.6} />
        <div style={{ position: "relative" }}><Icon name="MessageSquare" size={120} color={C.muted} />
          <div style={{ position: "absolute", left: -10, right: -10, top: 54, height: 12, background: C.coral, transform: "rotate(-20deg)", borderRadius: 6 }} /></div>
        <Icon name="Smartphone" size={150} color={C.ink} stroke={1.6} />
      </div></Appear></At>
      <At x={540} y={850}><Appear at={tSame - 0.3} from="up"><Chip color={C.mint} size={64}>same math</Chip></Appear></At>
      <At x={540} y={1030}><Appear at={tMoment - 0.3} from="up"><Chip color={C.amber} size={64}>same moment</Chip></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- shared secret
const SecretBody: React.FC = () => {
  const at = useAt();
  const tQR = at.word("QR", 1, 1.0), tSecret = at.word("secret", 1, 2.6), t20 = at.word("20", 1, 3.4);
  return (
    <>
      <Headline>One shared secret</Headline>
      <At x={540} y={520}><Appear at={tQR - 0.3} from="pop"><Icon name="QrCode" size={260} color={C.ink} stroke={1.5} /></Appear></At>
      <At x={540} y={790}><Appear at={tSecret - 0.2} from="up"><div style={{ display: "flex", gap: 40 }}>
        <Chip color={C.panel} text={C.ink} size={48}>your phone 🔑</Chip><Chip color={C.panel} text={C.ink} size={48}>the bank 🔑</Chip></div></Appear></At>
      <At x={540} y={1000}><Appear at={t20 - 0.2} from="slam"><Text size={70} color={C.amber}>20 random bytes</Text></Appear></At>
      <Sfx name="pack/click-metal" at={tSecret} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- 30 s blocks
const ClockBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t30 = at.word("30", 1, 1.2), t1970 = at.word("1970", 1, 2.6), t60 = at.word("60", 1, 4.6);
  const frac = (t * 0.6) % 1;
  return (
    <>
      <Headline>Step 1: count the blocks</Headline>
      <At x={540} y={520}><div style={{ position: "relative", width: 260, height: 260 }}>
        <svg width={260} height={260} viewBox="-130 -130 260 260">
          <circle r={120} fill={C.panel} stroke={C.dim} strokeWidth={8} />
          <circle r={100} fill="none" stroke={C.amber} strokeWidth={18} pathLength={1} strokeDasharray={`${frac} 1`} transform="rotate(-90)" />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.bold, fontSize: 64, color: C.ink }}>30 s</div>
      </div></At>
      <At x={540} y={760}><Appear at={t30 - 0.2} from="pop"><Text size={56} color={C.muted}>one block = 30 seconds</Text></Appear></At>
      <At x={540} y={880}><Appear at={t1970 - 0.3} from="up"><Text size={56} color={C.ink}>since 1 Jan 1970</Text></Appear></At>
      <At x={540} y={1040}><Appear at={t1970 - 0.1} from="fade"><Counter from={1} to={59868720} t0={t1970} t1={t60 + 0.2} size={96} color={C.amber} comma /></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- hash
const HashBody: React.FC = () => {
  const at = useAt();
  const tBlend = at.word("Blend", 1, 1.0), tHash = at.word("hash", 1, 2.6), tNoise = at.word("noise", 1, 4.2);
  return (
    <>
      <Headline>Step 2: blend them</Headline>
      <At x={540} y={440}><Appear at={tBlend - 0.2} from="pop"><div style={{ display: "flex", gap: 24, alignItems: "center" }}>
        <Chip color={C.panel} text={C.ink} size={50}>secret 🔑</Chip><Text size={60} color={C.muted}>+</Text><Chip color={C.panel} text={C.amber} size={50}>59,868,720</Chip>
      </div></Appear></At>
      <At x={540} y={570}><Appear at={tHash - 0.3} from="drop"><Chip color={C.mint} size={50}>hash (HMAC-SHA-1)</Chip></Appear></At>
      <At x={540} y={860}><ByteGrid show={tHash + 0.1} size={58} /></At>
      <At x={540} y={1110}><Appear at={tNoise - 0.3} from="up"><Text size={56} color={C.muted}>20 bytes of noise</Text></Appear></At>
      <Sfx name="pack/hacking" at={tHash} dur={1.2} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const t49 = at.word("48", 1, 1.6), t6 = at.word("6", 1, 3.0);
  return (
    <>
      <Headline color={C.amber}>48 digits → 6?</Headline>
      <At x={540} y={620}><Appear at={t49 - 0.3} from="pop"><div style={{ width: 900, fontFamily: F.mono, fontSize: 60, color: C.ink, wordBreak: "break-all", textAlign: "center", lineHeight: 1.15 }}>
        864698336101631964203343661904289044459844203462</div></Appear></At>
      <Punch at={t6}>
        <At x={540} y={1000}><Appear at={t6 - 0.2} from="slam" sfx="pack/suspense-sting" volume={0.35}><Text size={110} color={C.amber} glow>? ? ? ? ? ?</Text></Appear></At>
      </Punch>
    </>
  );
};

// ---------------------------------------------------------------- offset
const OffsetBody: React.FC = () => {
  const at = useAt();
  const tLast = at.word("last", 1, 1.0), tBits = at.word("bits", 1, 2.4), t11 = at.word("6", 1, 3.8);
  return (
    <>
      <Headline>The last byte says where</Headline>
      <At x={540} y={560}><ByteGrid last={tLast > 0} size={58} /></At>
      <At x={540} y={830}><Appear at={tBits - 0.3} from="up"><div style={{ fontFamily: F.mono, fontSize: 66, color: C.ink, whiteSpace: "nowrap" }}>
        c6 = 1100 <span style={{ color: C.mint }}>0110</span></div></Appear></At>
      <At x={540} y={1020}><Appear at={t11 - 0.25} from="slam"><Chip color={C.mint} size={70}>0110 = 6</Chip></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- read 4 bytes, keep 6 digits
const ReadBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tRead = at.word("Read", 1, 0.3), tBillion = at.word("612", 1, 2.4), tKeep = at.word("Keep", 1, 3.4), tCode = at.word("code", 1, 5.4);
  return (
    <>
      <Headline>Read 4 bytes from byte 6</Headline>
      <At x={540} y={510}><ByteGrid hi={tRead >= 0 ? [6, 7, 8, 9] : []} size={52} /></At>
      <At x={540} y={790}><Appear at={tBillion - 0.6} from="up"><div style={{ fontFamily: F.mono, fontSize: 78, color: C.ink, whiteSpace: "nowrap" }}>
        612,<span style={{ color: t >= tKeep ? C.amber : C.ink }}>008,425</span></div></Appear></At>
      <Punch at={tCode}>
        <At x={540} y={1030}><Appear at={tKeep} from="slam"><div style={{ background: C.amber, borderRadius: 20, padding: "8px 34px" }}><CodeText size={100} color={C.bg} /></div></Appear></At>
      </Punch>
      <Sfx name="pack/ding" at={tKeep + 0.1} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- the bank
const BankBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tSame = at.word("same", 2, 2.6), tTicks = at.word("ticks", 1, 5.0);
  const changed = t >= tTicks;
  const code = (c: string) => <div style={{ fontFamily: F.mono, fontSize: 56, color: changed ? C.mint : C.amber, whiteSpace: "nowrap" }}>{c}</div>;
  return (
    <>
      <Headline>The bank does the same</Headline>
      <At x={300} y={720}><Appear at={0.05} from="left"><Phone w={320} h={480}>{code(changed ? "931 660" : CODE)}</Phone></Appear></At>
      <At x={790} y={720}><Appear at={0.2} from="right"><div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <Icon name="Landmark" size={170} color={C.ink} stroke={1.6} />
        <Appear at={tSame - 0.3} from="pop">{code(changed ? "931 660" : CODE)}</Appear>
      </div></Appear></At>
      <At x={540} y={1060}><Appear at={tSame} from="slam"><Chip color={C.mint} size={56}>{changed ? "next block: new code" : "match ✓"}</Chip></Appear></At>
      <Sfx name="pack/correct" at={tSame} volume={0.3} />
      <Sfx name="pack/click-mech" at={tTicks} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tClock = at.word("clock", 1, 1.4), tPlane = at.word("plane", 1, 3.6);
  return (
    <>
      <At x={540} y={430}><Appear at={0.05} from="pop"><div style={{ display: "flex", gap: 30, alignItems: "center" }}>
        <Chip color={C.panel} text={C.ink} size={64}>secret</Chip><Text size={70} color={C.muted}>+</Text>
        <Appear at={tClock - 0.3} from="pop"><Chip color={C.panel} text={C.ink} size={64}>clock</Chip></Appear></div></Appear></At>
      <At x={540} y={600}><Appear at={tClock} from="slam"><Text size={84} color={C.amber}>= the whole message</Text></Appear></At>
      <At x={540} y={880}><Appear at={tPlane - 0.4} from="right"><Icon name="Plane" size={240} color={C.mint} glow stroke={1.6} /></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tDay = at.word("day", 1, 2.4);
  return (
    <>
      <Headline>Your turn</Headline>
      <At x={540} y={640}><Appear at={0.1} from="pop"><Phone w={330} h={500}><Icon name="Clock" size={110} color={C.ink} /><CodeText size={58} /></Phone></Appear></At>
      <At x={540} y={1060}><Appear at={tDay - 0.4} from="up"><Text size={62} color={C.amber}>how many codes in one day?</Text></Appear></At>
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="secret"><SecretBody /></Span>
    <Span from="clock"><ClockBody /></Span>
    <Span from="hash"><HashBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="offset"><OffsetBody /></Span>
    <Span from="read"><ReadBody /></Span>
    <Span from="bank"><BankBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
