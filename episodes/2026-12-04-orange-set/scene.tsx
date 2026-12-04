// "Orange or dark blue? Monopoly's dice pick orange": jail is the busiest square, and 6/8/9 out of jail land on orange.
// versus hook -> rule out (price) -> two dice: 7 then 6, 8 -> jail busiest -> everyone leaves from the corner
// -> 6, 8, 9 hit the oranges, 7 in the middle -> re-hook 7 in 18 -> dark blue just past Go To Jail -> payoff 10 vs 5 per 100 turns -> CTA subscribe
import React from "react";
import { Appear, At, C, Chip, Counter, F, Headline, HookText, Icon, Punch, Riser, Sfx, Span, Text, tween, useAt, useT } from "../kit";

const CX = 540;
const ORANGE = "#ff9a3c";
const BLUE = "#3d6bff";
const ORANGE_SQ = [16, 18, 19];
const BLUE_SQ = [37, 39];
// landings per 100 turns from verify.py (try-for-doubles jail strategy), used for the payoff heat map
const HEAT: Record<number, number> = { 16: 3.12, 18: 3.29, 19: 3.28, 37: 2.42, 39: 2.89 };

const N = 11;
/** square index -> grid cell (col,row) on an 11x11 ring; 0 = GO bottom-right, 10 = jail bottom-left */
const cell = (i: number): [number, number] => {
  if (i <= 10) return [10 - i, 10];
  if (i <= 20) return [0, 10 - (i - 10)];
  if (i <= 30) return [i - 20, 0];
  return [10, i - 30];
};
const groupColor = (i: number) => (ORANGE_SQ.includes(i) ? ORANGE : BLUE_SQ.includes(i) ? BLUE : null);

type BoardProps = {
  size?: number;
  lit?: (i: number) => number; // 0..1 brightness of a square's color
  mark?: Record<number, string>; // label on a square
  hot?: number[]; // squares with an amber ring
};
/** The board ring. Children are positioned in board pixels (0..size). */
const Board: React.FC<BoardProps & { children?: React.ReactNode }> = ({ size = 760, lit = () => 1, mark = {}, hot = [], children }) => {
  const s = size / N;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <div style={{ position: "absolute", left: s, top: s, width: size - 2 * s, height: size - 2 * s, background: `${C.panel}`, borderRadius: 12, opacity: 0.6 }} />
      {Array.from({ length: 40 }, (_, i) => {
        const [c, r] = cell(i);
        const g = groupColor(i);
        const corner = i % 10 === 0;
        const a = lit(i);
        return (
          <div key={i} style={{ position: "absolute", left: c * s + 2, top: r * s + 2, width: s - 4, height: s - 4, borderRadius: 6,
            background: g ? g : corner ? `${C.ink}22` : `${C.ink}10`, opacity: g ? 0.25 + 0.75 * a : 1,
            border: hot.includes(i) ? `5px solid ${C.amber}` : `2px solid ${C.ink}22`, boxSizing: "border-box",
            display: "flex", alignItems: "center", justifyContent: "center" }}>
            {mark[i] && <span style={{ fontFamily: F.bold, fontSize: s * 0.6, color: C.ink, whiteSpace: "nowrap" }}>{mark[i]}</span>}
          </div>
        );
      })}
      {children}
    </div>
  );
};
const BOARD = 760;
const S = BOARD / N;
const center = (i: number): [number, number] => { const [c, r] = cell(i); return [c * S + S / 2, r * S + S / 2]; };
/** Corner labels drawn inside the ring, next to Jail (bottom-left) and Go To Jail (top-right), at a readable size. */
const JailTag: React.FC<{ color?: string }> = ({ color = C.coral }) => (
  <div style={{ position: "absolute", left: S * 1.25, top: S * 9.1, fontFamily: F.bold, fontSize: 44, color, whiteSpace: "nowrap" }}>← JAIL</div>
);
const GoToTag: React.FC<{ color?: string }> = ({ color = C.coral }) => (
  <div style={{ position: "absolute", right: S * 1.25, top: S * 1.1, fontFamily: F.bold, fontSize: 44, color, whiteSpace: "nowrap", textAlign: "right" }}>GO TO JAIL →</div>
);

/** A die face. */
const Die: React.FC<{ n: number; size?: number; color?: string }> = ({ n, size = 110, color = C.ink }) => {
  const pips: Record<number, [number, number][]> = {
    1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]],
    5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
  };
  const d = size * 0.17;
  return (
    <div style={{ position: "relative", width: size, height: size, borderRadius: size * 0.18, background: C.ink }}>
      {pips[n].map(([x, y], k) => (
        <div key={k} style={{ position: "absolute", left: size * (0.2 + x * 0.3) - d / 2, top: size * (0.2 + y * 0.3) - d / 2, width: d, height: d, borderRadius: "50%", background: C.bg }} />
      ))}
    </div>
  );
};

/** A token moving on the board. */
const Token: React.FC<{ x: number; y: number; color?: string; size?: number }> = ({ x, y, color = C.amber, size = 40 }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: "50%", background: color,
    border: `4px solid ${C.bg}`, boxShadow: `0 0 20px ${color}` }} />
);

// ---------------------------------------------------------------- hook
const HookBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const pulse = 0.75 + 0.25 * Math.sin(t * 7);
  return (
    <>
      <Riser to={at.dur} volume={0.45} />
      <HookText y={250} size={104}>{"**Orange** vs\ndark blue"}</HookText>
      <At x={CX} y={760}>
        <Board size={BOARD} lit={(i) => (ORANGE_SQ.includes(i) ? pulse : 0.7)} />
      </At>
      <At x={CX} y={760}><Appear at={0.3} from="pop"><Chip color={C.amber} size={48}>~2× the landings</Chip></Appear></At>
      <Sfx name="pack/pop-bubble" at={0.3} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- rule out: price
const RuleoutBody: React.FC = () => {
  const at = useAt();
  const tPrize = at.word("prize", 1, 1.0), tDice = at.word("dice", 1, 3.0);
  return (
    <>
      <Headline>Looks like the prize</Headline>
      <At x={360} y={620}><Appear at={0.1} from="left">
        <div style={{ width: 230, height: 300, borderRadius: 16, background: C.panel, border: `4px solid ${BLUE}`, overflow: "hidden" }}>
          <div style={{ height: 80, background: BLUE }} />
          <div style={{ padding: 20, fontFamily: F.bold, fontSize: 64, color: C.ink, textAlign: "center" }}>$350</div>
        </div>
      </Appear></At>
      <At x={720} y={620}><Appear at={0.35} from="right">
        <div style={{ width: 230, height: 300, borderRadius: 16, background: C.panel, border: `4px solid ${BLUE}`, overflow: "hidden" }}>
          <div style={{ height: 80, background: BLUE }} />
          <div style={{ padding: 20, fontFamily: F.bold, fontSize: 64, color: C.ink, textAlign: "center" }}>$400</div>
        </div>
      </Appear></At>
      <At x={CX} y={880}><Appear at={tPrize} from="pop"><Text size={50} color={C.muted}>the priciest squares</Text></Appear></At>
      <At x={CX} y={1050}><Appear at={tDice - 0.2} from="slam">
        <div style={{ display: "flex", gap: 30, alignItems: "center" }}><Die n={3} size={100} /><Die n={5} size={100} /><Text size={56} color={C.coral}>don't care</Text></div>
      </Appear></At>
      <Sfx name="pack/cash-ting" at={0.2} volume={0.3} />
      <Sfx name="pack/thud-heavy" at={tDice} volume={0.35} />
    </>
  );
};

// ---------------------------------------------------------------- two dice: 7, then 6 and 8
const DiceBody: React.FC = () => {
  const at = useAt();
  const t7 = at.word("7", 1, 1.4), t6 = at.word("6", 2, 3.2);
  const ways = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
  const t = useT();
  return (
    <>
      <Headline>Two dice</Headline>
      <At x={CX} y={760}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 520 }}>
          {ways.map((w, k) => {
            const sum = k + 2;
            const grow = tween(t, 0.1 + k * 0.05, 0.6 + k * 0.05, 0, 1);
            const col = sum === 7 ? C.amber : (sum === 6 || sum === 8) && t > t6 - 0.2 ? C.mint : `${C.ink}55`;
            return (
              <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ width: 62, height: w * 70 * grow, background: col, borderRadius: 8 }} />
                <span style={{ fontFamily: F.bold, fontSize: 40, color: sum === 7 ? C.amber : C.ink }}>{sum}</span>
              </div>
            );
          })}
        </div>
      </At>
      <At x={CX} y={1100}><Appear at={t7 - 0.2} from="pop"><Chip color={C.amber} size={60}>7: 1 time in 6</Chip></Appear></At>
      <Sfx name="pack/ding" at={t7} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- jail is the busiest square
const JailBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tJail = at.word("jail", 1, 2.2), tGo = at.word("Go", 1, 3.0), tCards = at.word("cards", 1, 3.8), tThree = at.word("three", 1, 4.4);
  const [jx, jy] = center(10);
  const [gx, gy] = center(30);
  const arrow = (x0: number, y0: number, t0: number) => {
    const k = tween(t, t0, t0 + 0.5, 0, 1);
    return <Token x={x0 + (jx - x0) * k} y={y0 + (jy - y0) * k} color={C.coral} size={36} />;
  };
  return (
    <>
      <Headline>The busiest square</Headline>
      <At x={CX} y={760}>
        <Board size={BOARD} hot={t > tJail - 0.2 ? [10] : []} lit={() => 0.5}>
          {t > tJail - 0.2 && <JailTag />}
          {t > tGo - 0.3 && <GoToTag />}
          {t > tGo && arrow(gx, gy, tGo)}
          {t > tCards && arrow(S * 5.5, S * 5.5, tCards)}
          {t > tThree && arrow(S * 8, S * 9.5, tThree)}
        </Board>
      </At>
      <At x={CX} y={680}><Appear at={tCards - 0.1} out={tThree - 0.1} from="pop"><Chip color={C.coral} size={48}>Go to Jail card</Chip></Appear></At>
      <At x={CX} y={760}><Appear at={tThree - 0.1} from="pop">
        <div style={{ display: "flex", gap: 12 }}><Die n={4} size={70} /><Die n={4} size={70} /><Text size={48} color={C.coral}>×3</Text></div>
      </Appear></At>
      <Sfx name="pack/slam-metal" at={tJail} volume={0.25} dur={1.2} />
    </>
  );
};

// ---------------------------------------------------------------- everyone leaves from the same corner
const LeaveBody: React.FC = () => {
  const t = useT();
  const [jx, jy] = center(10);
  const pulse = 1 + 0.08 * Math.sin(t * 9);
  return (
    <>
      <Headline>Everyone leaves from here</Headline>
      <At x={CX} y={760}>
        <Board size={BOARD} hot={[10]} lit={() => 0.5}>
          <JailTag />
          {[C.amber, C.mint, C.coral, C.ink].map((col, k) => (
            <Token key={k} x={jx + (k % 2) * 22 - 11} y={jy - tween(t, 0.1 + k * 0.15, 0.4 + k * 0.15, 80, 0) + Math.floor(k / 2) * 22 - 11} color={col} size={30 * pulse} />
          ))}
        </Board>
      </At>
      {[0, 1, 2, 3].map((k) => <Sfx key={k} name="pack/pop" at={0.4 + k * 0.15} volume={0.2} />)}
    </>
  );
};

// ---------------------------------------------------------------- 6, 8, 9 -> orange; 7 -> the middle
const OrangeBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const t6 = at.word("6", 1, 0.8), t8 = at.word("8", 1, 2.0), t9 = at.word("9", 1, 2.8), t7 = at.word("7", 1, 4.0);
  const hops: [number, number, string][] = [[16, t6, "6"], [18, t8, "8"], [19, t9, "9"], [17, t7, "7"]];
  const [jx, jy] = center(10);
  return (
    <>
      <Headline>Out of jail</Headline>
      <At x={CX} y={760}>
        <Board size={BOARD} hot={[10]} mark={{ 16: t > t6 ? "6" : "", 18: t > t8 ? "8" : "", 19: t > t9 ? "9" : "", 17: t > t7 ? "7" : "" }}
          lit={(i) => (ORANGE_SQ.includes(i) ? ((i === 16 && t > t6) || (i === 18 && t > t8) || (i === 19 && t > t9) ? 1 : 0.35) : 0.35)}>
          <JailTag />
          {hops.map(([sq, t0], k) => {
            const [x1, y1] = center(sq);
            const p = tween(t, t0 - 0.35, t0, 0, 1);
            if (t < t0 - 0.35) return null;
            return <Token key={k} x={jx + (x1 - jx) * p + (p < 1 ? 60 * Math.sin(p * Math.PI) : 0)} y={jy + (y1 - jy) * p} color={k === 3 ? C.ink : ORANGE} size={34} />;
          })}
        </Board>
      </At>
      <At x={CX} y={760}><Appear at={t7 + 0.4} from="pop"><Text size={52} color={C.ink}>7 lands in the middle</Text></Appear></At>
      {hops.map(([, t0], k) => <Sfx key={k} name="pack/ding-short" at={t0} volume={0.3} />)}
    </>
  );
};

// ---------------------------------------------------------------- re-hook: 7 in 18
const RehookBody: React.FC = () => {
  const at = useAt();
  const t18 = at.word("18", 1, 1.4), tBlue = at.word("dark", 1, 3.2);
  return (
    <>
      <At x={CX} y={560}><Appear at={0.1} from="pop"><Counter from={0} to={7} t0={0.1} t1={t18} size={170} color={ORANGE} suffix=" in 18" /></Appear></At>
      <At x={CX} y={720}><Appear at={t18} from="up"><Text size={50} color={C.muted}>rolls out of jail hit orange</Text></Appear></At>
      <At x={CX} y={960}><Appear at={tBlue - 0.3} from="slam">
        <div style={{ width: 300, height: 120, borderRadius: 16, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Text size={70} color={C.bg}>?</Text>
        </div>
      </Appear></At>
      <Sfx name="pack/suspense-sting" at={tBlue} volume={0.3} />
    </>
  );
};

// ---------------------------------------------------------------- dark blue sits past Go To Jail
const BlueBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tCorner = at.word("corner", 1, 2.0), tAway = at.word("away", 1, 3.0);
  const [gx, gy] = center(30);
  const [jx, jy] = center(10);
  const k = tween(t, tAway - 0.2, tAway + 0.5, 0, 1);
  return (
    <>
      <Headline>Just past Go To Jail</Headline>
      <At x={CX} y={760}>
        <Board size={BOARD} hot={[30]} lit={(i) => (BLUE_SQ.includes(i) ? 1 : 0.3)}>
          <GoToTag /><JailTag color={C.muted} />
          {t > tCorner - 0.4 && <Token x={gx + (jx - gx) * k} y={gy + (jy - gy) * k} color={C.coral} size={40} />}
        </Board>
      </At>
      <At x={CX} y={760}><Appear at={tAway} from="pop"><Text size={54} color={C.coral}>sent away</Text></Appear></At>
      <Sfx name="pack/whoosh-fast" at={tAway - 0.2} volume={0.3} />
      <Sfx name="pack/wrong" at={tAway + 0.3} volume={0.2} />
    </>
  );
};

// ---------------------------------------------------------------- payoff
const PayoffBody: React.FC = () => {
  const t = useT();
  const at = useAt();
  const tTen = at.word("10", 1, 2.4), tFive = at.word("5", 1, 4.6), tEvery = at.word("every", 2, 5.6);
  const heat = tween(t, 0.2, 1.6, 0, 1);
  return (
    <>
      <Headline>2 million turns</Headline>
      <At x={CX} y={700}>
        <Board size={680} lit={(i) => (HEAT[i] ? heat * HEAT[i] / 3.3 : 0)} hot={t > tEvery ? ORANGE_SQ : []} />
      </At>
      <At x={CX} y={590}><Appear at={tTen - 0.4} from="slam">
        <div style={{ display: "flex", gap: 16, alignItems: "baseline" }}>
          <Counter from={0} to={10} t0={tTen - 0.4} t1={tTen} size={130} color={ORANGE} /><Text size={46} color={C.ink}>per 100 turns</Text>
        </div>
      </Appear></At>
      <Punch at={tFive}><At x={CX} y={800}><Appear at={tFive - 0.3} from="slam">
        <div style={{ display: "flex", gap: 16, alignItems: "baseline" }}>
          <Text size={130} color={BLUE} glow>5</Text><Text size={46} color={C.ink}>dark blue</Text>
        </div>
      </Appear></At></Punch>
      <At x={CX} y={1095}><Appear at={tEvery - 0.2} from="up"><Chip color={C.amber} size={50}>each orange beats both blues</Chip></Appear></At>
      <Sfx name="pack/drum-roll" hit={tTen} volume={0.25} />
      <Sfx name="pack/hit-low" at={tFive} volume={0.35} />
      <Sfx name="pack/correct" at={tEvery} volume={0.25} />
    </>
  );
};

// ---------------------------------------------------------------- CTA
const CtaBody: React.FC = () => (
  <>
    <At x={CX} y={720}><Board size={BOARD} lit={(i) => (BLUE_SQ.includes(i) ? 1 : 0.35)} /></At>
    <At x={CX} y={720}><Appear at={0.3} from="pop"><Text size={54} color={C.muted}>saving for dark blue?</Text></Appear></At>
  </>
);

const Scene: React.FC = () => (
  <>
    <Span from="hook"><HookBody /></Span>
    <Span from="ruleout"><RuleoutBody /></Span>
    <Span from="dice"><DiceBody /></Span>
    <Span from="jail"><JailBody /></Span>
    <Span from="leave"><LeaveBody /></Span>
    <Span from="orange"><OrangeBody /></Span>
    <Span from="rehook"><RehookBody /></Span>
    <Span from="blue"><BlueBody /></Span>
    <Span from="payoff"><PayoffBody /></Span>
    <Span from="cta"><CtaBody /></Span>
  </>
);
export default Scene;
