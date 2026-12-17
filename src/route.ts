// 가상 예시 환승역. 서울역 같은 큰 환승역의 "층이 여럿이고 노선이 여럿인" 구조를 본떴을 뿐,
// 실제 역의 배치·거리·시간·표지판 문구와 다를 수 있다. 시간(초)은 비교를 위한 예시 값이다.

export type Place = "sub1" | "sub4" | "arex" | "street" | "train";
type Node = Place | "b1hall" | "b2hall" | "arexgate" | "hall1f" | "hall2f";
export type Mode = "fast" | "stepfree";
type Move = "walk" | "stairs" | "escalator" | "elevator";

export const PLACES: { id: Place; label: string; en: string; asStart: boolean }[] = [
  { id: "sub1", label: "지하철 1호선", en: "Line 1", asStart: true },
  { id: "sub4", label: "지하철 4호선", en: "Line 4", asStart: true },
  { id: "arex", label: "공항철도", en: "AREX", asStart: true },
  { id: "street", label: "버스·택시 (역 밖)", en: "Bus · Taxi", asStart: true },
  { id: "train", label: "KTX·일반열차 타는 곳", en: "KTX · Trains", asStart: false },
];

export const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "fast", label: "가장 빠른 길", hint: "계단·에스컬레이터 포함" },
  { id: "stepfree", label: "계단·에스컬레이터 없이", hint: "휠체어·유모차·큰 짐" },
];

const FLOOR: Record<Node, string> = {
  sub1: "지하 1층",
  sub4: "지하 2층",
  arex: "지하 3층",
  street: "1층 바깥",
  train: "열차 승강장",
  b1hall: "지하 1층",
  b2hall: "지하 2층",
  arexgate: "지하 2층",
  hall1f: "1층",
  hall2f: "2층",
};

type Edge = {
  from: Node;
  to: Node;
  move: Move;
  sec: number;
  action: string;
  sign: { ko: string; en: string };
  ifLost?: string;
};

const E = (
  from: Node,
  to: Node,
  move: Move,
  sec: number,
  action: string,
  ko: string,
  en: string,
  ifLost?: string,
): Edge => ({ from, to, move, sec, action, sign: { ko, en }, ifLost });

const EDGES: Edge[] = [
  // 1호선 ↔ 지하 1층 통로
  E("sub1", "b1hall", "stairs", 60, "계단으로 올라가 개찰구를 나가세요", "나가는 곳", "Exit"),
  E("sub1", "b1hall", "elevator", 150, "승강장 가운데 엘리베이터를 타고 개찰구 층으로 가세요", "엘리베이터", "Elevator"),
  E("b1hall", "sub1", "stairs", 60, "개찰구를 지나 계단으로 내려가세요", "1호선 타는 곳", "Line 1"),
  E("b1hall", "sub1", "elevator", 150, "개찰구 옆 엘리베이터를 타고 승강장으로 내려가세요", "1호선 엘리베이터", "Line 1 Elevator"),
  // 지하 1층 통로 ↔ 1층 홀
  E("b1hall", "hall1f", "escalator", 40, "에스컬레이터로 1층까지 올라가세요", "기차 타는 곳", "Trains"),
  E("b1hall", "hall1f", "elevator", 120, "통로 끝 엘리베이터를 타고 1층에서 내리세요", "엘리베이터", "Elevator"),
  E("hall1f", "b1hall", "escalator", 40, "에스컬레이터로 지하 1층까지 내려가세요", "지하철", "Subway"),
  E("hall1f", "b1hall", "elevator", 120, "엘리베이터를 타고 지하 1층에서 내리세요", "지하철 엘리베이터", "Subway Elevator"),
  // 1층 홀 ↔ 2층 대합실
  E("hall1f", "hall2f", "stairs", 50, "넓은 계단으로 2층 대합실에 올라가세요", "기차 타는 곳", "Trains"),
  E("hall1f", "hall2f", "escalator", 40, "에스컬레이터로 2층 대합실에 올라가세요", "기차 타는 곳", "Trains"),
  E("hall1f", "hall2f", "elevator", 120, "엘리베이터를 타고 2층에서 내리세요", "엘리베이터", "Elevator"),
  E("hall2f", "hall1f", "escalator", 40, "에스컬레이터로 1층에 내려가세요", "지하철 · 버스", "Subway · Bus"),
  E("hall2f", "hall1f", "elevator", 120, "엘리베이터를 타고 1층에서 내리세요", "엘리베이터", "Elevator"),
  // 2층 대합실 → 열차 승강장
  E(
    "hall2f",
    "train",
    "escalator",
    60,
    "전광판에서 내 열차의 '타는 곳' 번호를 보고, 같은 번호가 적힌 입구로 내려가세요",
    "타는 곳 ○번",
    "Platform ○",
    "전광판이 안 보이면 표에 적힌 열차 번호를 대합실 안내 직원에게 보여 주세요.",
  ),
  E(
    "hall2f",
    "train",
    "elevator",
    150,
    "전광판에서 '타는 곳' 번호를 보고, 그 번호 입구 옆 엘리베이터로 내려가세요",
    "타는 곳 ○번 엘리베이터",
    "Platform ○ Elevator",
    "전광판이 안 보이면 표에 적힌 열차 번호를 대합실 안내 직원에게 보여 주세요.",
  ),
  E("train", "hall2f", "escalator", 60, "열차에서 내려 에스컬레이터로 대합실에 올라가세요", "나가는 곳", "Exit"),
  E("train", "hall2f", "elevator", 150, "승강장 엘리베이터로 대합실에 올라가세요", "나가는 곳", "Exit"),
  // 1층 홀 ↔ 역 밖
  E("hall1f", "street", "walk", 60, "홀을 가로질러 바깥 출입문으로 나가세요", "버스 · 택시", "Bus · Taxi"),
  E("street", "hall1f", "walk", 60, "역 정문으로 들어와 1층 홀에 서세요", "역 안으로", "Station"),
  // 지하 1층 ↔ 4호선
  E("b1hall", "b2hall", "stairs", 45, "계단으로 지하 2층에 내려가세요", "4호선", "Line 4"),
  E("b1hall", "b2hall", "elevator", 140, "엘리베이터를 타고 지하 2층에서 내리세요", "4호선 엘리베이터", "Line 4 Elevator"),
  E("b2hall", "b1hall", "stairs", 45, "계단으로 지하 1층에 올라가세요", "갈아타는 곳", "Transfer"),
  E("b2hall", "b1hall", "elevator", 140, "엘리베이터를 타고 지하 1층에서 내리세요", "갈아타는 곳", "Transfer"),
  E("b2hall", "sub4", "walk", 60, "개찰구를 지나 승강장으로 걸어가세요", "4호선 타는 곳", "Line 4"),
  E("sub4", "b2hall", "walk", 60, "승강장에서 개찰구를 나가세요", "나가는 곳", "Exit"),
  // 지하 1층 ↔ 공항철도 (긴 통로)
  E(
    "b1hall",
    "arexgate",
    "walk",
    240,
    "긴 지하 통로를 따라 끝까지 걸어가세요 (약 4분, 무빙워크 있음)",
    "공항철도",
    "AREX",
    "통로가 길어 잘못 온 것 같아도 '공항철도' 표지판이 계속 보이면 맞는 길입니다.",
  ),
  E("arexgate", "b1hall", "walk", 240, "긴 지하 통로를 따라 끝까지 걸어가세요 (약 4분)", "갈아타는 곳", "Transfer"),
  E("arexgate", "arex", "escalator", 60, "개찰구를 지나 에스컬레이터로 내려가세요", "공항철도 타는 곳", "AREX"),
  E("arexgate", "arex", "elevator", 160, "개찰구 옆 엘리베이터로 승강장까지 내려가세요", "공항철도 엘리베이터", "AREX Elevator"),
  E("arex", "arexgate", "escalator", 60, "에스컬레이터로 올라가 개찰구를 나가세요", "나가는 곳", "Exit"),
  E("arex", "arexgate", "elevator", 160, "엘리베이터로 개찰구 층까지 올라가세요", "나가는 곳", "Exit"),
];

export type Step = {
  action: string;
  sign: { ko: string; en: string };
  move: Move;
  floor: string;
  sec: number;
  ifLost: string;
};

const DEFAULT_LOST =
  "멈춰 서서 천장의 표지판을 한 번 더 찾아보세요. 그래도 없으면 가까운 직원에게 이 화면을 보여 주세요.";

const allowed = (mode: Mode, move: Move) => mode === "fast" || move === "walk" || move === "elevator";

/** 가장 짧은 시간의 길. 계단 없는 길이 없으면 null. */
export function findRoute(from: Place, to: Place, mode: Mode): Step[] | null {
  if (from === to) return [];
  const dist = new Map<Node, number>([[from, 0]]);
  const prev = new Map<Node, Edge>();
  const done = new Set<Node>();
  for (;;) {
    let cur: Node | null = null;
    for (const [n, d] of dist) if (!done.has(n) && (cur === null || d < dist.get(cur)!)) cur = n;
    if (cur === null) return null;
    if (cur === to) break;
    done.add(cur);
    for (const e of EDGES) {
      if (e.from !== cur || !allowed(mode, e.move)) continue;
      const nd = dist.get(cur)! + e.sec;
      if (nd < (dist.get(e.to) ?? Infinity)) {
        dist.set(e.to, nd);
        prev.set(e.to, e);
      }
    }
  }
  const path: Edge[] = [];
  for (let n: Node = to; n !== from; ) {
    const e: Edge = prev.get(n)!;
    path.unshift(e);
    n = e.from;
  }
  return path.map((e) => ({
    action: e.action,
    sign: e.sign,
    move: e.move,
    floor: FLOOR[e.to],
    sec: e.sec,
    ifLost: e.ifLost ?? DEFAULT_LOST,
  }));
}

export const MOVE_LABEL: Record<Move, string> = {
  walk: "걷기",
  stairs: "계단",
  escalator: "에스컬레이터",
  elevator: "엘리베이터",
};
