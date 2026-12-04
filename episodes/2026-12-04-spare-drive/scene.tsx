// "How one spare drive brings back any dead drive": XOR parity (RAID 5).
// claim hook -> no copies -> 4 drives, first bits 1 0 1 1 -> fifth drive stores "odd?" -> every column even
// -> drive 3 dies -> re-hook -> count what's left: 3, odd -> missing bit 1 -> every bit, any drive -> 25% not double -> CTA: two drives?
import React from "react";
import { Appear, At, C, Chip, F, Headline, HookText, Icon, Punch, Riser, Sfx, Shake, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const BYTES = ["10110010", "01100101", "11010110", "10011100"];
const PARITY = "10011101"; // XOR of the four, from verify.py
const ROWS = [...BYTES, PARITY];
const LABEL = ["1", "2", "3", "4", "P"];

type RowProps = {
  bits: string;
  label: string;
  dead?: boolean;
  hideBits?: boolean;
  hiCol?: number | null;
  shown?: number; // how many bits are visible (left to right)
  color?: string;
  cell?: number;
  bitColor?: (k: number) => string | undefined;
};
/** One drive drawn as a row: a drive icon with its label, then its bits. */
const DriveRow: React.FC<RowProps> = ({ bits, label, dead = false, hideBits = false, hiCol = null, shown = 8, color = C.ink, cell = 64, bitColor }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: dead ? 0.45 : 1 }}>
    <div style={{ width: 120, height: cell + 8, borderRadius: 12, background: label === "P" ? C.mint : C.panel, border: `3px solid ${dead ? C.coral : color}`,
      display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
      <Icon name={dead ? "HardDriveDownload" : "HardDrive"} size={36} color={label === "P" ? C.bg : dead ? C.coral : C.ink} />
      <span style={{ fontFamily: F.bold, fontSize: 40, color: label === "P" ? C.bg : C.ink }}>{label}</span>
    </div>
    <div style={{ display: "flex", gap: 6 }}>
      {bits.split("").map((b, k) => (
        <div key={k} style={{ width: cell, height: cell + 8, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
          background: hiCol === k ? `${C.amber}33` : `${C.ink}0d`, border: hiCol === k ? `3px solid ${C.amber}` : `2px solid ${C.ink}1a`, boxSizing: "border-box",
          fontFamily: F.mono, fontSize: cell * 0.62, color: bitColor?.(k) ?? (dead ? C.coral : C.ink) }}>
          {k < shown ? (hideBits ? "?" : b) : ""}
        </div>
      ))}
    </div>
  </div>
);

const Stack: React.FC<{ rows: RowProps[]; gap?: number }> = ({ rows, gap = 22 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap }}>{rows.map((r, k) => <DriveRow key={k} {...r} />)}</div>
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const at = useAt();
  const t = useT();
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={250} size={104}>{"1 drive dies.\n**0 bytes lost.**"}</HookText>
      <At x={CX} y={780}>
        <Appear at={0} from="up"><div style={{ display: "flex", gap: 22 }}>
          {LABEL.map((l, k) => (
            <div key={k} style={{ transform: k === 2 && t > 0.5 && t < 1.1 ? `translateX(${Math.sin(t * 60) * 12}px)` : undefined }}>
                <div style={{ width: 150, height: 300, borderRadius: 18, background: l === "P" ? C.mint : C.panel, border: `4px solid ${k === 2 ? C.coral : C.ink}`,
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-around" }}>
                  <Icon name={k === 2 ? "HardDriveDownload" : "HardDrive"} size={80} color={l === "P" ? C.bg : k === 2 ? C.coral : C.ink} />
                  <span style={{ fontFamily: F.bold, fontSize: 56, color: l === "P" ? C.bg : C.ink }}>{l}</span>
                </div>
            </div>
          ))}
        </div></Appear>
      </At>
      <At x={CX} y={1060}><Appear at={0.6} from="pop"><Chip color={C.amber} size={52}>rebuilt, bit for bit</Chip></Appear></At>
      <Sfx name="pack/glitch" at={0.5} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- no copies
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tCopy = at.word("copy", 1, 0.9), tDouble = at.word("double", 1, 2.4), tOne = at.word("one", 1, 4.2);
  return (
    <>
      <Headline>No copies</Headline>
      <At x={CX} y={560}><Appear at={tCopy - 0.2} from="pop">
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          {[0, 1, 2, 3].map((k) => <Icon key={k} name="HardDrive" size={90} color={C.ink} />)}
          <Text size={60} color={C.muted}>+</Text>
          {[0, 1, 2, 3].map((k) => <Icon key={k} name="HardDrive" size={90} color={C.coral} />)}
        </div>
      </Appear></At>
      <At x={CX} y={700}><Appear at={tDouble - 0.2} from="up"><Text size={60} color={C.coral}>a copy: ×2 the cost</Text></Appear></At>
      <At x={CX} y={930}><Appear at={tOne - 0.4} from="slam">
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          {[0, 1, 2, 3].map((k) => <Icon key={k} name="HardDrive" size={90} color={C.ink} />)}
          <Text size={60} color={C.muted}>+</Text>
          <Icon name="HardDrive" size={90} color={C.mint} />
        </div>
      </Appear></At>
      <At x={CX} y={1070}><Appear at={tOne} from="up"><Text size={56} color={C.mint}>this: one extra drive</Text></Appear></At>
      <Sfx name="pack/wrong" at={tDouble} volume={0.2} />
      <Sfx name="pack/ding" at={tOne} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- 4 drives, first bits 1 0 1 1
const ContextBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tTake = at.word("Take", 1, 2.0);
  const shown = Math.floor(tween(t, 0.2, 1.4, 0, 8));
  const hi = t > tTake ? 0 : null;
  return (
    <>
      <Headline>Your files, on 4 drives</Headline>
      <At x={CX} y={680}>
        <Stack rows={BYTES.map((b, k) => ({ bits: b, label: LABEL[k], shown, hiCol: hi }))} />
      </At>
      <At x={CX} y={1030}><Appear at={tTake + 0.3} from="pop"><Chip color={C.amber} size={56}>1, 0, 1, 1</Chip></Appear></At>
      <Sfx name="pack/digits" at={0.2} volume={0.2} dur={1.2} />
    </>
  );
};

// ---------------------------------------------------------------- the fifth drive: odd?
const ParityBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tFifth = at.word("fifth", 1, 0.6), tOdd = at.word("odd", 1, 3.2), tThree = at.word("three", 1, 4.6), tWrite = at.word("write", 1, 5.6);
  const pShown = t > tWrite - 0.1 ? 1 : 0;
  return (
    <>
      <Headline>Drive 5: is it odd?</Headline>
      <At x={CX} y={700}>
        <Stack rows={[
          ...BYTES.map((b, k) => ({ bits: b, label: LABEL[k], hiCol: 0 as number | null })),
          { bits: PARITY, label: "P", hiCol: 0, shown: pShown, bitColor: (k: number) => (k === 0 ? C.amber : undefined) },
        ]} />
      </At>
      <At x={CX} y={360}><Appear at={tOdd - 0.3} out={tThree - 0.2} from="pop"><Text size={52} color={C.muted}>count the ones: odd → 1, even → 0</Text></Appear></At>
      <At x={CX} y={360}><Appear at={tThree - 0.2} from="pop"><Text size={60} color={C.amber}>three ones: odd → 1</Text></Appear></At>
      <Sfx name="pack/pop" at={tFifth} volume={0.3} />
      <Sfx name="pack/ding-short" at={tWrite} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- every column even
const EvenBody: React.FC = () => {
  const t = useT();
  const shown = Math.floor(tween(t, 0.1, 1.2, 1, 8));
  const sweep = Math.min(7, Math.floor(tween(t, 1.2, 3.0, 0, 8)));
  return (
    <>
      <Headline>Every column: even</Headline>
      <At x={CX} y={700}>
        <Stack rows={[
          ...BYTES.map((b, k) => ({ bits: b, label: LABEL[k], hiCol: t > 1.2 ? sweep : 0 })),
          { bits: PARITY, label: "P", hiCol: t > 1.2 ? sweep : 0, shown },
        ]} />
      </At>
      <Sfx name="pack/digits-2" at={0.1} volume={0.2} dur={1.0} />
    </>
  );
};

// ---------------------------------------------------------------- drive 3 dies
const DiesBody: React.FC = () => (
  <>
    <Shake at={0.15}><At x={CX} y={700}>
      <Stack rows={ROWS.map((b, k) => ({ bits: b, label: LABEL[k], dead: k === 2, hideBits: k === 2 }))} />
    </At></Shake>
    <At x={CX} y={360}><Appear at={0.1} from="slam"><Text size={80} color={C.coral}>drive 3: dead</Text></Appear></At>
    <Sfx name="pack/reboot-fail" at={0.1} volume={0.3} />
  </>
);

// ---------------------------------------------------------------- re-hook
const RehookBody: React.FC = () => {
  const at = useAt();
  const tHow = at.word("how", 1, 2.6);
  return (
    <>
      <At x={CX} y={700}>
        <Stack rows={ROWS.map((b, k) => ({ bits: b, label: LABEL[k], dead: k === 2, hideBits: k === 2 }))} />
      </At>
      <At x={CX} y={360}><Appear at={0.1} from="pop"><Text size={56} color={C.muted}>drive P has no copy of drive 3</Text></Appear></At>
      <At x={CX} y={1080}><Appear at={tHow - 0.3} from="slam"><Text size={84} color={C.amber}>so how?</Text></Appear></At>
      <Sfx name="pack/suspense-sting" at={tHow} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- count what's left
const CountBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tThree = at.word("three", 1, 1.4), tEven = at.word("even", 1, 3.0), tOne = at.word("1", 1, 4.6);
  return (
    <>
      <Headline>Count what's left</Headline>
      <At x={CX} y={700}>
        <Stack rows={ROWS.map((b, k) => ({
          bits: k === 2 ? (t > tOne - 0.1 ? "1???????" : "????????") : b, label: LABEL[k], dead: k === 2 && t < tOne - 0.1, hiCol: 0,
          bitColor: k === 2 ? (kk: number) => (kk === 0 && t > tOne - 0.1 ? C.amber : C.coral) : undefined,
        }))} />
      </At>
      <At x={CX} y={360}><Appear at={tThree - 0.3} out={tEven - 0.2} from="pop"><Text size={60} color={C.ink}>1 + 0 + 1 + 1 = 3 ones</Text></Appear></At>
      <At x={CX} y={360}><Appear at={tEven - 0.2} out={tOne - 0.2} from="pop"><Text size={60} color={C.coral}>3 is odd: one is missing</Text></Appear></At>
      <Punch at={tOne}><At x={CX} y={360}><Appear at={tOne - 0.2} from="slam"><Text size={70} color={C.amber} glow>the missing bit: 1</Text></Appear></At></Punch>
      <Sfx name="pack/correct" at={tOne} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- rebuild every bit
const RebuildBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tExact = at.word("exactly", 1, 2.4), tAny = at.word("any", 1, 3.4);
  const n = Math.floor(tween(t, 0.2, tExact, 1, 8));
  const bits = BYTES[2].slice(0, n) + "?".repeat(8 - n);
  return (
    <>
      <Headline>Bit by bit</Headline>
      <At x={CX} y={700}>
        <Stack rows={ROWS.map((b, k) => ({
          bits: k === 2 ? bits : b, label: LABEL[k], hiCol: Math.min(7, n - 1),
          bitColor: k === 2 ? (kk: number) => (kk < n ? C.mint : C.coral) : undefined,
        }))} />
      </At>
      <At x={CX} y={1080}><Appear at={tAny - 0.2} from="pop"><Chip color={C.mint} size={52}>any drive, even P</Chip></Appear></At>
      <Sfx name="pack/data-transfer" at={0.2} volume={0.2} dur={tExact} />
      <Sfx name="pack/access-granted" at={tExact} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const at = useAt();
  const tQuarter = at.word("quarter", 1, 2.0), tRaid = at.word("RAID", 1, 3.8);
  return (
    <>
      <Headline>One protects four</Headline>
      <At x={CX} y={580}>
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          {[0, 1, 2, 3].map((k) => <Icon key={k} name="HardDrive" size={110} color={C.ink} />)}
          <Text size={70} color={C.muted}>+</Text>
          <Icon name="HardDrive" size={110} color={C.mint} />
        </div>
      </At>
      <Punch at={tQuarter}><At x={CX} y={820}><Appear at={tQuarter - 0.3} from="slam">
        <div style={{ display: "flex", gap: 30, alignItems: "baseline" }}>
          <Text size={130} color={C.amber} glow>+25%</Text><Text size={60} color={C.muted}>not ×2</Text>
        </div>
      </Appear></At></Punch>
      <At x={CX} y={1040}><Appear at={tRaid - 0.2} from="up"><Text size={70} color={C.mint}>RAID 5</Text></Appear></At>
      <Sfx name="pack/hit-low" at={tQuarter} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => (
  <>
    <At x={CX} y={700}>
      <Stack rows={ROWS.map((b, k) => ({ bits: b, label: LABEL[k], dead: k === 1 || k === 2, hideBits: k === 1 || k === 2 }))} />
    </At>
    <At x={CX} y={1080}><Appear at={0.3} from="pop"><Text size={60} color={C.amber}>two at once?</Text></Appear></At>
    <Sfx name="pack/glitch-2" at={0.2} volume={0.25} />
  </>
);

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="context"><ContextBody /></Span>
    <Span from="parity"><ParityBody /></Span>
    <Span from="even"><EvenBody /></Span>
    <Span from="dies"><DiesBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="count"><CountBody /></Span>
    <Span from="rebuild"><RebuildBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
