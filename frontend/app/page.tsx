"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

type Meetup = {
  id: string;
  title: string;
  category: string;
  schedule: string;
  place: string;
  description: string;
  supplies: string[];
};

const MEETUPS: Meetup[] = [
  {
    id: "meetup-run-01",
    title: "주말 러닝 모임",
    category: "운동",
    schedule: "토요일 09:00",
    place: "시민공원 정문",
    description: "함께 30분 동안 가볍게 달리는 모임",
    supplies: ["운동화", "물"],
  },
  {
    id: "meetup-web-02",
    title: "웹 개발 스터디",
    category: "스터디",
    schedule: "일요일 14:00",
    place: "학습실 201호",
    description: "공부한 내용을 공유하고 함께 실습하는 모임",
    supplies: ["노트북", "충전기"],
  },
  {
    id: "meetup-book-03",
    title: "책 읽는 저녁",
    category: "취미",
    schedule: "금요일 19:00",
    place: "작은도서관",
    description: "읽고 있는 책을 소개하고 이야기하는 모임",
    supplies: ["읽고 있는 책"],
  },
  {
    id: "meetup-climb-04",
    title: "실내 클라이밍 입문",
    category: "운동",
    schedule: "수요일 19:30",
    place: "도심 클라이밍장",
    description: "처음 오는 사람도 함께 쉬운 코스부터 오르는 모임",
    supplies: ["편한 운동복", "개인 초크"],
  },
  {
    id: "meetup-badminton-05",
    title: "퇴근 후 배드민턴",
    category: "운동",
    schedule: "화요일 20:00",
    place: "구민체육관",
    description: "실력과 상관없이 복식 게임을 즐기는 모임",
    supplies: ["라켓", "실내화"],
  },
  {
    id: "meetup-yoga-06",
    title: "아침 요가",
    category: "운동",
    schedule: "일요일 07:30",
    place: "강변 잔디광장",
    description: "가벼운 스트레칭과 요가로 하루를 시작하는 모임",
    supplies: ["요가 매트", "물"],
  },
  {
    id: "meetup-english-07",
    title: "영어 회화 스터디",
    category: "스터디",
    schedule: "목요일 19:00",
    place: "역 앞 카페 2층",
    description: "주제를 정해 영어로만 이야기해 보는 모임",
    supplies: ["필기도구"],
  },
  {
    id: "meetup-algo-08",
    title: "알고리즘 문제 풀이",
    category: "스터디",
    schedule: "토요일 13:00",
    place: "학습실 105호",
    description: "매주 정한 문제를 풀고 풀이를 서로 설명하는 모임",
    supplies: ["노트북"],
  },
  {
    id: "meetup-cert-09",
    title: "자격증 같이 준비하기",
    category: "스터디",
    schedule: "월요일 20:00",
    place: "온라인 화상회의",
    description: "목표 시험일까지 공부 계획을 세우고 서로 점검하는 모임",
    supplies: ["교재", "이어폰"],
  },
  {
    id: "meetup-photo-10",
    title: "골목 사진 산책",
    category: "취미",
    schedule: "토요일 15:00",
    place: "구도심 입구",
    description: "동네 골목을 걸으며 사진을 찍고 서로 보여 주는 모임",
    supplies: ["카메라 또는 휴대폰"],
  },
  {
    id: "meetup-board-11",
    title: "보드게임 한판",
    category: "취미",
    schedule: "금요일 20:00",
    place: "보드게임 카페",
    description: "처음 보는 게임도 규칙부터 함께 배우며 즐기는 모임",
    supplies: ["없음"],
  },
  {
    id: "meetup-cook-12",
    title: "주말 홈쿠킹",
    category: "취미",
    schedule: "일요일 11:00",
    place: "공유주방",
    description: "간단한 요리를 함께 만들고 나눠 먹는 모임",
    supplies: ["앞치마", "반찬통"],
  },
];

const ALL = "전체";
const FAVORITE = "관심";
const FILTERS = [ALL, "운동", "스터디", "취미"] as const;
type Filter = (typeof FILTERS)[number] | typeof FAVORITE;

// 분류별 강조 색상을 CSS 클래스 이름으로 연결한다.
const CATEGORY_CLASS: Record<string, string> = {
  운동: "exercise",
  스터디: "study",
  취미: "hobby",
  관심: "favorite",
};

function filterMeetups(filter: Filter, favoriteIds: Set<string>) {
  if (filter === ALL) return MEETUPS;
  if (filter === FAVORITE) {
    return MEETUPS.filter((meetup) => favoriteIds.has(meetup.id));
  }
  return MEETUPS.filter((meetup) => meetup.category === filter);
}

/* ===== 검색 (초성 포함) ===== */

const CHOSEONG = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const JONGSEONG = [
  "", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ",
  "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];
// 겹받침을 앞·뒤 자음으로 나눈다 (예: 읽 → 일 + ㄱ).
const JONGSEONG_SPLIT: Record<string, [string, string]> = {
  ㄳ: ["ㄱ", "ㅅ"], ㄵ: ["ㄴ", "ㅈ"], ㄶ: ["ㄴ", "ㅎ"], ㄺ: ["ㄹ", "ㄱ"],
  ㄻ: ["ㄹ", "ㅁ"], ㄼ: ["ㄹ", "ㅂ"], ㄽ: ["ㄹ", "ㅅ"], ㄾ: ["ㄹ", "ㅌ"],
  ㄿ: ["ㄹ", "ㅍ"], ㅀ: ["ㄹ", "ㅎ"], ㅄ: ["ㅂ", "ㅅ"],
};
// 겹모음의 첫 모음 (중성 번호 기준): ㅘㅙㅚ → ㅗ, ㅝㅞㅟ → ㅜ, ㅢ → ㅡ
const JUNGSEONG_BASE: Record<number, number> = {
  9: 8, 10: 8, 11: 8, 14: 13, 15: 13, 16: 13, 19: 18,
};
const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;

// 완성형 한글 한 글자를 초성·중성·종성으로 나눈다. 한글이 아니면 null.
function decompose(char: string | undefined) {
  if (!char) return null;
  const code = char.charCodeAt(0);
  if (code < HANGUL_START || code > HANGUL_END) return null;
  const index = code - HANGUL_START;
  return {
    cho: CHOSEONG[Math.floor(index / 588)],
    jung: Math.floor((index % 588) / 28),
    jong: JONGSEONG[index % 28],
  };
}

// 검색어 한 글자가 대상 한 글자와 맞는지 확인한다.
// 검색어 글자가 자음(예: ㅈ)이면 대상 글자의 초성(예: 주 → ㅈ)과 비교한다.
function charMatches(queryChar: string, targetChar: string) {
  if (queryChar === targetChar) return true;
  return (
    CHOSEONG.includes(queryChar) && decompose(targetChar)?.cho === queryChar
  );
}

// 검색어의 마지막 글자는 아직 한글을 조합하는 중일 수 있다.
// 예: "러닝"을 치는 동안 값은 러 → 런 → 러니 → 러닝 으로 바뀌므로
//     "러니"(니 ⊂ 닝)와 "런"(받침 ㄴ이 다음 글자 닝의 초성이 됨)도 맞는 것으로 본다.
function lastCharMatches(queryChar: string, target: string[], index: number) {
  if (charMatches(queryChar, target[index])) return true;
  const q = decompose(queryChar);
  const t = decompose(target[index]);
  if (!q || !t || q.cho !== t.cho) return false;
  // 겹모음을 치는 중: 우 → 웨(웹)
  if (q.jong === "" && JUNGSEONG_BASE[t.jung] === q.jung) return true;
  if (q.jung !== t.jung) return false;
  if (q.jong === "") return true; // 마 → 말, 니 → 닝
  if (JONGSEONG_SPLIT[t.jong]?.[0] === q.jong) return true; // 일 → 읽
  const next = decompose(target[index + 1]);
  if (!next) return false;
  if (t.jong === "") return next.cho === q.jong; // 런 → 러 + 닝
  const split = JONGSEONG_SPLIT[q.jong];
  return !!split && t.jong === split[0] && next.cho === split[1]; // 읽 → 일 + 거
}

// 대상 문자열 안에 검색어가 연속해서 들어 있는지 확인한다.
function textMatches(text: string, query: string) {
  const target = [...text.toLowerCase()];
  const q = [...query.toLowerCase()];
  if (q.length === 0) return true;
  const last = q.length - 1;
  for (let start = 0; start + q.length <= target.length; start++) {
    if (
      q.slice(0, last).every((ch, i) => charMatches(ch, target[start + i])) &&
      lastCharMatches(q[last], target, start + last)
    ) {
      return true;
    }
  }
  return false;
}

// 원본 MEETUPS는 바꾸지 않고, 분류와 검색어를 모두 만족하는 모임만 새 배열로 계산한다.
function searchMeetups(
  filter: Filter,
  query: string,
  favoriteIds: Set<string>,
) {
  return filterMeetups(filter, favoriteIds).filter(
    (meetup) =>
      textMatches(meetup.title, query) || textMatches(meetup.category, query),
  );
}

/* ===== 모임 랜덤뽑기 ===== */

const DRAW_COUNTS = [1, 2, 3, 4] as const;
const SPIN_MS = 1200; // 가챠 연출 시간
const SPIN_MS_REDUCED = 300; // 움직임 줄이기 설정일 때
const CAPSULE_COLORS = [
  "#e5484d", "#2f6fed", "#2f9e44", "#f5a524", "#8e4ec6", "#e03157",
];

// 원본을 바꾸지 않고 섞은 새 배열을 돌려준다 (Fisher–Yates).
function shuffle<T>(items: readonly T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

type RandomDrawProps = {
  favoriteIds: Set<string>;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
};

// 뽑기 창. 열려 있을 때만 렌더되므로, 닫으면 연출·결과·타이머가 모두 즉시 사라진다.
function RandomDraw({
  favoriteIds,
  onToggleFavorite,
  onClose,
}: RandomDrawProps) {
  const [scope, setScope] = useState<Filter>(ALL);
  const [count, setCount] = useState<number>(1);
  const [phase, setPhase] = useState<"idle" | "spinning" | "done">("idle");
  const [results, setResults] = useState<Meetup[]>([]);
  const timerRef = useRef<number | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  // 뽑기 결과 중 상세를 펼쳐 보는 모임
  const [detailId, setDetailId] = useState<string | null>(null);
  const detailHeadingRef = useRef<HTMLHeadingElement>(null);
  // 결과가 화면에 나와 있을 때만 상세를 보여 준다 (연출 중에는 숨김).
  const detail =
    phase === "done"
      ? (results.find((meetup) => meetup.id === detailId) ?? null)
      : null;

  // 관심 모임이 모두 해제되면 '관심' 범위는 전체로 되돌린다.
  const activeScope = scope === FAVORITE && favoriteIds.size === 0 ? ALL : scope;
  const scopeOptions: readonly Filter[] =
    favoriteIds.size > 0 ? [...FILTERS, FAVORITE] : FILTERS;
  const pool = filterMeetups(activeScope, favoriteIds);
  const notEnough = pool.length < count;
  const isSpinning = phase === "spinning";

  // 창이 열리면 제목으로 포커스, 닫히면(언마운트) 진행 중인 연출 타이머를 끊는다.
  useEffect(() => {
    titleRef.current?.focus();
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  // 상세를 펼치면 그 위치로 스크롤하고 제목에 포커스를 준다.
  useEffect(() => {
    if (detail) {
      detailHeadingRef.current?.focus({ preventScroll: true });
      detailHeadingRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [detail]);

  // Esc로 닫기
  useEffect(() => {
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function draw() {
    if (notEnough || isSpinning) return;
    // 결과는 누른 순간의 범위·개수로 미리 정한다 (중복 없음).
    setResults(shuffle(pool).slice(0, count));
    setDetailId(null); // 새로 뽑으면 이전 결과의 상세는 닫는다
    setPhase("spinning");
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    timerRef.current = window.setTimeout(
      () => {
        timerRef.current = null;
        setPhase("done");
      },
      reduceMotion ? SPIN_MS_REDUCED : SPIN_MS,
    );
  }

  let drawLabel = "뽑기!!";
  if (isSpinning) drawLabel = "뽑는 중…";
  else if (phase === "done") drawLabel = "다시 뽑기!!";

  return (
    <div
      className="draw-backdrop"
      // 창 바깥(어두운 배경)을 누르면 닫는다.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="draw-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="draw-title"
      >
        <div className="draw-header">
          <h2 id="draw-title" ref={titleRef} tabIndex={-1} className="draw-title">
            모임 랜덤뽑기
          </h2>
          <button
            type="button"
            className="draw-close"
            aria-label="뽑기 창 닫기"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="draw-options">
          <div className="draw-option">
            <span className="draw-option-label" id="draw-scope-label">
              범위
            </span>
            <div
              className="filter-bar draw-option-buttons"
              role="group"
              aria-labelledby="draw-scope-label"
            >
              {scopeOptions.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`filter-button filter-button--${
                    CATEGORY_CLASS[item] ?? "all"
                  }`}
                  aria-pressed={activeScope === item}
                  onClick={() => setScope(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="draw-option">
            <span className="draw-option-label" id="draw-count-label">
              개수
            </span>
            <div
              className="filter-bar draw-option-buttons"
              role="group"
              aria-labelledby="draw-count-label"
            >
              {DRAW_COUNTS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="filter-button"
                  aria-pressed={count === item}
                  onClick={() => setCount(item)}
                >
                  {item}개
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          className={`gacha${isSpinning ? " gacha--spinning" : ""}`}
          aria-hidden="true"
        >
          <div className="gacha-dome">
            {CAPSULE_COLORS.map((color, index) => (
              <span
                key={color}
                className="gacha-capsule"
                style={
                  { "--capsule-color": color, "--i": index } as CSSProperties
                }
              />
            ))}
          </div>
          <div className="gacha-body">
            <span className="gacha-handle" />
            <span className="gacha-outlet" />
          </div>
        </div>

        <button
          type="button"
          className="button button--primary draw-button"
          // disabled 대신 aria-disabled: 연출 중에도 키보드 포커스가 버튼에 남게 한다.
          // (눌러도 draw()가 바로 끝나므로 실제로는 비활성화와 같다)
          aria-disabled={notEnough || isSpinning}
          onClick={draw}
        >
          {drawLabel}
        </button>
        {notEnough && (
          <p className="draw-notice">
            {activeScope} 모임이 {pool.length}개뿐이라 {count}개를 뽑을 수
            없어요.
          </p>
        )}

        <div className="draw-results" aria-live="polite">
          {isSpinning && <p className="draw-status">가챠가 돌아가는 중…</p>}
          {phase === "done" && (
            <ul className="draw-result-list">
              {results.map((meetup, index) => {
                const isFavorite = favoriteIds.has(meetup.id);
                const categoryClass = CATEGORY_CLASS[meetup.category];
                return (
                  <li
                    key={meetup.id}
                    className={`card draw-result${
                      categoryClass ? ` card--${categoryClass}` : ""
                    }`}
                    style={{ "--i": index } as CSSProperties}
                  >
                    <button
                      type="button"
                      className="favorite-button"
                      aria-pressed={isFavorite}
                      aria-label={
                        isFavorite
                          ? `${meetup.title} 관심 모임에서 빼기`
                          : `${meetup.title} 관심 모임에 추가`
                      }
                      onClick={() => onToggleFavorite(meetup.id)}
                    >
                      <HeartIcon />
                    </button>
                    <span className="card-category">{meetup.category}</span>
                    <h3 className="card-title">{meetup.title}</h3>
                    <p className="card-meta">{meetup.schedule}</p>
                    <button
                      type="button"
                      className="button button--primary"
                      id={`draw-detail-button-${meetup.id}`}
                      aria-pressed={meetup.id === detailId}
                      onClick={() => setDetailId(meetup.id)}
                    >
                      {meetup.id === detailId ? "보는 중" : "상세 보기"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* 뽑기 결과의 상세: 창을 닫지 않고 결과 아래에 펼친다. */}
        {detail && (
          <div className="detail-panel draw-detail">
            <h3
              ref={detailHeadingRef}
              tabIndex={-1}
              className="detail-title"
            >
              {detail.title}
            </h3>
            <dl className="detail-list">
              <div className="detail-row">
                <dt>일시</dt>
                <dd>{detail.schedule}</dd>
              </div>
              <div className="detail-row">
                <dt>장소</dt>
                <dd>{detail.place}</dd>
              </div>
              <div className="detail-row">
                <dt>소개</dt>
                <dd>{detail.description}</dd>
              </div>
              <div className="detail-row">
                <dt>준비물</dt>
                <dd>{detail.supplies.join(", ")}</dd>
              </div>
            </dl>
            <button
              type="button"
              className="button button--secondary"
              onClick={() => {
                // 닫으면 포커스를 그 결과 카드의 상세 보기 버튼으로 돌려준다.
                document
                  .getElementById(`draw-detail-button-${detail.id}`)
                  ?.focus();
                setDetailId(null);
              }}
            >
              상세 닫기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function HeartIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8.2 3.4 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.6 0 5.5 3.7 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" />
    </svg>
  );
}

export default function Home() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>(ALL);
  const [query, setQuery] = useState("");
  // typing: 검색어 입력 중(추천 목록만 표시) / done: 검색을 마침(결과 카드 표시)
  const [searchMode, setSearchMode] = useState<"typing" | "done">("done");
  // 추천 목록에서 클릭한 모임 (그 모임 하나만 결과로 보여 준다)
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  // 관심 모임 id 목록 (새로고침하면 초기화된다)
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(
    () => new Set(),
  );
  const detailHeadingRef = useRef<HTMLHeadingElement>(null);
  // 랜덤뽑기 창이 열려 있으면 홈 화면 전체를 비활성화(inert)한다.
  const [drawOpen, setDrawOpen] = useState(false);
  const drawButtonRef = useRef<HTMLButtonElement>(null);
  // 창을 닫으면 inert가 풀린 뒤 뽑기 버튼으로 포커스를 돌려준다 (처음 렌더 때는 하지 않음).
  const restoreDrawFocusRef = useRef(false);

  const trimmedQuery = query.trim(); // 앞뒤 공백은 무시
  const isSearching = trimmedQuery !== "";
  const isTyping = isSearching && searchMode === "typing";

  const suggestions = isSearching
    ? searchMeetups(filter, trimmedQuery, favoriteIds)
    : [];

  // 관심 모임이 하나라도 있을 때만 '관심' 분류 버튼을 보여 준다.
  const filterOptions: readonly Filter[] =
    favoriteIds.size > 0 ? [...FILTERS, FAVORITE] : FILTERS;

  // 화면에 보일 모임: 검색어가 없으면 현재 분류 전체, 검색을 마쳤으면 검색 결과
  let visibleMeetups: Meetup[];
  if (!isSearching) {
    visibleMeetups = filterMeetups(filter, favoriteIds);
  } else if (isTyping) {
    visibleMeetups = []; // 입력 중에는 카드와 상세를 모두 숨긴다
  } else if (pickedId) {
    visibleMeetups = suggestions.filter((meetup) => meetup.id === pickedId);
  } else {
    visibleMeetups = suggestions;
  }

  // 상세는 화면에 보이는 모임 중에서만 찾아, 숨겨진 모임의 상세가 남지 않게 한다.
  const selected =
    visibleMeetups.find((meetup) => meetup.id === selectedId) ?? null;

  // 분류·검색 결과가 바뀌어 하이라이트할 카드 색을 정한다.
  const highlightCategory = filter !== ALL || (isSearching && !isTyping);

  function handleFilterChange(next: Filter) {
    setFilter(next);
    setPickedId(null);
    setActiveIndex(-1);
    // 분류를 바꿨을 때 보고 있던 모임이 목록에서 사라지면 상세도 닫는다.
    const nextVisible = isSearching
      ? searchMeetups(next, trimmedQuery, favoriteIds)
      : filterMeetups(next, favoriteIds);
    if (selectedId && !nextVisible.some((meetup) => meetup.id === selectedId)) {
      setSelectedId(null);
    }
  }

  // 하트 버튼: 관심 모임에 넣거나 뺀다.
  // 추가할 때는 상세·분류·검색 상태를 건드리지 않고 관심 목록만 바꾼다.
  function toggleFavorite(id: string) {
    const next = new Set(favoriteIds);
    const removing = next.has(id);
    if (removing) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setFavoriteIds(next);

    // 관심 탭에서 해제하면 그 카드가 목록에서 사라지므로 화면을 정리한다.
    if (removing && filter === FAVORITE) {
      if (selectedId === id) setSelectedId(null);
      if (next.size === 0) {
        // '관심' 버튼이 사라지므로 전체 분류로 돌아간다.
        setFilter(ALL);
        setPickedId(null);
      }
    }
  }

  function handleQueryChange(value: string) {
    setQuery(value);
    setPickedId(null);
    setActiveIndex(-1);
    if (value.trim() === "") {
      setSearchMode("done");
    } else {
      // 검색어를 입력하는 순간부터 상세를 포함한 모든 모임을 숨긴다.
      setSearchMode("typing");
      setSelectedId(null);
    }
  }

  // 추천 항목 클릭: 검색을 마치고 그 모임 하나만 가운데에 보여 준다.
  function pickSuggestion(meetup: Meetup) {
    setQuery(meetup.title);
    setPickedId(meetup.id);
    setSearchMode("done");
    setActiveIndex(-1);
  }

  // Enter: 검색어에 맞는 모임 전체를 결과로 보여 준다.
  function finishSearch() {
    setPickedId(null);
    setSearchMode("done");
    setActiveIndex(-1);
  }

  function clearSearch() {
    setQuery("");
    setPickedId(null);
    setSearchMode("done");
    setActiveIndex(-1);
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // 한글 조합 중 Enter/방향키는 IME가 처리하도록 무시한다.
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Escape") {
      event.preventDefault();
      clearSearch();
      return;
    }
    if (!isTyping) {
      if (event.key === "ArrowDown" && isSearching) {
        // 검색을 마친 뒤 ↓를 누르면 추천 목록을 다시 연다.
        event.preventDefault();
        setSearchMode("typing");
        setSelectedId(null);
      }
      return;
    }
    if (event.key === "ArrowDown" && suggestions.length > 0) {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % suggestions.length);
    } else if (event.key === "ArrowUp" && suggestions.length > 0) {
      event.preventDefault();
      setActiveIndex((index) =>
        index <= 0 ? suggestions.length - 1 : index - 1,
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        pickSuggestion(suggestions[activeIndex]);
      } else {
        finishSearch();
      }
    }
  }

  const closeDraw = useCallback(() => {
    restoreDrawFocusRef.current = true;
    setDrawOpen(false);
  }, []);

  // 창이 닫혀 inert가 풀린 뒤에 뽑기 버튼으로 포커스를 돌려준다.
  useEffect(() => {
    if (!drawOpen && restoreDrawFocusRef.current) {
      restoreDrawFocusRef.current = false;
      drawButtonRef.current?.focus();
    }
  }, [drawOpen]);

  // 상세가 열리면 제목으로 포커스를 옮겨, 모바일에서도 바로 보이게 한다.
  useEffect(() => {
    if (selected) {
      detailHeadingRef.current?.focus();
      detailHeadingRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [selected]);

  const statusText = isSearching
    ? `${filter} · "${trimmedQuery}" 검색 결과 · ${visibleMeetups.length}개`
    : `${filter} · ${visibleMeetups.length}개`;

  return (
    <>
    <div className="page" inert={drawOpen}>
      <header className="site-header">
        <div className="site-brand">
          <h1 className="site-title">모임한칸</h1>
          <p className="site-subtitle">가까운 소모임을 한 칸에 모아 보세요.</p>
        </div>

        <div className="search">
          <input
            type="search"
            className="search-input"
            placeholder="모임 제목이나 분류 검색 (예: ㅈ, 러닝)"
            aria-label="모임 검색"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isTyping}
            aria-controls="search-suggestions"
            aria-activedescendant={
              isTyping && activeIndex >= 0
                ? `suggestion-${suggestions[activeIndex]?.id}`
                : undefined
            }
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            // 검색창 바깥을 누르면 검색을 마치고 결과 카드를 보여 준다.
            onBlur={() => {
              if (isTyping) finishSearch();
            }}
          />

          {isTyping && (
            <div className="search-panel">
              <div className="search-panel-header">
                <span>추천 모임</span>
                <span className="search-count" role="status">
                  {suggestions.length}개
                </span>
              </div>
              {suggestions.length > 0 ? (
                <ul
                  id="search-suggestions"
                  role="listbox"
                  aria-label="추천 모임"
                  className="search-list"
                >
                  {suggestions.map((meetup, index) => (
                    <li
                      key={meetup.id}
                      id={`suggestion-${meetup.id}`}
                      role="option"
                      aria-selected={index === activeIndex}
                      className={
                        index === activeIndex
                          ? "search-item search-item--active"
                          : "search-item"
                      }
                      // 클릭 시 입력창 포커스가 먼저 빠지지 않도록 막는다.
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => pickSuggestion(meetup)}
                    >
                      <span
                        className={`search-item-category search-item-category--${
                          CATEGORY_CLASS[meetup.category] ?? "all"
                        }`}
                      >
                        {meetup.category}
                      </span>
                      <span className="search-item-title">{meetup.title}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="search-empty">검색 결과가 없습니다</p>
              )}
              <p className="search-hint">
                Enter 또는 바깥을 누르면 결과를 카드로 봅니다 · Esc 지우기
              </p>
            </div>
          )}
        </div>

        <div className="site-actions">
          <button
            ref={drawButtonRef}
            type="button"
            className="draw-open-button"
            aria-haspopup="dialog"
            onClick={() => setDrawOpen(true)}
          >
            모임 랜덤뽑기
          </button>
        </div>
      </header>

      <main className="content">
        <section aria-labelledby="list-title">
          <h2 id="list-title" className="section-title">
            모임 목록
          </h2>
          <div className="filter-bar" role="group" aria-label="모임 분류">
            {filterOptions.map((item) => (
              <button
                key={item}
                type="button"
                className={`filter-button filter-button--${
                  CATEGORY_CLASS[item] ?? "all"
                }`}
                aria-pressed={filter === item}
                onClick={() => handleFilterChange(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {!isTyping && (
            <>
              <p className="list-status" role="status">
                {statusText}
              </p>
              {visibleMeetups.length === 0 && (
                <p className="card-empty">
                  {isSearching
                    ? "검색 결과가 없습니다."
                    : "해당 분류의 모임이 없습니다."}
                </p>
              )}
              <ul className="card-list">
                {visibleMeetups.map((meetup) => {
                  const isSelected = meetup.id === selectedId;
                  const isFavorite = favoriteIds.has(meetup.id);
                  // 분류를 골랐거나 검색을 마쳤을 때 분류 색으로 강조한다.
                  const categoryClass =
                    highlightCategory && CATEGORY_CLASS[meetup.category]
                      ? ` card--${CATEGORY_CLASS[meetup.category]}`
                      : "";
                  return (
                    <li
                      key={meetup.id}
                      className={`card${categoryClass}${
                        isSelected ? " card--selected" : ""
                      }`}
                    >
                      <button
                        type="button"
                        className="favorite-button"
                        aria-pressed={isFavorite}
                        aria-label={
                          isFavorite
                            ? `${meetup.title} 관심 모임에서 빼기`
                            : `${meetup.title} 관심 모임에 추가`
                        }
                        onClick={() => toggleFavorite(meetup.id)}
                      >
                        <HeartIcon />
                      </button>
                      <span className="card-category">{meetup.category}</span>
                      <h3 className="card-title">{meetup.title}</h3>
                      <p className="card-meta">{meetup.schedule}</p>
                      <button
                        type="button"
                        className="button button--primary"
                        onClick={() => setSelectedId(meetup.id)}
                        aria-pressed={isSelected}
                      >
                        {isSelected ? "보는 중" : "상세 보기"}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>

        {!isTyping && (
          <section className="detail" aria-live="polite">
            {selected ? (
              <div className="detail-panel">
                <h2
                  ref={detailHeadingRef}
                  tabIndex={-1}
                  className="detail-title"
                >
                  {selected.title}
                </h2>
                <dl className="detail-list">
                  <div className="detail-row">
                    <dt>일시</dt>
                    <dd>{selected.schedule}</dd>
                  </div>
                  <div className="detail-row">
                    <dt>장소</dt>
                    <dd>{selected.place}</dd>
                  </div>
                  <div className="detail-row">
                    <dt>소개</dt>
                    <dd>{selected.description}</dd>
                  </div>
                  <div className="detail-row">
                    <dt>준비물</dt>
                    <dd>{selected.supplies.join(", ")}</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={() => setSelectedId(null)}
                >
                  상세 닫기
                </button>
              </div>
            ) : (
              <p className="detail-empty">
                모임 카드의 상세 보기 버튼을 눌러 자세한 정보를 확인하세요.
              </p>
            )}
          </section>
        )}
      </main>
    </div>

    {drawOpen && (
      <RandomDraw
        favoriteIds={favoriteIds}
        onToggleFavorite={toggleFavorite}
        onClose={closeDraw}
      />
    )}
    </>
  );
}
