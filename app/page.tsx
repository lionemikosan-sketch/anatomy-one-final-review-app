"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Mode = "bone" | "random" | "weak";

type BoneGroup = {
  id: string;
  name: string;
  region: string;
  terms: readonly string[];
};

type StudyCard = {
  id: string;
  term: string;
  groupId: string;
  groupName: string;
  region: string;
};

const BONE_GROUPS: readonly BoneGroup[] = [
  {
    id: "vertebra",
    name: "椎骨",
    region: "脊椎",
    terms: [
      "椎体",
      "椎弓",
      "椎間孔",
      "棘突起",
      "横突起",
      "上関節突起",
      "下関節突起",
      "上椎切痕",
      "下椎切痕",
    ],
  },
  { id: "axis", name: "軸椎", region: "脊椎", terms: ["歯突起"] },
  {
    id: "thoracic-vertebra",
    name: "胸椎",
    region: "脊椎",
    terms: ["肋骨窩", "横突肋骨窩"],
  },
  {
    id: "lumbar-vertebra",
    name: "腰椎",
    region: "脊椎",
    terms: ["乳頭突起", "副突起"],
  },
  {
    id: "sacrum",
    name: "仙骨",
    region: "脊椎",
    terms: ["仙骨底", "岬角", "仙骨尖", "前仙骨孔", "後仙骨孔", "耳状面"],
  },
  {
    id: "sternum",
    name: "胸骨",
    region: "胸郭",
    terms: ["胸骨柄", "胸骨体", "剣状突起", "胸骨角"],
  },
  {
    id: "clavicle",
    name: "鎖骨",
    region: "上肢",
    terms: ["胸骨端（内側）", "肩峰端（外側）"],
  },
  {
    id: "scapula",
    name: "肩甲骨",
    region: "上肢",
    terms: [
      "上角",
      "下角",
      "外側角",
      "上縁",
      "内側縁",
      "外側縁",
      "肩甲棘",
      "肩峰",
      "烏口突起",
      "関節上結節",
      "関節下結節",
      "棘上窩",
      "棘下窩",
      "肩甲下窩",
      "肩甲切痕",
    ],
  },
  {
    id: "humerus",
    name: "上腕骨",
    region: "上肢",
    terms: [
      "上腕骨頭",
      "大結節",
      "小結節",
      "結節間溝",
      "大結節稜",
      "小結節稜",
      "橈骨神経溝",
      "上腕骨滑車",
      "上腕骨小頭",
      "内側上顆",
      "外側上顆",
      "尺骨神経溝",
    ],
  },
  {
    id: "ulna",
    name: "尺骨",
    region: "上肢",
    terms: [
      "肘頭",
      "滑車切痕",
      "鈎状突起",
      "橈骨切痕",
      "尺骨粗面",
      "尺骨頭",
      "茎状突起",
    ],
  },
  {
    id: "radius",
    name: "橈骨",
    region: "上肢",
    terms: [
      "橈骨頭",
      "橈骨粗面",
      "尺骨切痕",
      "手根関節面",
      "茎状突起",
      "背側結節（リスター結節）",
    ],
  },
  {
    id: "carpals",
    name: "手根骨",
    region: "上肢",
    terms: [
      "舟状骨",
      "月状骨",
      "三角骨",
      "豆状骨",
      "大菱形骨",
      "小菱形骨",
      "有頭骨",
      "有鈎骨",
    ],
  },
  {
    id: "hand-phalanges",
    name: "手の指骨",
    region: "上肢",
    terms: ["基節骨", "中節骨", "末節骨", "底", "体", "頭"],
  },
  {
    id: "hip-bone",
    name: "寛骨",
    region: "下肢",
    terms: ["腸骨", "坐骨", "恥骨", "寛骨臼", "月状面", "寛骨臼窩"],
  },
  {
    id: "ilium",
    name: "腸骨",
    region: "下肢",
    terms: [
      "腸骨稜",
      "上前腸骨棘",
      "下前腸骨棘",
      "上後腸骨棘",
      "下後腸骨棘",
      "腸骨窩",
      "耳状面",
    ],
  },
  {
    id: "ischium",
    name: "坐骨",
    region: "下肢",
    terms: ["坐骨結節", "大坐骨切痕", "小坐骨切痕", "坐骨棘"],
  },
  {
    id: "pubis",
    name: "恥骨",
    region: "下肢",
    terms: ["恥骨上枝", "恥骨下枝", "恥骨結節"],
  },
  {
    id: "femur",
    name: "大腿骨",
    region: "下肢",
    terms: [
      "大腿骨頭",
      "大腿骨頭窩",
      "大腿骨頸",
      "大転子",
      "小転子",
      "転子窩",
      "転子間線",
      "転子間稜",
      "粗線（内側唇、外側唇）",
      "殿筋粗面",
      "内側顆",
      "外側顆",
      "内側上顆",
      "外側上顆",
      "顆間窩",
    ],
  },
  {
    id: "tibia",
    name: "脛骨",
    region: "下肢",
    terms: [
      "内側顆",
      "外側顆",
      "顆間隆起",
      "脛骨粗面",
      "ヒラメ筋線",
      "内果（内くるぶし）",
      "腓骨切痕",
    ],
  },
  {
    id: "fibula",
    name: "腓骨",
    region: "下肢",
    terms: ["腓骨頭", "外果（外くるぶし）"],
  },
  {
    id: "tarsals",
    name: "足根骨",
    region: "下肢",
    terms: [
      "距骨",
      "踵骨",
      "舟状骨",
      "内側楔状骨",
      "中間楔状骨",
      "外側楔状骨",
      "立方骨",
    ],
  },
  { id: "calcaneus", name: "踵骨", region: "下肢", terms: ["載距突起"] },
  {
    id: "metatarsals",
    name: "中足骨",
    region: "下肢",
    terms: ["底", "体", "頭"],
  },
  {
    id: "foot-phalanges",
    name: "足の指骨",
    region: "下肢",
    terms: ["基節骨", "中節骨", "末節骨", "底", "体", "頭"],
  },
] as const;

const ALL_CARDS: StudyCard[] = BONE_GROUPS.flatMap((group) =>
  group.terms.map((term, index) => ({
    id: `${group.id}-${index}`,
    term,
    groupId: group.id,
    groupName: group.name,
    region: group.region,
  })),
);

const DEFAULT_GROUP = "vertebra";
const STORAGE_KEY = "anatomy-one-final-review-v1";

const MODE_DETAILS: Record<Mode, { label: string; eyebrow: string; description: string }> = {
  bone: {
    label: "各骨",
    eyebrow: "骨を選んで集中",
    description: "骨ごとに部位を確認",
  },
  random: {
    label: "ランダム",
    eyebrow: "期末試験レベル",
    description: "全141語からシャッフル",
  },
  weak: {
    label: "苦手克服",
    eyebrow: "まちがいをゼロへ",
    description: "苦手な部位だけ復習",
  },
};

function cardsForGroup(groupId: string) {
  return ALL_CARDS.filter((card) => card.groupId === groupId);
}

function shuffleCards(cards: readonly StudyCard[]) {
  const shuffled = [...cards];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("bone");
  const [selectedGroup, setSelectedGroup] = useState(DEFAULT_GROUP);
  const [deck, setDeck] = useState<StudyCard[]>(() => cardsForGroup(DEFAULT_GROUP));
  const [position, setPosition] = useState(0);
  const [wrongIds, setWrongIds] = useState<Set<string>>(new Set());
  const [soundOn, setSoundOn] = useState(true);
  const [session, setSession] = useState({ correct: 0, wrong: 0 });
  const [totals, setTotals] = useState({ answers: 0, correct: 0 });
  const [completed, setCompleted] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [toast, setToast] = useState("");
  const [loaded, setLoaded] = useState(false);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioContext = useRef<AudioContext | null>(null);

  const currentCard = deck[position];
  const selectedBone = useMemo(
    () => BONE_GROUPS.find((group) => group.id === selectedGroup) ?? BONE_GROUPS[0],
    [selectedGroup],
  );
  const answered = session.correct + session.wrong;
  const accuracy = totals.answers ? Math.round((totals.correct / totals.answers) * 100) : 0;
  const progress = deck.length ? Math.min(((position + 1) / deck.length) * 100, 100) : 0;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as {
          wrongIds?: string[];
          soundOn?: boolean;
          answers?: number;
          correct?: number;
        };
        setWrongIds(new Set(saved.wrongIds ?? []));
        setSoundOn(saved.soundOn ?? true);
        setTotals({ answers: saved.answers ?? 0, correct: saved.correct ?? 0 });
      }
    } catch {
      // A fresh local record is safer than blocking study when storage is unavailable.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        wrongIds: [...wrongIds],
        soundOn,
        answers: totals.answers,
        correct: totals.correct,
      }),
    );
  }, [loaded, soundOn, totals, wrongIds]);

  useEffect(
    () => () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  function playTone(kind: "tap" | "success" | "error") {
    if (!soundOn) return;
    try {
      const AudioCtor =
        window.AudioContext ??
        (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      const context = audioContext.current ?? new AudioCtor();
      audioContext.current = context;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;
      const frequency = kind === "success" ? 660 : kind === "error" ? 220 : 430;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, now);
      if (kind === "success") oscillator.frequency.linearRampToValueAtTime(820, now + 0.08);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.075, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.12);
    } catch {
      // Audio feedback is optional; the visual response remains complete.
    }
  }

  function haptic() {
    if ("vibrate" in navigator) navigator.vibrate(10);
  }

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 1600);
  }

  function resetRound(nextDeck: StudyCard[]) {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    setDeck(nextDeck);
    setPosition(0);
    setSession({ correct: 0, wrong: 0 });
    setCompleted(false);
    setAnimating(false);
  }

  function deckForMode(nextMode: Mode, groupId = selectedGroup) {
    if (nextMode === "bone") return cardsForGroup(groupId);
    if (nextMode === "random") return shuffleCards(ALL_CARDS);
    return ALL_CARDS.filter((card) => wrongIds.has(card.id));
  }

  function changeMode(nextMode: Mode) {
    playTone("tap");
    haptic();
    setMode(nextMode);
    resetRound(deckForMode(nextMode));
  }

  function changeGroup(groupId: string) {
    playTone("tap");
    setSelectedGroup(groupId);
    resetRound(cardsForGroup(groupId));
  }

  function answer(result: "correct" | "wrong") {
    if (!currentCard || animating) return;
    setAnimating(true);
    playTone(result === "correct" ? "success" : "error");
    haptic();

    setSession((previous) => ({
      correct: previous.correct + (result === "correct" ? 1 : 0),
      wrong: previous.wrong + (result === "wrong" ? 1 : 0),
    }));
    setTotals((previous) => ({
      answers: previous.answers + 1,
      correct: previous.correct + (result === "correct" ? 1 : 0),
    }));

    if (result === "wrong") {
      setWrongIds((previous) => new Set(previous).add(currentCard.id));
      showToast("苦手リストに追加しました");
    } else if (mode === "weak") {
      setWrongIds((previous) => {
        const next = new Set(previous);
        next.delete(currentCard.id);
        return next;
      });
      showToast("苦手を1つ克服しました");
    } else {
      showToast("できた！ 次のカードへ");
    }

    advanceTimer.current = setTimeout(() => {
      if (position >= deck.length - 1) {
        setCompleted(true);
      } else {
        setPosition((previous) => previous + 1);
      }
      setAnimating(false);
    }, 230);
  }

  function restart() {
    playTone("tap");
    resetRound(deckForMode(mode));
  }

  return (
    <main className="app-canvas">
      <div className="ambient-shape ambient-shape-left" aria-hidden="true" />
      <div className="ambient-shape ambient-shape-right" aria-hidden="true" />

      <div className="app-shell">
        <header className="app-header">
          <div className="brand-lockup">
            <span className="sun-mark" aria-hidden="true">
              <span />
            </span>
            <div>
              <p className="overline">Anatomy Ⅰ · Final review</p>
              <h1>解剖学Ⅰ 前期期末試験復習アプリ</h1>
            </div>
          </div>

          <button
            type="button"
            className={`sound-toggle ${soundOn ? "is-on" : ""}`}
            aria-pressed={soundOn}
            aria-label={`タップ音を${soundOn ? "オフ" : "オン"}にする`}
            onClick={() => {
              haptic();
              setSoundOn((previous) => !previous);
            }}
          >
            <span aria-hidden="true">{soundOn ? "♪" : "—"}</span>
            <span>音</span>
          </button>
        </header>

        <section className="record-strip" aria-label="学習記録">
          <div>
            <span className="record-label">学習</span>
            <strong>{totals.answers}<small>問</small></strong>
          </div>
          <span className="record-divider" aria-hidden="true" />
          <div>
            <span className="record-label">正答率</span>
            <strong>{accuracy}<small>%</small></strong>
          </div>
          <span className="record-divider" aria-hidden="true" />
          <div>
            <span className="record-label">苦手</span>
            <strong className="record-weak">{wrongIds.size}<small>語</small></strong>
          </div>
        </section>

        <nav className="mode-tabs" role="tablist" aria-label="学習モード">
          {(Object.keys(MODE_DETAILS) as Mode[]).map((modeKey) => (
            <button
              key={modeKey}
              type="button"
              role="tab"
              aria-selected={mode === modeKey}
              className={mode === modeKey ? "is-active" : ""}
              data-testid={`mode-${modeKey}`}
              onClick={() => changeMode(modeKey)}
            >
              <span>{MODE_DETAILS[modeKey].label}</span>
              {modeKey === "weak" && wrongIds.size > 0 ? (
                <b aria-label={`${wrongIds.size}語`}>{wrongIds.size}</b>
              ) : null}
            </button>
          ))}
        </nav>

        <section className="study-panel" aria-live="polite">
          <div className="study-context">
            <div>
              <span className="context-eyebrow">{MODE_DETAILS[mode].eyebrow}</span>
              <p>{MODE_DETAILS[mode].description}</p>
            </div>
            {mode === "bone" ? (
              <label className="bone-select">
                <span className="sr-only">学習する骨を選ぶ</span>
                <select
                  value={selectedGroup}
                  onChange={(event) => changeGroup(event.target.value)}
                  data-testid="bone-select"
                >
                  {BONE_GROUPS.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.region}｜{group.name}（{group.terms.length}語）
                    </option>
                  ))}
                </select>
                <span className="select-chevron" aria-hidden="true">⌄</span>
              </label>
            ) : (
              <span className={`mode-chip mode-chip-${mode}`}>
                {mode === "random" ? "全141語" : `${wrongIds.size}語`}
              </span>
            )}
          </div>

          {deck.length > 0 ? (
            <div className="progress-block">
              <div className="progress-meta">
                <span>{currentCard?.region} · {currentCard?.groupName}</span>
                <strong>{Math.min(position + 1, deck.length)} / {deck.length}</strong>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={deck.length}
                aria-valuenow={Math.min(position + 1, deck.length)}
              >
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>
          ) : null}

          {deck.length === 0 ? (
            <section className="empty-card">
              <span className="empty-sun" aria-hidden="true">✓</span>
              <p className="card-kicker">苦手リストは空です</p>
              <h2>すべて克服できています</h2>
              <p>各骨モードかランダムモードで、もう一度実力を確認しましょう。</p>
              <button type="button" className="primary-small" onClick={() => changeMode("random")}>
                ランダムに挑戦
              </button>
            </section>
          ) : completed ? (
            <section className="complete-card">
              <span className="complete-badge" aria-hidden="true">✓</span>
              <p className="card-kicker">Round complete</p>
              <h2>おつかれさまでした</h2>
              <div className="round-score">
                <div><strong>{session.correct}</strong><span>できた</span></div>
                <div><strong>{session.wrong}</strong><span>間違えた</span></div>
              </div>
              <p>{answered ? `今回の達成率は ${Math.round((session.correct / answered) * 100)}% です。` : "もう一度始めましょう。"}</p>
              <button type="button" className="primary-small" onClick={restart}>
                もう一度
              </button>
            </section>
          ) : (
            <>
              <article
                key={currentCard.id}
                className={`flashcard ${animating ? "is-leaving" : ""}`}
                data-testid="flashcard"
              >
                <span className="card-sun" aria-hidden="true" />
                <span className="card-corner" aria-hidden="true" />
                <div className="card-content">
                  <p className="card-kicker">骨の部位名</p>
                  <h2 data-testid="flashcard-term">{currentCard.term}</h2>
                  <span className="term-underline" aria-hidden="true" />
                  <p className="card-instruction">プリントの該当部位に書き込もう</p>
                </div>
              </article>

              <p className="answer-guide">書けたら結果を記録</p>
              <div className="answer-actions">
                <button
                  type="button"
                  className="answer-button answer-wrong"
                  onClick={() => answer("wrong")}
                  disabled={animating}
                  data-testid="answer-wrong"
                >
                  <span aria-hidden="true">×</span>
                  間違えた
                </button>
                <button
                  type="button"
                  className="answer-button answer-correct"
                  onClick={() => answer("correct")}
                  disabled={animating}
                  data-testid="answer-correct"
                >
                  <span aria-hidden="true">✓</span>
                  できた
                </button>
              </div>
            </>
          )}
        </section>

        <footer>
          元資料の赤文字141語のみを収録 · 記録はこの端末に保存されます
        </footer>
      </div>

      <div className={`toast ${toast ? "is-visible" : ""}`} role="status">
        {toast}
      </div>
    </main>
  );
}
