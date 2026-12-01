import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Award,
  Lightbulb,
  Headphones,
  BookOpen,
  Sparkles,
  RefreshCw,
  ChevronRight,
  Target,
} from 'lucide-react';
import {
  QuizTier,
  QuizCategory,
  CoreCategory,
  QuizQuestion,
  QUIZ_TIERS,
  QUIZ_CATEGORIES,
  CATEGORY_LABELS,
  getTierCategoryCounts,
  sampleRandomQuiz,
  getScoreReaction,
  buildStudyPrescription,
  QuizAnswerSummary,
} from './quizData';

interface QuizHistoryItem {
  date: string;
  tier: QuizTier;
  category: QuizCategory;
  score: number;
  total: number;
  pct: number;
  gradeLabel: string;
}

interface QuizSectionProps {
  onSpeak: (text: string) => void;
  onNavigate: (tab: string) => void;
}

const HISTORY_STORAGE_KEY = 'jpn_quiz_history_v2';
const SEEN_STORAGE_PREFIX = 'jpn_quiz_seen_v2_';

function loadSeenIds(tier: QuizTier): Set<string> {
  try {
    const raw = localStorage.getItem(`${SEEN_STORAGE_PREFIX}${tier}`);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

function saveSeenIds(tier: QuizTier, ids: Set<string>) {
  try {
    // Once all 1,000 questions have been experienced, keep the latest cycle cleanly
    const arr = Array.from(ids);
    const trimmed = arr.length >= 1000 ? arr.slice(arr.length - 50) : arr;
    localStorage.setItem(`${SEEN_STORAGE_PREFIX}${tier}`, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}

export const QuizSection: React.FC<QuizSectionProps> = ({ onSpeak, onNavigate }) => {
  const [phase, setPhase] = useState<'setup' | 'playing' | 'result'>('setup');
  const [selectedTier, setSelectedTier] = useState<QuizTier>('beginner');
  const [selectedCategory, setSelectedCategory] = useState<QuizCategory>('all');
  const [questionCount, setQuestionCount] = useState<number>(10);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [usedHintCurrent, setUsedHintCurrent] = useState(false);
  const [records, setRecords] = useState<QuizAnswerSummary[]>([]);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong'>('all');
  const [isRetryMode, setIsRetryMode] = useState(false);

  const [history, setHistory] = useState<QuizHistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [seenCounts, setSeenCounts] = useState<Record<QuizTier, number>>(() => ({
    beginner: loadSeenIds('beginner').size,
    intermediate: loadSeenIds('intermediate').size,
    advanced: loadSeenIds('advanced').size,
  }));

  const autoSpokeIdRef = useRef<string | null>(null);

  const categoryCounts = useMemo(() => getTierCategoryCounts(selectedTier), [selectedTier]);

  const currentTierMeta = useMemo(
    () => QUIZ_TIERS.find((t) => t.id === selectedTier) || QUIZ_TIERS[0],
    [selectedTier]
  );

  const bestByTier = useMemo(() => {
    const map: Partial<Record<QuizTier, QuizHistoryItem>> = {};
    for (const h of history) {
      if (!map[h.tier] || h.pct > map[h.tier]!.pct) {
        map[h.tier] = h;
      }
    }
    return map;
  }, [history]);

  const currentQuestion = questions[currentIndex];
  const isAnswered = selectedOption !== null;
  const isCorrectSelection =
    isAnswered && currentQuestion ? selectedOption === currentQuestion.correctIndex : false;

  // Auto-play audio once when a listening-only question appears
  useEffect(() => {
    if (
      phase === 'playing' &&
      currentQuestion &&
      currentQuestion.isListeningOnly &&
      autoSpokeIdRef.current !== `${currentIndex}:${currentQuestion.id}`
    ) {
      autoSpokeIdRef.current = `${currentIndex}:${currentQuestion.id}`;
      const timer = setTimeout(() => {
        onSpeak(currentQuestion.audioText);
      }, 280);
      return () => clearTimeout(timer);
    }
  }, [phase, currentIndex, currentQuestion, onSpeak]);

  const startRandomQuiz = (
    tierOverride?: QuizTier,
    categoryOverride?: QuizCategory,
    countOverride?: number
  ) => {
    const targetTier = tierOverride ?? selectedTier;
    const targetCat = categoryOverride ?? selectedCategory;
    const targetCount = countOverride ?? questionCount;

    if (tierOverride) setSelectedTier(tierOverride);
    if (categoryOverride) setSelectedCategory(categoryOverride);

    const seen = loadSeenIds(targetTier);
    const sampled = sampleRandomQuiz(targetTier, targetCat, targetCount, seen);
    if (sampled.length === 0) return;

    // Record newly drawn IDs so subsequent runs keep giving fresh unseen questions
    sampled.forEach((q) => seen.add(q.id));
    saveSeenIds(targetTier, seen);
    setSeenCounts((prev) => ({
      ...prev,
      [targetTier]: loadSeenIds(targetTier).size,
    }));

    autoSpokeIdRef.current = null;
    setQuestions(sampled);
    setCurrentIndex(0);
    setSelectedOption(null);
    setShowHint(false);
    setUsedHintCurrent(false);
    setRecords([]);
    setReviewFilter('all');
    setIsRetryMode(false);
    setPhase('playing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startWrongRetry = () => {
    const wrongQuestions = records.filter((r) => !r.isCorrect).map((r) => r.question);
    if (wrongQuestions.length === 0) return;
    autoSpokeIdRef.current = null;
    setQuestions(wrongQuestions);
    setCurrentIndex(0);
    setSelectedOption(null);
    setShowHint(false);
    setUsedHintCurrent(false);
    setRecords([]);
    setReviewFilter('all');
    setIsRetryMode(true);
    setPhase('playing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleHint = () => {
    if (!showHint) {
      setUsedHintCurrent(true);
    }
    setShowHint((prev) => !prev);
  };

  const handleSelectOption = (optionIdx: number) => {
    if (isAnswered || !currentQuestion) return;
    setSelectedOption(optionIdx);
    const isCorrect = optionIdx === currentQuestion.correctIndex;
    setRecords((prev) => [
      ...prev,
      {
        question: currentQuestion,
        selectedIndex: optionIdx,
        isCorrect,
        usedHint: usedHintCurrent,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setShowHint(false);
      setUsedHintCurrent(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const total = records.length;
      const correct = records.filter((r) => r.isCorrect).length;
      const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
      const reaction = getScoreReaction(correct, total, selectedTier);

      if (!isRetryMode && total > 0) {
        const entry: QuizHistoryItem = {
          date: new Date().toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' }),
          tier: selectedTier,
          category: selectedCategory,
          score: correct,
          total,
          pct,
          gradeLabel: reaction.gradeLabel,
        };
        const updated = [entry, ...history].slice(0, 8);
        setHistory(updated);
        try {
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // Ignore storage quota errors
        }
      }
      setPhase('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const resultStats = useMemo(() => {
    const total = records.length;
    const correct = records.filter((r) => r.isCorrect).length;
    const wrong = total - correct;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    const reaction = getScoreReaction(correct, total, selectedTier);
    const prescription = buildStudyPrescription(records, selectedTier);

    const byCat: Partial<Record<CoreCategory, { total: number; correct: number }>> = {};
    for (const r of records) {
      const c = r.question.category;
      if (!byCat[c]) byCat[c] = { total: 0, correct: 0 };
      byCat[c]!.total += 1;
      if (r.isCorrect) byCat[c]!.correct += 1;
    }

    return { total, correct, wrong, pct, reaction, prescription, byCat };
  }, [records, selectedTier]);

  const tierToneMap: Record<
    QuizTier,
    { border: string; activeBg: string; text: string; bar: string }
  > = {
    beginner: {
      border: 'border-emerald-500 ring-2 ring-emerald-100',
      activeBg: 'bg-emerald-50/70',
      text: 'text-emerald-700',
      bar: 'bg-emerald-500',
    },
    intermediate: {
      border: 'border-indigo-500 ring-2 ring-indigo-100',
      activeBg: 'bg-indigo-50/70',
      text: 'text-indigo-700',
      bar: 'bg-indigo-500',
    },
    advanced: {
      border: 'border-rose-500 ring-2 ring-rose-100',
      activeBg: 'bg-rose-50/70',
      text: 'text-rose-700',
      bar: 'bg-rose-500',
    },
  };

  const reactionToneStyles: Record<
    'emerald' | 'indigo' | 'amber' | 'rose',
    { bg: string; border: string; score: string; label: string }
  > = {
    emerald: {
      bg: 'bg-emerald-50/80',
      border: 'border-emerald-200',
      score: 'text-emerald-700',
      label: 'text-emerald-800',
    },
    indigo: {
      bg: 'bg-indigo-50/80',
      border: 'border-indigo-200',
      score: 'text-indigo-700',
      label: 'text-indigo-800',
    },
    amber: {
      bg: 'bg-amber-50/80',
      border: 'border-amber-200',
      score: 'text-amber-700',
      label: 'text-amber-900',
    },
    rose: {
      bg: 'bg-rose-50/80',
      border: 'border-rose-200',
      score: 'text-rose-700',
      label: 'text-rose-900',
    },
  };

  return (
    <motion.section
      key="quiz-section"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      className="max-w-4xl mx-auto px-3 sm:px-5 pb-12"
    >
      <AnimatePresence mode="wait">
        {/* ======================== 1. SETUP VIEW ======================== */}
        {phase === 'setup' && (
          <motion.div
            key="setup"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Editorial Header */}
            <header className="bg-white rounded-3xl border border-rose-100 shadow-sm p-6 sm:p-8">
              <p className="text-xs font-bold tracking-wider uppercase text-rose-500 mb-2">
                초급 · 중급 · 고급 3단계 등급별 1,000문항 · 총 3,000문항 은행
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
                일본어 실력 진단 시험
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                등급을 선택하면 검증된 1,000문항 문제 은행에서 매번 새로운 문제를 랜덤으로 출제합니다.
                모든 문제에 힌트와 원어민 발음 듣기가 제공되며, 시험 종료 후 취약 영역에 맞춘 중점 학습 가이드를 받아볼 수 있습니다.
              </p>
            </header>

            {/* Step 1: Tier Selection */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-7 space-y-6">
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                    1. 시험 등급 선택
                  </h3>
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    등급당 1,000문항 수록
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {QUIZ_TIERS.map((tier) => {
                    const active = selectedTier === tier.id;
                    const styles = tierToneMap[tier.id];
                    const best = bestByTier[tier.id];
                    const seenCount = seenCounts[tier.id] || 0;

                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setSelectedTier(tier.id)}
                        className={`text-left rounded-2xl border p-4 transition-all cursor-pointer flex flex-col justify-between ${
                          active
                            ? `${styles.border} ${styles.activeBg}`
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                        }`}
                      >
                        <div>
                          <div className="flex items-baseline justify-between gap-2 mb-1">
                            <span
                              className={`text-lg font-extrabold ${
                                active ? styles.text : 'text-slate-900'
                              }`}
                            >
                              {tier.label}
                            </span>
                            <span className="text-xs font-bold text-slate-500 whitespace-nowrap">
                              {tier.jlpt}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed mb-3">
                            {tier.subtitle}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                          <span className="font-semibold text-slate-700">
                            {tier.bankSize.toLocaleString()}문항 랜덤
                          </span>
                          <span>
                            {best
                              ? `최고 ${best.pct}점`
                              : seenCount > 0
                                ? `${seenCount}문항 풀이`
                                : '도전 전'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Category Selection */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                    2. 출제 영역 선택
                  </h3>
                  <span className="text-xs font-medium text-slate-500">
                    {currentTierMeta.label} · {currentTierMeta.jlpt}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {QUIZ_CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat.id;
                    const count = categoryCounts[cat.id];
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`text-left rounded-xl border px-3.5 py-3 transition-all cursor-pointer ${
                          active
                            ? 'border-rose-500 bg-rose-50/70 ring-1 ring-rose-200'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-1">
                          <span
                            className={`text-sm font-bold ${
                              active ? 'text-rose-700' : 'text-slate-800'
                            }`}
                          >
                            {cat.label}
                          </span>
                          <span className="text-xs font-semibold text-slate-400 tabular-nums">
                            {count}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                          {cat.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Question Count & Start */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="block text-xs font-bold text-slate-500 mb-2">
                    3. 출제 문항 수 (매번 중복 최소화 랜덤 출제)
                  </span>
                  <div className="flex items-center gap-2">
                    {[10, 15, 20, 30].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setQuestionCount(num)}
                        className={`px-3.5 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer tabular-nums whitespace-nowrap shrink-0 ${
                          questionCount === num
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {num}문항
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => startRandomQuiz()}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-600 active:scale-[0.99] text-white font-extrabold text-base shadow-md shadow-rose-200/80 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{currentTierMeta.shortLabel} 랜덤 시험 시작</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Recent History */}
            {history.length > 0 && (
              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-7">
                <h3 className="text-base font-extrabold text-slate-900 mb-3">최근 응시 기록</h3>
                <div className="divide-y divide-slate-100">
                  {history.slice(0, 5).map((item, idx) => {
                    const tierObj = QUIZ_TIERS.find((t) => t.id === item.tier);
                    const catObj = QUIZ_CATEGORIES.find((c) => c.id === item.category);
                    return (
                      <div
                        key={idx}
                        className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm"
                      >
                        <div className="flex items-center gap-2 text-slate-700">
                          <span className="text-xs text-slate-400 tabular-nums">{item.date}</span>
                          <span className="text-slate-300">·</span>
                          <span className="font-bold text-slate-900">
                            {tierObj?.shortLabel || item.tier}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span>{catObj?.shortLabel || item.category}</span>
                        </div>
                        <div className="flex items-center gap-3 tabular-nums">
                          <span className="text-xs font-semibold text-slate-500">
                            {item.gradeLabel}
                          </span>
                          <span className="font-extrabold text-rose-600">
                            {item.score}/{item.total} ({item.pct}점)
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tier Benchmark Guide */}
            <article className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-7">
              <h3 className="text-base font-extrabold text-slate-900 mb-3">
                초급 · 중급 · 고급 시험 구성 안내
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-600 leading-relaxed">
                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100">
                  <p className="font-extrabold text-emerald-700 mb-1">초급 (JLPT N5 · 1,000문항)</p>
                  <p className="text-xs leading-relaxed">
                    히라가나·가타카나(청음·탁음·요음) 읽기와 듣기, 여행·일상 필수 단어와 기본 회화, 기초 조사(は/が/を/に/で)와 형용사 활용을 점검합니다.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100">
                  <p className="font-extrabold text-indigo-700 mb-1">중급 (JLPT N4~N3 · 1,000문항)</p>
                  <p className="text-xs leading-relaxed">
                    상용 한자어 읽기, 자·타동사 구분, て형·가능형·수동형·조건형(たら/と) 문법과 직장·생활 실전 회화를 폭넓게 다룹니다.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100">
                  <p className="font-extrabold text-rose-700 mb-1">고급 (JLPT N2~N1 · 1,000문항)</p>
                  <p className="text-xs leading-relaxed">
                    비즈니스 존경어·겸양어, 경제·시사 뉴스 어휘, 사자성어·관용구, 〜にもかかわらず·〜ざるを得ない 등 고급 문형을 실전 수준으로 평가합니다.
                  </p>
                </div>
              </div>
            </article>
          </motion.div>
        )}

        {/* ======================== 2. PLAYING VIEW ======================== */}
        {phase === 'playing' && currentQuestion && (
          <motion.div
            key={`playing-${currentIndex}-${currentQuestion.id}`}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200/80 px-4 py-3 shadow-sm">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 min-w-0">
                <button
                  type="button"
                  onClick={() => setPhase('setup')}
                  className="font-bold text-slate-500 hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0"
                >
                  ← 그만하기
                </button>
                <span className="text-slate-300">·</span>
                <span className="font-bold text-slate-900 whitespace-nowrap">
                  {currentTierMeta.shortLabel}
                  {isRetryMode ? ' 오답 복습' : ''}
                </span>
                <span className="text-slate-300 hidden sm:inline">·</span>
                <span className="text-slate-500 hidden sm:inline truncate">
                  {CATEGORY_LABELS[currentQuestion.category]}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs sm:text-sm font-bold tabular-nums whitespace-nowrap shrink-0">
                <span className="text-emerald-600">
                  정답 {records.filter((r) => r.isCorrect).length}
                </span>
                <span className="text-slate-300">|</span>
                <span className="text-slate-900">
                  {currentIndex + 1} / {questions.length}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-500 transition-all duration-300 rounded-full"
                style={{
                  width: `${Math.round(((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100)}%`,
                }}
              />
            </div>

            {/* Question Card */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-8 space-y-5">
              {/* Metadata + Hint Toggle Row */}
              <div className="flex items-center justify-between gap-3">
                <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                  <span className="text-rose-600">Q{currentIndex + 1}</span>
                  <span>·</span>
                  <span>{CATEGORY_LABELS[currentQuestion.category]}</span>
                  {currentQuestion.isListeningOnly && (
                    <>
                      <span>·</span>
                      <span className="text-indigo-600 inline-flex items-center gap-1">
                        <Headphones className="w-3.5 h-3.5" />
                        청취 문제
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleToggleHint}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    showHint
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-slate-100 text-slate-700 hover:bg-amber-50 hover:text-amber-800 border border-transparent'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>{showHint ? '힌트 숨기기' : '힌트 보기'}</span>
                </button>
              </div>

              {/* Prompt */}
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                {currentQuestion.prompt}
              </h3>

              {/* Listening Audio Box (NO Japanese text leaked before answering!) */}
              {currentQuestion.isListeningOnly && (
                <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200/80 p-5 sm:p-6 flex flex-col items-center text-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSpeak(currentQuestion.audioText)}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-extrabold text-base shadow-sm transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-5 h-5" />
                    <span>원어민 발음 듣기</span>
                  </button>
                  <p className="text-xs text-indigo-800/80 font-medium">
                    {isAnswered
                      ? `정답 문장·단어: ${currentQuestion.answerJapanese} (${currentQuestion.answerReading})`
                      : '발음을 반복해서 듣고 아래 일본어 보기 중 들린 표현을 선택하세요.'}
                  </p>
                </div>
              )}

              {/* Visual Japanese Prompt (for non-listening questions) */}
              {!currentQuestion.isListeningOnly && currentQuestion.displayJapanese && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-5 sm:p-6 flex flex-col items-center text-center gap-3">
                  <div
                    className={`font-extrabold text-slate-900 tracking-tight break-keep leading-snug ${
                      currentQuestion.displayJapanese.length <= 4
                        ? 'text-4xl sm:text-5xl'
                        : currentQuestion.displayJapanese.length <= 12
                          ? 'text-2xl sm:text-3xl'
                          : 'text-lg sm:text-2xl'
                    }`}
                  >
                    {currentQuestion.displayJapanese}
                  </div>

                  {(!currentQuestion.hideAudioBeforeAnswer || isAnswered) && (
                    <button
                      type="button"
                      onClick={() => onSpeak(currentQuestion.audioText)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-600 text-slate-700 text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 className="w-4 h-4 text-rose-500" />
                      <span>발음 듣기</span>
                    </button>
                  )}
                </div>
              )}

              {/* Hint Box */}
              <AnimatePresence>
                {showHint && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-2xl bg-amber-50/90 border border-amber-200 px-4 py-3 text-sm text-amber-950 flex items-start gap-2.5">
                      <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold mr-1.5">힌트:</span>
                        <span>{currentQuestion.hint}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* 4 Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {currentQuestion.options.map((opt, idx) => {
                  const isThisSelected = selectedOption === idx;
                  const isThisCorrect = idx === currentQuestion.correctIndex;
                  const optionAudio = currentQuestion.optionAudios?.[idx];

                  let cardClass =
                    'border-slate-200 bg-white hover:border-rose-300 hover:bg-rose-50/30 text-slate-800';
                  if (isAnswered) {
                    if (isThisCorrect) {
                      cardClass =
                        'border-emerald-500 bg-emerald-50/80 text-emerald-950 ring-1 ring-emerald-200';
                    } else if (isThisSelected && !isThisCorrect) {
                      cardClass =
                        'border-rose-500 bg-rose-50/80 text-rose-950 ring-1 ring-rose-200';
                    } else {
                      cardClass = 'border-slate-200 bg-slate-50/60 text-slate-500';
                    }
                  }

                  return (
                    <div
                      key={idx}
                      className={`rounded-2xl border transition-all flex items-stretch overflow-hidden ${cardClass}`}
                    >
                      <button
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(idx)}
                        className={`flex-1 text-left px-4 py-3.5 flex items-center gap-3 min-w-0 ${
                          isAnswered ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 tabular-nums ${
                            isAnswered && isThisCorrect
                              ? 'bg-emerald-600 text-white'
                              : isAnswered && isThisSelected && !isThisCorrect
                                ? 'bg-rose-600 text-white'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {idx + 1}
                        </span>

                        <div className="min-w-0 flex-1">
                          <span
                            className={`block font-bold break-keep leading-snug ${
                              currentQuestion.optionsAreJapanese && opt.length <= 3
                                ? 'text-2xl'
                                : 'text-sm sm:text-base'
                            }`}
                          >
                            {opt}
                          </span>
                          {isAnswered && (isThisCorrect || isThisSelected) && (
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-bold mt-1 ${
                                isThisCorrect ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {isThisCorrect ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  정답
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-3.5 h-3.5" />
                                  내가 고른 답
                                </>
                              )}
                            </span>
                          )}
                        </div>
                      </button>

                      {/* After answering, allow playing pronunciation of EVERY Japanese option (both right & wrong!) */}
                      {isAnswered && optionAudio && (
                        <button
                          type="button"
                          onClick={() => onSpeak(optionAudio)}
                          title={`"${opt}" 발음 듣기`}
                          aria-label={`${opt} 발음 듣기`}
                          className="px-3 border-l border-slate-200/80 bg-white/80 hover:bg-white text-slate-600 hover:text-rose-600 flex items-center justify-center gap-1 text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          <Volume2 className="w-4 h-4" />
                          <span className="hidden sm:inline">발음</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Immediate Feedback + Pronunciation Controls (Works for BOTH Right and Wrong!) */}
              <AnimatePresence>
                {isAnswered && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
                      isCorrectSelection
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : 'bg-rose-50/70 border-rose-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {isCorrectSelection ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                        )}
                        <span
                          className={`font-extrabold text-base ${
                            isCorrectSelection ? 'text-emerald-900' : 'text-rose-900'
                          }`}
                        >
                          {isCorrectSelection ? '정답입니다!' : '아쉽습니다! 오답입니다.'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSpeak(currentQuestion.audioText)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-rose-400 text-slate-800 hover:text-rose-600 text-xs font-extrabold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Volume2 className="w-4 h-4 text-rose-500" />
                          <span>정답 발음 듣기</span>
                        </button>

                        {!isCorrectSelection &&
                          selectedOption !== null &&
                          currentQuestion.optionAudios?.[selectedOption] && (
                            <button
                              type="button"
                              onClick={() =>
                                onSpeak(currentQuestion.optionAudios![selectedOption])
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/80 border border-rose-200 hover:border-rose-400 text-rose-700 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Volume2 className="w-4 h-4" />
                              <span>내 선택 발음 듣기</span>
                            </button>
                          )}
                      </div>
                    </div>

                    <div className="bg-white/90 rounded-xl border border-slate-200/70 p-3.5 space-y-1 text-sm">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="font-extrabold text-slate-900 text-base">
                          {currentQuestion.answerJapanese}
                        </span>
                        <span className="text-slate-500 text-xs font-semibold">
                          [{currentQuestion.answerReading}]
                        </span>
                        <span className="text-rose-600 font-bold text-sm">
                          · {currentQuestion.answerMeaning}
                        </span>
                      </div>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                        {currentQuestion.explanation}
                      </p>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {currentIndex + 1 < questions.length
                            ? '다음 문제'
                            : '점수 및 학습 처방 보기'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* ======================== 3. RESULT & STUDY PRESCRIPTION VIEW ======================== */}
        {phase === 'result' && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Dynamic Score & Reaction Banner */}
            <div
              className={`rounded-3xl border p-6 sm:p-8 shadow-sm ${
                reactionToneStyles[resultStats.reaction.tone].bg
              } ${reactionToneStyles[resultStats.reaction.tone].border}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2 text-xs font-extrabold tracking-wide text-slate-600">
                    <Award className="w-4 h-4 text-rose-500" />
                    <span>{currentTierMeta.label}</span>
                    <span>·</span>
                    <span>{resultStats.reaction.badgeText}</span>
                    <span>·</span>
                    <span>{resultStats.reaction.gradeLabel}</span>
                  </div>
                  <h2
                    className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                      reactionToneStyles[resultStats.reaction.tone].label
                    }`}
                  >
                    {resultStats.reaction.headline}
                  </h2>
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                    {resultStats.reaction.reactionMessage}
                  </p>
                </div>

                <div className="bg-white/90 rounded-2xl border border-white/80 px-6 py-4 text-center shrink-0 shadow-xs">
                  <div
                    className={`text-4xl sm:text-5xl font-black tabular-nums ${
                      reactionToneStyles[resultStats.reaction.tone].score
                    }`}
                  >
                    {resultStats.pct}
                    <span className="text-xl font-bold ml-0.5">점</span>
                  </div>
                  <div className="text-xs font-bold text-slate-500 mt-1 tabular-nums">
                    맞힘 {resultStats.correct} · 틀림 {resultStats.wrong} / 총 {resultStats.total}문항
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 mt-6 pt-5 border-t border-slate-900/10">
                <button
                  type="button"
                  onClick={() => startRandomQuiz()}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-sm shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>새 랜덤 문제 풀기</span>
                </button>

                {resultStats.wrong > 0 && (
                  <button
                    type="button"
                    onClick={startWrongRetry}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>틀린 {resultStats.wrong}문항만 다시 풀기</span>
                  </button>
                )}

                {resultStats.prescription.recommendedNextTier && (
                  <button
                    type="button"
                    onClick={() =>
                      startRandomQuiz(resultStats.prescription.recommendedNextTier, 'all')
                    }
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {resultStats.prescription.recommendedNextTier === 'intermediate'
                        ? '중급 시험 도전하기'
                        : '고급 시험 도전하기'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setPhase('setup')}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>등급 · 설정 변경</span>
                </button>
              </div>
            </div>

            {/* Personalized Focused Study Prescription */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-7 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-rose-500 mb-0.5">맞춤 중점 학습 처방</p>
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {resultStats.prescription.headline}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    {resultStats.prescription.summary}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-1">
                {resultStats.prescription.focusItems.map((item) => (
                  <div
                    key={item.category}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                        <span className="text-slate-900">{item.categoryLabel}</span>
                        <span
                          className={
                            item.accuracy >= 80
                              ? 'text-emerald-600'
                              : item.accuracy >= 50
                                ? 'text-amber-600'
                                : 'text-rose-600'
                          }
                        >
                          정답률 {item.accuracy}%{item.missedCount > 0 ? ` · 오답 ${item.missedCount}` : ''}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{item.advice}</p>
                    </div>

                    <a
                      href={`/${item.targetTab}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(item.targetTab);
                      }}
                      className="inline-flex items-center justify-between px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-rose-300 text-xs font-bold text-slate-800 hover:text-rose-600 transition-colors"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-rose-500" />
                        {item.targetLabel}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-7">
              <h3 className="text-base font-extrabold text-slate-900 mb-4">영역별 성취도</h3>
              <div className="space-y-3">
                {(Object.entries(resultStats.byCat) as [CoreCategory, { total: number; correct: number }][]).map(
                  ([cat, stat]) => {
                    const catPct = Math.round((stat.correct / stat.total) * 100);
                    return (
                      <div key={cat} className="space-y-1">
                        <div className="flex items-center justify-between text-xs sm:text-sm tabular-nums">
                          <span className="font-bold text-slate-800">{CATEGORY_LABELS[cat]}</span>
                          <span className="font-bold text-slate-600">
                            {stat.correct} / {stat.total} ({catPct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              catPct >= 80
                                ? 'bg-emerald-500'
                                : catPct >= 50
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                            }`}
                            style={{ width: `${catPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>

            {/* Full Review List with Pronunciation Playback for BOTH Right & Wrong Answers */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                    전체 문항 복습 &amp; 발음 다시 듣기
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    맞힌 문항과 틀린 문항 모두 원어민 발음을 다시 들으며 복습할 수 있습니다.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setReviewFilter('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap tabular-nums ${
                      reviewFilter === 'all'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    전체 ({records.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewFilter('wrong')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap tabular-nums ${
                      reviewFilter === 'wrong'
                        ? 'bg-white text-rose-600 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    오답만 ({resultStats.wrong})
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {records
                  .map((rec, originalIdx) => ({ rec, originalIdx }))
                  .filter(({ rec }) => (reviewFilter === 'wrong' ? !rec.isCorrect : true))
                  .map(({ rec, originalIdx }) => {
                    const q = rec.question;
                    const userChoice = q.options[rec.selectedIndex];
                    const correctChoice = q.options[q.correctIndex];
                    const wrongChoiceAudio =
                      !rec.isCorrect && q.optionAudios?.[rec.selectedIndex]
                        ? q.optionAudios[rec.selectedIndex]
                        : null;

                    return (
                      <div
                        key={`${originalIdx}-${q.id}`}
                        className={`rounded-2xl border p-4 space-y-2.5 ${
                          rec.isCorrect
                            ? 'border-emerald-200/80 bg-emerald-50/30'
                            : 'border-rose-200/80 bg-rose-50/35'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-bold">
                            {rec.isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            )}
                            <span className={rec.isCorrect ? 'text-emerald-700' : 'text-rose-700'}>
                              Q{originalIdx + 1} · {rec.isCorrect ? '정답' : '오답'}
                            </span>
                            <span className="text-slate-300">·</span>
                            <span className="text-slate-500">{CATEGORY_LABELS[q.category]}</span>
                            {rec.usedHint && (
                              <>
                                <span className="text-slate-300">·</span>
                                <span className="text-amber-700">힌트 사용</span>
                              </>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onSpeak(q.audioText)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-rose-400 text-slate-800 hover:text-rose-600 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Volume2 className="w-3.5 h-3.5 text-rose-500" />
                              <span>정답 발음 듣기</span>
                            </button>

                            {wrongChoiceAudio && (
                              <button
                                type="button"
                                onClick={() => onSpeak(wrongChoiceAudio)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-rose-200 hover:border-rose-400 text-rose-700 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                                <span>내 선택 발음</span>
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="text-sm font-bold text-slate-900">
                          {q.prompt}
                          {q.displayJapanese && (
                            <span className="ml-2 text-rose-700 font-extrabold">
                              「{q.displayJapanese}」
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
                          <span>
                            <strong className="text-emerald-700">정답:</strong>{' '}
                            <span className="font-bold text-slate-900">{correctChoice}</span>
                          </span>
                          {!rec.isCorrect && (
                            <span>
                              <strong className="text-rose-700">내 선택:</strong>{' '}
                              <span className="font-bold text-rose-800">{userChoice}</span>
                            </span>
                          )}
                        </div>

                        <div className="text-xs text-slate-600 bg-white/80 rounded-xl px-3 py-2 border border-slate-200/60 leading-relaxed">
                          <span className="font-bold text-slate-900 mr-1.5">
                            {q.answerJapanese}
                          </span>
                          <span className="text-slate-500 mr-1.5">[{q.answerReading}]</span>
                          <span className="text-slate-700">{q.explanation}</span>
                        </div>
                      </div>
                    );
                  })}

                {reviewFilter === 'wrong' && resultStats.wrong === 0 && (
                  <p className="text-center py-6 text-sm font-bold text-emerald-700">
                    틀린 문항이 없습니다! 전체 탭에서 맞힌 문항의 발음도 다시 들어볼 수 있습니다.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};
