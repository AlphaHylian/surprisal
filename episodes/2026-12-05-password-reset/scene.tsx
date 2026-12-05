// "Why a site can't tell you your password": salted, slow hashing.
// claim hook -> not hidden, thrown away -> fingerprint -> hash hunter2 -> one letter changes everything
// -> login compares fingerprints -> re-hook: leaked + common list -> salt -> slow (4,096 rounds) -> reset link -> CTA
import React from "react";
import { Appear, Arrow, At, C, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const H2 = ["f52fbd32b2b3b86f", "f88ef6c490628285", "f482af15ddcb2954", "1f94bcf526a3f6c7"]; // sha256("hunter2"), verify.py
const H3 = ["fb8c2e2b85ca81eb", "4350199faddd983c", "b26af3064614e737", "ea9f479621cfa57a"]; // sha256("hunter3")

/** A login card: email line, password dots, button, and an optional "Forgot password?" link. */
const LoginCard: React.FC<{ forgot?: boolean; glow?: boolean }> = ({ forgot = true, glow = false }) => (
  <div style={{ width: 640, padding: 40, borderRadius: 28, background: C.panel, border: `3px solid ${glow ? C.amber : C.ink}33`,
    display: "flex", flexDirection: "column", gap: 26, boxSizing: "border-box" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <Icon name="Lock" size={56} color={C.mint} /><span style={{ fontFamily: F.bold, fontSize: 52, color: C.ink }}>Log in</span>
    </div>
    <div style={{ height: 86, borderRadius: 14, background: `${C.ink}12`, display: "flex", alignItems: "center", paddingLeft: 26,
      fontFamily: F.mono, fontSize: 56, color: C.ink, letterSpacing: 8 }}>••••••••</div>
    {forgot && <span style={{ fontFamily: F.bold, fontSize: 46, color: C.amber, textDecoration: "underline" }}>Forgot password?</span>}
  </div>
);

/** The hash as four mono rows of 16 hex characters; chars that differ from `other` are amber. */
const HashBlock: React.FC<{ rows: string[]; other?: string[]; shown?: number; size?: number; color?: string }> = ({ rows, other, shown = 64, size = 50, color = C.ink }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "22px 30px", borderRadius: 18, background: `${C.ink}0d` }}>
    {rows.map((r, i) => (
      <div key={i} style={{ fontFamily: F.mono, fontSize: size, letterSpacing: 2, whiteSpace: "nowrap" }}>
        {r.split("").map((ch, j) => {
          const k = i * 16 + j;
          const diff = other && other[i][j] !== ch;
          return <span key={j} style={{ color: diff ? C.amber : color, opacity: k < shown ? 1 : 0 }}>{ch}</span>;
        })}
      </div>
    ))}
  </div>
);

const Pw: React.FC<{ children: string; color?: string; size?: number }> = ({ children, color = C.ink, size = 64 }) => (
  <div style={{ padding: "14px 34px", borderRadius: 16, border: `3px solid ${color}`, fontFamily: F.mono, fontSize: size, color, whiteSpace: "nowrap" }}>{children}</div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={260} size={100}>{"Forgot it?\n**They never knew it.**"}</HookText>
      <At x={CX} y={720}><Appear at={0} from="up"><LoginCard glow /></Appear></At>
      <At x={CX} y={1060}><Appear at={0.7} from="pop"><Chip color={C.coral} size={50}>"we can't show your password"</Chip></Appear></At>
      <Sfx name="pack/click" at={0.4} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- not hidden: thrown away
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  const tSafe = at.word("safe", 1, 1.6), tAway = at.word("away", 1, 3.2);
  const fall = tween(t, tAway, tAway + 0.8, 0, 260);
  return (
    <>
      <Headline>Not hidden</Headline>
      <At x={340} y={600}><Appear at={0.1} from="pop">
        <div style={{ position: "relative" }}>
          <Icon name="Vault" size={220} color={t > tSafe ? C.coral : C.ink} />
          {t > tSafe && <div style={{ position: "absolute", left: -10, top: 100, width: 240, height: 12, background: C.coral, transform: "rotate(-30deg)", borderRadius: 6 }} />}
        </div>
      </Appear></At>
      <At x={760} y={480 + fall}><Appear at={0.3} from="up"><Pw>hunter2</Pw></Appear></At>
      <At x={760} y={920}><Appear at={tAway - 0.5} from="pop"><Icon name="Trash2" size={200} color={C.amber} /></Appear></At>
      <Sfx name="pack/wrong" at={tSafe} volume={0.2} />
      <Sfx name="pack/whoosh-mid" at={tAway} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- a fingerprint
const ContextBody: React.FC = () => (
  <>
    <Headline>A fingerprint instead</Headline>
    <Punch at={0.4}><At x={CX} y={680}><Appear at={0.05} from="pop"><Icon name="FingerprintPattern" size={420} color={C.mint} glow /></Appear></At></Punch>
    <Sfx name="pack/processing" at={0.1} volume={0.3} dur={1.2} />
  </>
);

// ---------------------------------------------------------------- hash hunter2
const HashBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tHunter = at.word("Hunter", 1, 1.6), t64 = at.word("64", 1, 2.6);
  const shown = Math.floor(tween(t, tHunter + 0.3, t64 + 0.6, 0, 64));
  return (
    <>
      <Headline>Hash it</Headline>
      <At x={CX} y={440}><Appear at={0.1} from="up"><Pw>hunter2</Pw></Appear></At>
      <Arrow x1={CX} y1={520} x2={CX} y2={640} t0={tHunter} t1={tHunter + 0.3} color={C.mint} />
      <At x={CX} y={830}><HashBlock rows={H2} shown={shown} /></At>
      <At x={CX} y={1080}><Appear at={t64 - 0.1} from="pop"><Chip color={C.amber} size={52}>64 characters</Chip></Appear></At>
      <Sfx name="pack/digits" at={tHunter + 0.3} volume={0.2} dur={1.0} />
    </>
  );
};

// ---------------------------------------------------------------- one letter
const OnecharBody: React.FC = () => {
  const at = useAt();
  const tAlmost = at.word("almost", 1, 1.2), tBack = at.word("backwards", 1, 3.6);
  return (
    <>
      <Headline>One letter changed</Headline>
      <At x={CX} y={400}><Appear at={0.1} from="pop">
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
          <Pw size={52}>hunter2</Pw><Text size={56} color={C.muted}>→</Text><Pw size={52} color={C.amber}>hunter3</Pw>
        </div>
      </Appear></At>
      <At x={CX} y={700}><HashBlock rows={H3} other={tAlmost > 0 ? H2 : undefined} size={50} /></At>
      <At x={CX} y={930}><Appear at={tAlmost} from="pop"><Text size={56} color={C.amber}>61 of 64 changed</Text></Appear></At>
      <At x={CX} y={1080}><Appear at={tBack - 0.5} from="slam"><Chip color={C.coral} size={50}>no way back</Chip></Appear></At>
      <Sfx name="pack/glitch" at={tAlmost} volume={0.25} />
      <Sfx name="pack/thud-heavy" at={tBack - 0.4} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- login: compare fingerprints
const LoginBody: React.FC = () => {
  const at = useAt();
  const tHash = at.word("hashes", 1, 1.4), tSame = at.word("Same", 1, 2.6), tIn = at.word("in", 2, 3.6);
  return (
    <>
      <Headline>Log in: compare</Headline>
      <At x={290} y={450}><Appear at={0.1} from="left"><Text size={46} color={C.muted}>you type</Text></Appear></At>
      <At x={290} y={540}><Appear at={0.1} from="left"><Pw size={50}>hunter2</Pw></Appear></At>
      <At x={790} y={450}><Appear at={0.1} from="right"><Text size={46} color={C.muted}>site has</Text></Appear></At>
      <At x={790} y={540}><Appear at={0.1} from="right"><Pw size={50} color={C.mint}>f52fbd32…</Pw></Appear></At>
      <Arrow x1={290} y1={610} x2={290} y2={740} t0={tHash} t1={tHash + 0.3} color={C.ink} />
      <At x={290} y={800}><Appear at={tHash + 0.2} from="pop"><Pw size={50}>f52fbd32…</Pw></Appear></At>
      <At x={540} y={800}><Appear at={tSame - 0.1} from="pop"><Text size={70} color={C.mint}>=</Text></Appear></At>
      <At x={790} y={800}><Appear at={tSame - 0.1} from="pop"><Pw size={50} color={C.mint}>f52fbd32…</Pw></Appear></At>
      <Punch at={tIn}><At x={CX} y={1040}><Appear at={tIn - 0.3} from="slam"><Chip color={C.mint} size={60}>you're in</Chip></Appear></At></Punch>
      <Sfx name="pack/access-granted" at={tIn - 0.2} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- re-hook: leaked + common list
const LIST = ["123456", "password", "qwerty", "hunter2"];
const RehookBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tHacked = at.word("hacked", 1, 1.0), tList = at.word("list", 1, 2.4), tEvery = at.word("every", 1, 4.2);
  const lit = t > tEvery;
  return (
    <>
      <Shake at={tHacked}><At x={300} y={680}><Appear at={0.1} from="left">
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {["ana", "ben", "cai", "dee"].map((u, k) => (
            <div key={k} style={{ display: "flex", gap: 14, fontFamily: F.mono, fontSize: 44, padding: "8px 16px", borderRadius: 10,
              background: lit && (k === 1 || k === 3) ? `${C.coral}40` : `${C.ink}0d`, color: C.ink, whiteSpace: "nowrap" }}>
              <span style={{ color: C.muted }}>{u}</span><span>{k === 1 || k === 3 ? "f52fbd32" : ["48486e15", "", "c4bbcb1f", ""][k]}</span>
            </div>
          ))}
        </div>
      </Appear></At></Shake>
      <At x={CX} y={330}><Appear at={tHacked - 0.2} from="slam"><Text size={74} color={C.coral}>leaked</Text></Appear></At>
      <At x={810} y={680}><Appear at={tList - 0.2} from="right">
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {LIST.map((p, k) => (
            <div key={k} style={{ fontFamily: F.mono, fontSize: 44, padding: "8px 16px", borderRadius: 10, whiteSpace: "nowrap",
              background: lit && k === 3 ? `${C.coral}40` : `${C.ink}0d`, color: C.ink }}>{p}</div>
          ))}
        </div>
      </Appear></At>
      <At x={CX} y={1060}><Appear at={tEvery} from="pop"><Text size={56} color={C.coral}>one list, every account</Text></Appear></At>
      <Sfx name="pack/glitch-2" at={tHacked} volume={0.3} />
      <Sfx name="pack/access-denied" at={tEvery} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- salt
const SaltBody: React.FC = () => {
  const at = useAt();
  const t16 = at.word("16", 1, 1.4), tDiff = at.word("different", 1, 3.4), tOver = at.word("over", 1, 5.4);
  return (
    <>
      <Headline>Add salt</Headline>
      <At x={CX} y={420}><Appear at={t16 - 0.2} from="pop"><Chip color={C.mint} size={50}>16 random bytes per user</Chip></Appear></At>
      {[0, 1].map((k) => (
        <At key={k} x={CX} y={610 + k * 200}><Appear at={tDiff - 0.6 + k * 0.2} from={k ? "right" : "left"}>
          <div style={{ display: "flex", gap: 20, alignItems: "center", whiteSpace: "nowrap" }}>
            <span style={{ fontFamily: F.mono, fontSize: 44, color: C.mint }}>{k ? "salt B" : "salt A"}</span>
            <span style={{ fontFamily: F.mono, fontSize: 44, color: C.ink }}>+ hunter2 →</span>
            <span style={{ fontFamily: F.mono, fontSize: 48, color: C.amber }}>{k ? "d68a9313" : "e8d1e185"}</span>
          </div>
        </Appear></At>
      ))}
      <At x={CX} y={1060}><Appear at={tOver - 0.3} from="slam"><Text size={56} color={C.ink}>start over, every account</Text></Appear></At>
      <Sfx name="pack/pop" at={t16} volume={0.3} />
      <Sfx name="pack/ding" at={tDiff} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- slow on purpose
const SlowBody: React.FC = () => {
  const at = useAt();
  const tRep = at.word("repeats", 1, 2.0), tGuess = at.word("guess", 1, 4.8);
  return (
    <>
      <Headline>Slow on purpose</Headline>
      <At x={CX} y={520}><Appear at={0.1} from="pop"><Icon name="Hourglass" size={180} color={C.mint} /></Appear></At>
      <Punch at={tRep + 1.2}><At x={CX} y={770}><Counter from={1} to={4096} t0={tRep} t1={tRep + 1.2} size={130} color={C.amber} comma /></At></Punch>
      <At x={CX} y={880}><Appear at={tRep} from="up"><Text size={50} color={C.muted}>rounds (bcrypt)</Text></Appear></At>
      <At x={CX} y={1060}><Appear at={tGuess - 0.5} from="pop"><Chip color={C.coral} size={52}>every guess pays it</Chip></Appear></At>
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tReset = at.word("reset", 1, 2.6);
  return (
    <>
      <Headline>Nothing to send</Headline>
      <At x={CX} y={560}><Appear at={0.1} from="up">
        <div style={{ display: "flex", flexDirection: "column", gap: 12, fontFamily: F.mono, fontSize: 44, whiteSpace: "nowrap" }}>
          <div style={{ display: "flex", gap: 28, color: C.muted }}><span>user</span><span>salt</span><span>fingerprint</span></div>
          <div style={{ display: "flex", gap: 28, color: C.ink }}><span>you </span><span>e8d1…</span><span>$2b$12$…</span></div>
        </div>
      </Appear></At>
      <At x={CX} y={720}><Appear at={0.6} from="pop"><Text size={50} color={C.coral}>no password column</Text></Appear></At>
      <Punch at={tReset}><At x={CX} y={930}><Appear at={tReset - 0.3} from="slam">
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          <Icon name="Mail" size={110} color={C.amber} /><Text size={76} color={C.amber} glow>reset link</Text>
        </div>
      </Appear></At></Punch>
      <Sfx name="pack/correct" at={tReset} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => {
  const at = useAt();
  const tTell = at.word("tell", 1, 3.2);
  return (
    <>
      <At x={CX} y={620}><Appear at={0.1} from="up">
        <div style={{ width: 760, padding: 36, borderRadius: 24, background: C.panel, display: "flex", flexDirection: "column", gap: 20, boxSizing: "border-box" }}>
          <div style={{ display: "flex", gap: 18, alignItems: "center" }}><Icon name="Mail" size={60} color={C.ink} />
            <span style={{ fontFamily: F.bold, fontSize: 46, color: C.ink }}>Your password is:</span></div>
          <span style={{ fontFamily: F.mono, fontSize: 64, color: C.coral }}>hunter2</span>
        </div>
      </Appear></At>
      <At x={CX} y={1000}><Appear at={tTell - 0.4} from="pop"><Text size={84} color={C.amber}>what does that tell you?</Text></Appear></At>
      <Sfx name="pack/message" at={0.2} volume={0.3} />
    </>
  );
};

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="hash"><HashBody /></Span>
    <Span from="onechar"><OnecharBody /></Span>
    <Span from="login"><LoginBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="salt"><SaltBody /></Span>
    <Span from="slow"><SlowBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
