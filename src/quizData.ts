import {
  BEGINNER_CHARS,
  BEGINNER_VOCAB,
  BEGINNER_SENTENCES,
  generateBeginnerGrammarSet,
  VocabEntry,
  SentenceEntry,
  GrammarEntry,
} from './quiz/beginnerData';
import {
  INTERMEDIATE_VOCAB,
  INTERMEDIATE_SENTENCES,
  generateIntermediateGrammarSet,
} from './quiz/intermediateData';
import {
  ADVANCED_VOCAB,
  ADVANCED_SENTENCES,
  generateAdvancedGrammarSet,
} from './quiz/advancedData';

export type QuizTier = 'beginner' | 'intermediate' | 'advanced';
export type QuizCategory = 'all' | 'reading' | 'vocab' | 'listening' | 'conversation' | 'grammar';
export type CoreCategory = Exclude<QuizCategory, 'all'>;

export interface QuizQuestion {
  id: string;
  tier: QuizTier;
  category: CoreCategory;
  prompt: string;
  /** Displayed Japanese text (omitted for pure listening questions so text is never leaked before answering) */
  displayJapanese?: string;
  /** True when the learner must listen first without seeing the Japanese text */
  isListeningOnly?: boolean;
  /** True when displayJapanese contains a blank （　） so audio should unlock only after answering */
  hideAudioBeforeAnswer?: boolean;
  /** Japanese text to pronounce via TTS (always available after answering, and before answering except masked grammar) */
  audioText: string;
  options: string[];
  /** Per-option Japanese TTS text when options are in Japanese so users can listen to both right & wrong choices */
  optionAudios?: string[];
  optionsAreJapanese: boolean;
  correctIndex: number;
  hint: string;
  answerJapanese: string;
  answerReading: string;
  answerMeaning: string;
  explanation: string;
}

export interface TierMeta {
  id: QuizTier;
  label: string;
  shortLabel: string;
  jlpt: string;
  subtitle: string;
  bankSize: number;
  accentClass: string;
}

export const QUIZ_TIERS: TierMeta[] = [
  {
    id: 'beginner',
    label: '초급 시험',
    shortLabel: '초급',
    jlpt: 'JLPT N5 기준',
    subtitle: '히라가나·가타카나, 기초 필수 어휘, 여행·인사 회화, 기본 조사',
    bankSize: 1000,
    accentClass: 'emerald',
  },
  {
    id: 'intermediate',
    label: '중급 시험',
    shortLabel: '중급',
    jlpt: 'JLPT N4~N3 기준',
    subtitle: '상용 한자 읽기, 동사 활용(て형·가능·수동), 실전 생활·직장 표현',
    bankSize: 1000,
    accentClass: 'indigo',
  },
  {
    id: 'advanced',
    label: '고급 시험',
    shortLabel: '고급',
    jlpt: 'JLPT N2~N1 기준',
    subtitle: '비즈니스 경어, 시사·뉴스 어휘, 사자성어·관용구, 고급 복합 문형',
    bankSize: 1000,
    accentClass: 'rose',
  },
];

export const QUIZ_CATEGORIES: { id: QuizCategory; label: string; shortLabel: string; desc: string }[] = [
  { id: 'all', label: '전체 종합', shortLabel: '종합', desc: '5개 영역 균형 출제' },
  { id: 'reading', label: '문자·읽기', shortLabel: '문자·읽기', desc: '가나·한자 읽기 정확도' },
  { id: 'vocab', label: '어휘·뜻', shortLabel: '어휘', desc: '필수 단어와 의미 매칭' },
  { id: 'listening', label: '듣기·발음', shortLabel: '듣기', desc: '음성 청취 후 일본어·뜻 선택' },
  { id: 'conversation', label: '실전 회화', shortLabel: '회화', desc: '상황별 자연스러운 문장' },
  { id: 'grammar', label: '문법·조사', shortLabel: '문법', desc: '조사·동사 활용·문형 빈칸' },
];

export const CATEGORY_LABELS: Record<CoreCategory, string> = {
  reading: '문자·읽기',
  vocab: '어휘·뜻',
  listening: '듣기·발음',
  conversation: '실전 회화',
  grammar: '문법·조사',
};

const KOREAN_REGEX = /[가-힣]/;
const TARGET_BANK_SIZE = 1000;

// Deterministic PRNG (Mulberry32) so each tier's 1,000-question catalog has stable IDs across sessions
function createSeededRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function trueRandomShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeText(s: string): string {
  return s.replace(/\s+/g, '').replace(/[。、？！?!.()（）「」]/g, '').trim();
}

function sanitizeHint(rawHint: string, correctAnswer: string, fallback: string): string {
  const clean = rawHint.trim();
  if (!clean) return fallback;
  const ansNorm = correctAnswer.trim();
  if (ansNorm.length >= 2 && clean.includes(ansNorm)) {
    return fallback;
  }
  if (ansNorm.length === 1 && (clean.includes(`「${ansNorm}」`) || clean.includes(`"${ansNorm}"`) || clean.includes(`'${ansNorm}'`))) {
    return fallback;
  }
  return clean;
}

/**
 * Strict validator enforcing:
 * 1. Never emit a question where prompt or displayJapanese equals (or leaks) the answer.
 * 2. Listening questions never show displayJapanese before answering.
 * 3. Pure Japanese option questions never contain Korean letters in any option.
 * 4. Always 4 distinct non-empty options, valid correctIndex, audioText, and non-empty hint.
 */
export function validateQuestion(q: QuizQuestion): boolean {
  if (!q.prompt || !q.audioText || !q.hint) return false;
  if (!Array.isArray(q.options) || q.options.length !== 4) return false;
  if (q.correctIndex < 0 || q.correctIndex > 3) return false;

  const trimmedOptions = q.options.map((o) => o.trim());
  if (trimmedOptions.some((o) => !o)) return false;
  if (new Set(trimmedOptions).size !== 4) return false;

  const correctAnswer = trimmedOptions[q.correctIndex];
  const normAnswer = normalizeText(correctAnswer);
  if (!normAnswer) return false;

  // Rule 1: Prompt and displayJapanese must NEVER equal or directly reveal the answer
  if (normalizeText(q.prompt) === normAnswer) return false;

  if (q.displayJapanese !== undefined) {
    const normDisplay = normalizeText(q.displayJapanese);
    if (!normDisplay || normDisplay === normAnswer) return false;

    // For non-blank questions with Japanese options, displayJapanese must not contain the answer verbatim
    if (q.optionsAreJapanese && !q.displayJapanese.includes('（　）')) {
      if (normDisplay.includes(normAnswer) || normAnswer.includes(normDisplay)) {
        return false;
      }
    }
    // For blank questions, the masked sentence itself must not already equal the complete answer sentence
    if (q.displayJapanese.includes('（　）') && normalizeText(q.displayJapanese) === normalizeText(q.answerJapanese)) {
      return false;
    }
  }

  // Rule 2: Pure listening questions must NOT show Japanese text before answering
  if (q.isListeningOnly && q.displayJapanese !== undefined) return false;

  // Rule 3: Japanese-option questions must NEVER leak Korean pronunciation or Korean letters inside options
  if (q.optionsAreJapanese) {
    if (trimmedOptions.some((opt) => KOREAN_REGEX.test(opt))) return false;
    if (!q.optionAudios || q.optionAudios.length !== 4) return false;
  }

  return true;
}

function pickDistinctDistractors<T>(
  pool: T[],
  target: T,
  getKey: (item: T) => string,
  isForbidden: (candidate: T, target: T) => boolean,
  rng: () => number,
  preferSameGroup?: (candidate: T, target: T) => boolean
): string[] | null {
  const targetKey = getKey(target).trim();
  const preferred: string[] = [];
  const secondary: string[] = [];
  const seen = new Set<string>([targetKey]);

  const shuffled = seededShuffle(pool, rng);
  for (const cand of shuffled) {
    const k = getKey(cand).trim();
    if (!k || seen.has(k)) continue;
    if (isForbidden(cand, target)) continue;
    seen.add(k);
    if (preferSameGroup && preferSameGroup(cand, target)) {
      preferred.push(k);
    } else {
      secondary.push(k);
    }
    if (preferred.length >= 3) break;
  }

  const combined = [...preferred, ...secondary].slice(0, 3);
  return combined.length === 3 ? combined : null;
}

function buildOptions(
  correct: string,
  distractors: string[],
  rng: () => number,
  optionsAreJapanese: boolean
): { options: string[]; optionAudios?: string[]; correctIndex: number } {
  const entries = [
    { text: correct.trim(), isCorrect: true },
    ...distractors.slice(0, 3).map((d) => ({ text: d.trim(), isCorrect: false })),
  ];
  const shuffled = seededShuffle(entries, rng);
  const options = shuffled.map((e) => e.text);
  const correctIndex = shuffled.findIndex((e) => e.isCorrect);
  return {
    options,
    optionAudios: optionsAreJapanese ? [...options] : undefined,
    correctIndex,
  };
}

function dedupeBy<T>(items: T[], keyFn: (item: T) => string): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    const k = keyFn(item).trim();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(item);
  }
  return out;
}

function generateVocabQuestions(
  tier: QuizTier,
  vocabList: VocabEntry[],
  rng: () => number,
  includeKanjiReading: boolean
): QuizQuestion[] {
  const uniqueVocab = dedupeBy(vocabList, (v) => v.jp);
  const out: QuizQuestion[] = [];
  let seq = 1;

  for (const item of uniqueVocab) {
    // 1. Kanji -> Hiragana Reading (Intermediate & Advanced; only when jp differs from reading and has no overlap)
    if (
      includeKanjiReading &&
      item.jp !== item.reading &&
      !item.jp.includes(item.reading) &&
      !item.reading.includes(item.jp) &&
      !KOREAN_REGEX.test(item.reading)
    ) {
      const dist = pickDistinctDistractors(
        uniqueVocab,
        item,
        (v) => v.reading,
        (c, t) =>
          c.reading === t.reading ||
          c.jp === t.jp ||
          t.jp.includes(c.reading) ||
          KOREAN_REGEX.test(c.reading),
        rng,
        (c, t) => Math.abs(c.reading.length - t.reading.length) <= 1
      );
      if (dist) {
        const built = buildOptions(item.reading, dist, rng, true);
        const q: QuizQuestion = {
          id: `${tier}-vr-${seq++}`,
          tier,
          category: 'reading',
          prompt: '다음 일본어 한자·단어의 올바른 히라가나 읽기를 고르세요.',
          displayJapanese: item.jp,
          audioText: item.jp,
          ...built,
          optionsAreJapanese: true,
          hint: sanitizeHint(
            `뜻 힌트: "${item.mean}" (${item.topic} 분야 어휘 · ${item.reading.length}글자 읽기)`,
            item.reading,
            `${item.topic} 분야 어휘이며 읽기는 ${item.reading.length}글자입니다.`
          ),
          answerJapanese: item.jp,
          answerReading: `${item.reading} (${item.koRead})`,
          answerMeaning: item.mean,
          explanation: `「${item.jp}」는 「${item.reading}(${item.koRead})」라고 읽으며, "${item.mean}"이라는 뜻입니다.`,
        };
        if (validateQuestion(q)) out.push(q);
      }
    }

    // 2. Japanese Word -> Korean Meaning (Vocab)
    {
      const dist = pickDistinctDistractors(
        uniqueVocab,
        item,
        (v) => v.mean,
        (c, t) => c.mean === t.mean || c.jp === t.jp,
        rng,
        (c, t) => c.topic === t.topic
      );
      if (dist) {
        const built = buildOptions(item.mean, dist, rng, false);
        const q: QuizQuestion = {
          id: `${tier}-vm-${seq++}`,
          tier,
          category: 'vocab',
          prompt: '다음 일본어 단어의 알맞은 한국어 뜻을 고르세요.',
          displayJapanese: item.jp,
          audioText: item.jp,
          ...built,
          optionsAreJapanese: false,
          hint: sanitizeHint(item.hint, item.mean, `${item.topic}과(와) 관련된 자주 쓰이는 어휘입니다.`),
          answerJapanese: item.jp,
          answerReading: item.jp === item.reading ? item.koRead : `${item.reading} (${item.koRead})`,
          answerMeaning: item.mean,
          explanation: `「${item.jp}」(${item.koRead})의 뜻은 "${item.mean}"입니다. ${item.hint}`,
        };
        if (validateQuestion(q)) out.push(q);
      }
    }

    // 3. Korean Meaning -> Pure Japanese Word (Vocab)
    if (!KOREAN_REGEX.test(item.jp)) {
      const dist = pickDistinctDistractors(
        uniqueVocab,
        item,
        (v) => v.jp,
        (c, t) => c.jp === t.jp || c.mean === t.mean || KOREAN_REGEX.test(c.jp),
        rng,
        (c, t) => c.topic === t.topic
      );
      if (dist) {
        const built = buildOptions(item.jp, dist, rng, true);
        const q: QuizQuestion = {
          id: `${tier}-vj-${seq++}`,
          tier,
          category: 'vocab',
          prompt: `한국어 뜻 "${item.mean}"에 해당하는 일본어 단어를 고르세요.`,
          audioText: item.jp,
          hideAudioBeforeAnswer: true,
          ...built,
          optionsAreJapanese: true,
          hint: sanitizeHint(
            `${item.hint} (${item.topic} 분야 · 첫 발음 "${item.koRead.slice(0, 1)}")`,
            item.jp,
            `${item.topic} 분야의 일본어 단어입니다.`
          ),
          answerJapanese: item.jp,
          answerReading: item.jp === item.reading ? item.koRead : `${item.reading} (${item.koRead})`,
          answerMeaning: item.mean,
          explanation: `"${item.mean}"은(는) 일본어로 「${item.jp}」(${item.koRead})입니다.`,
        };
        if (validateQuestion(q)) out.push(q);
      }
    }

    // 4. Listening Audio -> Pure Japanese Word (Text hidden, no homophone distractors!)
    if (!KOREAN_REGEX.test(item.jp)) {
      const dist = pickDistinctDistractors(
        uniqueVocab,
        item,
        (v) => v.jp,
        (c, t) =>
          c.jp === t.jp ||
          c.reading === t.reading ||
          c.koRead === t.koRead ||
          KOREAN_REGEX.test(c.jp),
        rng,
        (c, t) => Math.abs(c.reading.length - t.reading.length) <= 1
      );
      if (dist) {
        const built = buildOptions(item.jp, dist, rng, true);
        const q: QuizQuestion = {
          id: `${tier}-vl-${seq++}`,
          tier,
          category: 'listening',
          prompt: '원어민 발음을 듣고 알맞은 일본어 단어를 고르세요.',
          isListeningOnly: true,
          audioText: item.jp,
          ...built,
          optionsAreJapanese: true,
          hint: sanitizeHint(
            `뜻 힌트: "${item.mean}" — ${item.hint}`,
            item.jp,
            `이 단어의 뜻은 "${item.mean}"입니다.`
          ),
          answerJapanese: item.jp,
          answerReading: item.jp === item.reading ? item.koRead : `${item.reading} (${item.koRead})`,
          answerMeaning: item.mean,
          explanation: `들려준 발음은 「${item.jp}」(${item.koRead})이며, "${item.mean}"이라는 뜻입니다.`,
        };
        if (validateQuestion(q)) out.push(q);
      }
    }
  }

  return out;
}

function generateSentenceQuestions(
  tier: QuizTier,
  sentences: SentenceEntry[],
  rng: () => number
): QuizQuestion[] {
  const uniqueSentences = dedupeBy(sentences, (s) => s.jp);
  const out: QuizQuestion[] = [];
  let seq = 1;

  for (const item of uniqueSentences) {
    // 1. Japanese Sentence -> Korean Meaning (Conversation)
    {
      const dist = pickDistinctDistractors(
        uniqueSentences,
        item,
        (s) => s.mean,
        (c, t) => c.mean === t.mean || c.jp === t.jp,
        rng
      );
      if (dist) {
        const built = buildOptions(item.mean, dist, rng, false);
        const q: QuizQuestion = {
          id: `${tier}-sm-${seq++}`,
          tier,
          category: 'conversation',
          prompt: '다음 일본어 문장의 자연스러운 한국어 뜻을 고르세요.',
          displayJapanese: item.jp,
          audioText: item.jp,
          ...built,
          optionsAreJapanese: false,
          hint: sanitizeHint(`상황 힌트: ${item.situation}. ${item.hint}`, item.mean, `상황 힌트: ${item.situation}`),
          answerJapanese: item.jp,
          answerReading: item.koRead,
          answerMeaning: item.mean,
          explanation: `「${item.jp}」(${item.koRead})는 "${item.mean}"이라는 뜻으로, ${item.situation} 쓰입니다.`,
        };
        if (validateQuestion(q)) out.push(q);
      }
    }

    // 2. Situation & Meaning -> Pure Japanese Sentence (Conversation)
    if (!KOREAN_REGEX.test(item.jp)) {
      const dist = pickDistinctDistractors(
        uniqueSentences,
        item,
        (s) => s.jp,
        (c, t) => c.jp === t.jp || c.mean === t.mean || KOREAN_REGEX.test(c.jp),
        rng
      );
      if (dist) {
        const built = buildOptions(item.jp, dist, rng, true);
        const q: QuizQuestion = {
          id: `${tier}-sj-${seq++}`,
          tier,
          category: 'conversation',
          prompt: `[${item.situation}] "${item.mean}"을(를) 일본어로 알맞게 표현한 문장은?`,
          audioText: item.jp,
          hideAudioBeforeAnswer: true,
          ...built,
          optionsAreJapanese: true,
          hint: sanitizeHint(item.hint, item.jp, `${item.situation} 자주 쓰이는 핵심 표현입니다.`),
          answerJapanese: item.jp,
          answerReading: item.koRead,
          answerMeaning: item.mean,
          explanation: `"${item.mean}"은(는) 일본어로 「${item.jp}」(${item.koRead})라고 말합니다.`,
        };
        if (validateQuestion(q)) out.push(q);
      }
    }

    // 3. Pure Audio Listening -> Pure Japanese Sentence (Listening, ZERO Korean in options!)
    if (!KOREAN_REGEX.test(item.jp)) {
      const dist = pickDistinctDistractors(
        uniqueSentences,
        item,
        (s) => s.jp,
        (c, t) => c.jp === t.jp || c.koRead === t.koRead || KOREAN_REGEX.test(c.jp),
        rng,
        (c, t) => Math.abs(c.jp.length - t.jp.length) <= 6
      );
      if (dist) {
        const built = buildOptions(item.jp, dist, rng, true);
        const q: QuizQuestion = {
          id: `${tier}-sl-${seq++}`,
          tier,
          category: 'listening',
          prompt: '원어민 음성을 듣고 들린 일본어 문장을 고르세요.',
          isListeningOnly: true,
          audioText: item.jp,
          ...built,
          optionsAreJapanese: true,
          hint: sanitizeHint(
            `뜻 힌트: "${item.mean}" (${item.situation})`,
            item.jp,
            `상황 힌트: ${item.situation}`
          ),
          answerJapanese: item.jp,
          answerReading: item.koRead,
          answerMeaning: item.mean,
          explanation: `들려준 문장은 「${item.jp}」(${item.koRead})이며, "${item.mean}"이라는 뜻입니다.`,
        };
        if (validateQuestion(q)) out.push(q);
      }
    }
  }

  return out;
}

function generateGrammarQuestions(
  tier: QuizTier,
  grammarList: GrammarEntry[],
  rng: () => number
): QuizQuestion[] {
  const uniqueGrammar = dedupeBy(grammarList, (g) => `${g.masked}::${g.answer}`);
  const out: QuizQuestion[] = [];
  let seq = 1;

  for (const item of uniqueGrammar) {
    if (KOREAN_REGEX.test(item.answer) || item.distractors.some((d) => KOREAN_REGEX.test(d))) {
      continue;
    }
    const built = buildOptions(item.answer, [...item.distractors], rng, true);
    const q: QuizQuestion = {
      id: `${tier}-gr-${seq++}`,
      tier,
      category: 'grammar',
      prompt: `빈칸에 들어갈 알맞은 표현을 고르세요. (뜻: ${item.meaning})`,
      displayJapanese: item.masked,
      hideAudioBeforeAnswer: true, // Avoid spoiling the blank answer before user selects
      audioText: item.full,
      ...built,
      optionsAreJapanese: true,
      hint: sanitizeHint(item.hint, item.answer, '앞뒤 문맥과 접속 형태를 살펴 알맞은 문법을 고르세요.'),
      answerJapanese: item.full,
      answerReading: item.koRead === item.full ? item.full : item.koRead,
      answerMeaning: item.meaning,
      explanation: item.explanation,
    };
    if (validateQuestion(q)) out.push(q);
  }

  return out;
}

function generateBeginnerCharQuestions(rng: () => number): QuizQuestion[] {
  const chars = dedupeBy(BEGINNER_CHARS, (c) => c.hira);
  const out: QuizQuestion[] = [];
  let seq = 1;

  for (const ch of chars) {
    // 1. Hiragana -> Korean reading (reading)
    {
      const dist = pickDistinctDistractors(
        chars,
        ch,
        (c) => c.ko,
        (c, t) => c.ko === t.ko || c.hira === t.hira,
        rng,
        (c, t) => c.hira.length === t.hira.length
      );
      if (dist) {
        const built = buildOptions(ch.ko, dist, rng, false);
        const q: QuizQuestion = {
          id: `beginner-ch-hk-${seq++}`,
          tier: 'beginner',
          category: 'reading',
          prompt: '다음 히라가나의 올바른 발음을 고르세요.',
          displayJapanese: ch.hira,
          audioText: ch.hira,
          ...built,
          optionsAreJapanese: false,
          hint: sanitizeHint(ch.hint, ch.ko, `같은 소리의 가타카나는 「${ch.kata}」입니다.`),
          answerJapanese: ch.hira,
          answerReading: ch.ko,
          answerMeaning: `히라가나 ${ch.hira} (가타카나 ${ch.kata})`,
          explanation: `히라가나 「${ch.hira}」는 "${ch.ko}"로 읽으며, 대응하는 가타카나는 「${ch.kata}」입니다.`,
        };
        if (validateQuestion(q)) out.push(q);
      }
    }

    // 2. Katakana -> Korean reading (reading)
    {
      const dist = pickDistinctDistractors(
        chars,
        ch,
        (c) => c.ko,
        (c, t) => c.ko === t.ko || c.kata === t.kata,
        rng,
        (c, t) => c.kata.length === t.kata.length
      );
      if (dist) {
        const built = buildOptions(ch.ko, dist, rng, false);
        const q: QuizQuestion = {
          id: `beginner-ch-kk-${seq++}`,
          tier: 'beginner',
          category: 'reading',
          prompt: '다음 가타카나의 올바른 발음을 고르세요.',
          displayJapanese: ch.kata,
          audioText: ch.hira,
          ...built,
          optionsAreJapanese: false,
          hint: sanitizeHint(ch.hint, ch.ko, `같은 소리의 히라가나는 「${ch.hira}」입니다.`),
          answerJapanese: ch.kata,
          answerReading: ch.ko,
          answerMeaning: `가타카나 ${ch.kata} (히라가나 ${ch.hira})`,
          explanation: `가타카나 「${ch.kata}」는 "${ch.ko}"로 읽으며, 대응하는 히라가나는 「${ch.hira}」입니다.`,
        };
        if (validateQuestion(q)) out.push(q);
      }
    }

    // 3. Hiragana -> Katakana conversion (reading, pure JP options)
    if (ch.hira !== ch.kata) {
      const dist = pickDistinctDistractors(
        chars,
        ch,
        (c) => c.kata,
        (c, t) => c.kata === t.kata || c.ko === t.ko,
        rng,
        (c, t) => c.kata.length === t.kata.length
      );
      if (dist) {
        const built = buildOptions(ch.kata, dist, rng, true);
        const q: QuizQuestion = {
          id: `beginner-ch-h2k-${seq++}`,
          tier: 'beginner',
          category: 'reading',
          prompt: '다음 히라가나와 같은 소리를 내는 가타카나를 고르세요.',
          displayJapanese: ch.hira,
          audioText: ch.hira,
          ...built,
          optionsAreJapanese: true,
          hint: sanitizeHint(`이 글자는 "${ch.ko}"로 읽습니다. ${ch.hint}`, ch.kata, `"${ch.ko}" 소리의 가타카나 모양을 떠올려 보세요.`),
          answerJapanese: ch.kata,
          answerReading: ch.ko,
          answerMeaning: `${ch.hira} ↔ ${ch.kata} (${ch.ko})`,
          explanation: `히라가나 「${ch.hira}」에 대응하는 가타카나는 「${ch.kata}」("${ch.ko}")입니다.`,
        };
        if (validateQuestion(q)) out.push(q);
      }
    }

    // 4. Katakana -> Hiragana conversion (reading, pure JP options)
    if (ch.hira !== ch.kata) {
      const dist = pickDistinctDistractors(
        chars,
        ch,
        (c) => c.hira,
        (c, t) => c.hira === t.hira || c.ko === t.ko,
        rng,
        (c, t) => c.hira.length === t.hira.length
      );
      if (dist) {
        const built = buildOptions(ch.hira, dist, rng, true);
        const q: QuizQuestion = {
          id: `beginner-ch-k2h-${seq++}`,
          tier: 'beginner',
          category: 'reading',
          prompt: '다음 가타카나와 같은 소리를 내는 히라가나를 고르세요.',
          displayJapanese: ch.kata,
          audioText: ch.hira,
          ...built,
          optionsAreJapanese: true,
          hint: sanitizeHint(`이 글자는 "${ch.ko}"로 읽습니다. ${ch.hint}`, ch.hira, `"${ch.ko}" 소리의 히라가나 모양을 떠올려 보세요.`),
          answerJapanese: ch.hira,
          answerReading: ch.ko,
          answerMeaning: `${ch.kata} ↔ ${ch.hira} (${ch.ko})`,
          explanation: `가타카나 「${ch.kata}」에 대응하는 히라가나는 「${ch.hira}」("${ch.ko}")입니다.`,
        };
        if (validateQuestion(q)) out.push(q);
      }
    }

    // 5. Listening Audio -> Pure Hiragana (listening, NO Korean options!)
    {
      const dist = pickDistinctDistractors(
        chars,
        ch,
        (c) => c.hira,
        (c, t) => c.hira === t.hira || c.ko === t.ko || (t.hira === 'を' && c.hira === 'お') || (t.hira === 'お' && c.hira === 'を'),
        rng,
        (c, t) => c.hira.length === t.hira.length
      );
      if (dist) {
        const built = buildOptions(ch.hira, dist, rng, true);
        const q: QuizQuestion = {
          id: `beginner-ch-lh-${seq++}`,
          tier: 'beginner',
          category: 'listening',
          prompt: '발음을 듣고 알맞은 히라가나 글자를 고르세요.',
          isListeningOnly: true,
          audioText: ch.hira,
          ...built,
          optionsAreJapanese: true,
          hint: sanitizeHint(ch.hint, ch.hira, `들리는 소리에 해당하는 히라가나를 찾아보세요.`),
          answerJapanese: ch.hira,
          answerReading: ch.ko,
          answerMeaning: `히라가나 ${ch.hira} (${ch.ko})`,
          explanation: `들려준 발음 "${ch.ko}"에 해당하는 히라가나는 「${ch.hira}」입니다.`,
        };
        if (validateQuestion(q)) out.push(q);
      }
    }

    // 6. Listening Audio -> Pure Katakana (listening, NO Korean options!)
    {
      const dist = pickDistinctDistractors(
        chars,
        ch,
        (c) => c.kata,
        (c, t) => c.kata === t.kata || c.ko === t.ko || (t.kata === 'ヲ' && c.kata === 'オ') || (t.kata === 'オ' && c.kata === 'ヲ'),
        rng,
        (c, t) => c.kata.length === t.kata.length
      );
      if (dist) {
        const built = buildOptions(ch.kata, dist, rng, true);
        const q: QuizQuestion = {
          id: `beginner-ch-lk-${seq++}`,
          tier: 'beginner',
          category: 'listening',
          prompt: '발음을 듣고 알맞은 가타카나 글자를 고르세요.',
          isListeningOnly: true,
          audioText: ch.hira,
          ...built,
          optionsAreJapanese: true,
          hint: sanitizeHint(ch.hint, ch.kata, `들리는 소리에 해당하는 가타카나를 찾아보세요.`),
          answerJapanese: ch.kata,
          answerReading: ch.ko,
          answerMeaning: `가타카나 ${ch.kata} (${ch.ko})`,
          explanation: `들려준 발음 "${ch.ko}"에 해당하는 가타카나는 「${ch.kata}」입니다.`,
        };
        if (validateQuestion(q)) out.push(q);
      }
    }
  }

  return out;
}

/**
 * Selects exactly TARGET_BANK_SIZE (1,000) unique validated questions per tier,
 * maintaining a balanced distribution across all 5 core categories.
 */
function selectExactBalancedBank(
  tier: QuizTier,
  rawPool: QuizQuestion[],
  rng: () => number
): QuizQuestion[] {
  // Deduplicate by semantic signature to guarantee 1,000 genuinely distinct questions
  const uniqueMap = new Map<string, QuizQuestion>();
  for (const q of rawPool) {
    if (!validateQuestion(q)) continue;
    const sig = `${q.category}::${q.prompt}::${q.displayJapanese || ''}::${q.audioText}::${q.options[q.correctIndex]}`;
    if (!uniqueMap.has(sig)) {
      uniqueMap.set(sig, q);
    }
  }

  const byCategory: Record<CoreCategory, QuizQuestion[]> = {
    reading: [],
    vocab: [],
    listening: [],
    conversation: [],
    grammar: [],
  };
  for (const q of uniqueMap.values()) {
    byCategory[q.category].push(q);
  }

  (Object.keys(byCategory) as CoreCategory[]).forEach((cat) => {
    byCategory[cat] = seededShuffle(byCategory[cat], rng);
  });

  // Prioritize preserving 100% of grammar & conversation, then evenly filling reading/vocab/listening to hit exactly 1,000
  const selected: QuizQuestion[] = [];
  const usedIds = new Set<string>();

  const takeFrom = (cat: CoreCategory, maxCount: number) => {
    let taken = 0;
    for (const q of byCategory[cat]) {
      if (taken >= maxCount) break;
      if (usedIds.has(q.id)) continue;
      selected.push(q);
      usedIds.add(q.id);
      taken++;
    }
  };

  // Initial balanced quota (guarantees healthy representation in every category)
  takeFrom('grammar', 150);
  takeFrom('conversation', 200);
  takeFrom('reading', 220);
  takeFrom('vocab', 230);
  takeFrom('listening', 220);

  // Fill remaining slots up to exact 1,000 in round-robin order from any leftover pools
  const leftovers: CoreCategory[] = ['vocab', 'listening', 'reading', 'conversation', 'grammar'];
  const cursors: Record<CoreCategory, number> = {
    reading: 0,
    vocab: 0,
    listening: 0,
    conversation: 0,
    grammar: 0,
  };

  let progress = true;
  while (selected.length < TARGET_BANK_SIZE && progress) {
    progress = false;
    for (const cat of leftovers) {
      if (selected.length >= TARGET_BANK_SIZE) break;
      const list = byCategory[cat];
      while (cursors[cat] < list.length) {
        const cand = list[cursors[cat]++];
        if (!usedIds.has(cand.id)) {
          selected.push(cand);
          usedIds.add(cand.id);
          progress = true;
          break;
        }
      }
    }
  }

  // Trim if initial quotas slightly exceeded 1,000 and assign clean canonical IDs
  const exactList = seededShuffle(selected.slice(0, TARGET_BANK_SIZE), rng).map((q, idx) => ({
    ...q,
    id: `${tier.slice(0, 3)}-${String(idx + 1).padStart(4, '0')}`,
  }));

  return exactList;
}

const BANK_CACHE: Partial<Record<QuizTier, QuizQuestion[]>> = {};

export function getTierQuizBank(tier: QuizTier): QuizQuestion[] {
  if (BANK_CACHE[tier]) return BANK_CACHE[tier]!;

  if (tier === 'beginner') {
    const rng = createSeededRng(20260101);
    const raw: QuizQuestion[] = [
      ...generateBeginnerCharQuestions(rng),
      ...generateVocabQuestions('beginner', BEGINNER_VOCAB, rng, false),
      ...generateSentenceQuestions('beginner', BEGINNER_SENTENCES, rng),
      ...generateGrammarQuestions('beginner', generateBeginnerGrammarSet(), rng),
    ];
    BANK_CACHE[tier] = selectExactBalancedBank('beginner', raw, rng);
  } else if (tier === 'intermediate') {
    const rng = createSeededRng(20260202);
    const raw: QuizQuestion[] = [
      ...generateVocabQuestions('intermediate', INTERMEDIATE_VOCAB, rng, true),
      ...generateSentenceQuestions('intermediate', INTERMEDIATE_SENTENCES, rng),
      ...generateGrammarQuestions('intermediate', generateIntermediateGrammarSet(), rng),
    ];
    BANK_CACHE[tier] = selectExactBalancedBank('intermediate', raw, rng);
  } else {
    const rng = createSeededRng(20260303);
    const raw: QuizQuestion[] = [
      ...generateVocabQuestions('advanced', ADVANCED_VOCAB, rng, true),
      ...generateSentenceQuestions('advanced', ADVANCED_SENTENCES, rng),
      ...generateGrammarQuestions('advanced', generateAdvancedGrammarSet(), rng),
    ];
    BANK_CACHE[tier] = selectExactBalancedBank('advanced', raw, rng);
  }

  return BANK_CACHE[tier]!;
}

export function getTierCategoryCounts(tier: QuizTier): Record<QuizCategory, number> {
  const bank = getTierQuizBank(tier);
  const counts: Record<QuizCategory, number> = {
    all: bank.length,
    reading: 0,
    vocab: 0,
    listening: 0,
    conversation: 0,
    grammar: 0,
  };
  for (const q of bank) {
    counts[q.category]++;
  }
  return counts;
}

/**
 * Shuffles option positions freshly on every run so repeated visits never memorize button positions.
 */
function shuffleQuestionOptions(q: QuizQuestion): QuizQuestion {
  const indices = trueRandomShuffle([0, 1, 2, 3]);
  const options = indices.map((i) => q.options[i]);
  const optionAudios = q.optionAudios ? indices.map((i) => q.optionAudios![i]) : undefined;
  const correctIndex = indices.indexOf(q.correctIndex);
  return {
    ...q,
    options,
    optionAudios,
    correctIndex,
  };
}

/**
 * Randomly samples `count` questions from the selected tier's 1,000-question bank,
 * prioritizing questions the learner hasn't solved recently.
 */
export function sampleRandomQuiz(
  tier: QuizTier,
  category: QuizCategory,
  count: number,
  seenIds: Set<string> = new Set()
): QuizQuestion[] {
  const bank = getTierQuizBank(tier);
  const filtered = category === 'all' ? bank : bank.filter((q) => q.category === category);

  const unseen = trueRandomShuffle(filtered.filter((q) => !seenIds.has(q.id)));
  const seen = trueRandomShuffle(filtered.filter((q) => seenIds.has(q.id)));
  const pool = [...unseen, ...seen];

  if (category !== 'all') {
    return pool.slice(0, Math.min(count, pool.length)).map(shuffleQuestionOptions);
  }

  // For 'all' mode, keep a balanced mix of all 5 categories while staying fully random
  const cats: CoreCategory[] = ['reading', 'vocab', 'listening', 'conversation', 'grammar'];
  const buckets: Record<CoreCategory, QuizQuestion[]> = {
    reading: [],
    vocab: [],
    listening: [],
    conversation: [],
    grammar: [],
  };
  for (const q of pool) {
    buckets[q.category].push(q);
  }

  const picked: QuizQuestion[] = [];
  const used = new Set<string>();
  const basePerCat = Math.floor(count / cats.length);

  for (const cat of cats) {
    for (const q of buckets[cat].slice(0, basePerCat)) {
      picked.push(q);
      used.add(q.id);
    }
  }

  for (const q of pool) {
    if (picked.length >= count) break;
    if (!used.has(q.id)) {
      picked.push(q);
      used.add(q.id);
    }
  }

  return trueRandomShuffle(picked).map(shuffleQuestionOptions);
}

// --- Score Reactions & Personalized Focused Study Prescription ---

export interface ScoreReaction {
  gradeLabel: string;
  headline: string;
  reactionMessage: string;
  badgeText: string;
  tone: 'emerald' | 'indigo' | 'amber' | 'rose';
}

export function getScoreReaction(correct: number, total: number, tier: QuizTier): ScoreReaction {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const tierName = tier === 'beginner' ? '초급' : tier === 'intermediate' ? '중급' : '고급';

  if (correct === total && total > 0) {
    return {
      gradeLabel: `${tierName} 퍼펙트 마스터`,
      badgeText: '만점 달성',
      headline: `${total}문항 전원 정답! 완벽한 ${tierName} 실력입니다`,
      reactionMessage:
        tier === 'advanced'
          ? `고급 시험 ${total}문항 중 ${correct}문항을 모두 맞히셨습니다. 현지 뉴스와 비즈니스 경어까지 흔들림 없이 소화하는 최상위 실력입니다.`
          : `${tierName} 시험 ${total}문항을 단 하나의 실수도 없이 통과하셨습니다. 이제 다음 단계 시험에 도전해 실력을 한 층 더 끌어올려 보세요.`,
      tone: 'emerald',
    };
  }
  if (pct >= 90) {
    return {
      gradeLabel: `${tierName} 최상위권`,
      badgeText: '탁월한 성적',
      headline: `${total}문항 중 ${correct}문항 정답! 정말 훌륭합니다`,
      reactionMessage: `${tierName} 핵심 어휘와 표현이 머릿속에 탄탄하게 잡혀 있습니다. 틀린 ${total - correct}문항만 발음과 함께 점검하면 완벽에 가깝습니다.`,
      tone: 'emerald',
    };
  }
  if (pct >= 75) {
    return {
      gradeLabel: `${tierName} 합격 안정권`,
      badgeText: '우수한 실력',
      headline: `${total}문항 중 ${correct}문항 정답! 감각이 아주 좋습니다`,
      reactionMessage: `${tierName} 수준의 전반적인 이해도가 높습니다. 아래에서 분석된 취약 영역 한두 가지만 집중 보완하면 다음 시험에서 90점 이상을 노릴 수 있습니다.`,
      tone: 'indigo',
    };
  }
  if (pct >= 60) {
    return {
      gradeLabel: `${tierName} 성장 도약기`,
      badgeText: '절반 이상 통과',
      headline: `${total}문항 중 ${correct}문항 정답! 조금만 더 다듬으면 됩니다`,
      reactionMessage: `기본적인 흐름은 파악하고 있지만 헷갈리는 어휘나 문형에서 점수가 빠졌습니다. 틀린 문항의 발음을 다시 듣고 오답 재도전으로 확실히 내 것으로 만들어 보세요.`,
      tone: 'amber',
    };
  }
  if (pct >= 40) {
    return {
      gradeLabel: `${tierName} 기초 보강 단계`,
      badgeText: '핵심 복습 필요',
      headline: `${total}문항 중 ${correct}문항 정답! 취약 포인트가 선명히 드러났습니다`,
      reactionMessage: `지금 틀린 문제들이 실력을 가장 빠르게 올려 줄 보물입니다. 아래 중점 학습 처방에 따라 핵심 영역부터 하루 10분씩 소리 내어 복습해 보세요.`,
      tone: 'amber',
    };
  }
  return {
    gradeLabel: `${tierName} 입문 집중 단계`,
    badgeText: '차근차근 시작',
    headline: `${total}문항 중 ${correct}문항 정답! 첫걸음을 아주 잘 떼셨습니다`,
    reactionMessage:
      tier === 'beginner'
        ? `아직 낯선 글자와 단어가 많을 뿐입니다. 문자 마스터와 필수 인사말 탭에서 원어민 발음을 들으며 눈과 귀를 먼저 익힌 뒤 다시 도전해 보세요.`
        : `현재 ${tierName} 난이도가 다소 높게 느껴질 수 있습니다. 한 단계 아래 등급으로 기본기를 다지면서 아래 추천 영역을 집중 학습해 보세요.`,
    tone: 'rose',
  };
}

export interface StudyFocusItem {
  category: CoreCategory;
  categoryLabel: string;
  accuracy: number;
  missedCount: number;
  title: string;
  advice: string;
  targetTab: string;
  targetLabel: string;
}

export interface StudyPrescription {
  headline: string;
  summary: string;
  focusItems: StudyFocusItem[];
  recommendedNextTier?: QuizTier;
}

export interface QuizAnswerSummary {
  question: QuizQuestion;
  selectedIndex: number;
  isCorrect: boolean;
  usedHint: boolean;
}

const CATEGORY_STUDY_GUIDES: Record<
  QuizTier,
  Record<CoreCategory, { title: string; advice: string; targetTab: string; targetLabel: string }>
> = {
  beginner: {
    reading: {
      title: '히라가나·가타카나 혼동 글자 집중 암기',
      advice: 'ぬ/め, わ/れ, シ/ツ, ソ/ン처럼 모양이 비슷한 글자를 짝지어 소리 내어 읽으며 구분 연습을 해 보세요.',
      targetTab: 'letters',
      targetLabel: '문자 마스터 바로가기',
    },
    vocab: {
      title: '일상 필수 기초 단어(시간·음식·장소) 반복 복습',
      advice: '눈으로만 보지 말고 단어를 클릭해 발음을 들으면서 뜻과 일본어 소리를 세트로 외우는 것이 효과적입니다.',
      targetTab: 'daily',
      targetLabel: '생활 표현 학습하기',
    },
    listening: {
      title: '원어민 발음 청취 및 탁음·장음 귀 트기',
      advice: '청음과 탁음(か/が), 장음과 단음 차이에 집중하며 정답 공개 후에도 오답 보기 발음까지 비교해 들어 보세요.',
      targetTab: 'letters',
      targetLabel: '발음 들으며 복습하기',
    },
    conversation: {
      title: '여행·인사 상황별 통문장 입으로 따라 읽기',
      advice: '식당 주문, 계산, 인사말은 단어별로 끊지 말고 상황과 함께 통문장으로 3번씩 소리 내어 익혀 두세요.',
      targetTab: 'travel',
      targetLabel: '여행 회화 연습하기',
    },
    grammar: {
      title: '기초 핵심 조사(は/が/を/に/で)와 형용사 과거형 정리',
      advice: '동작 장소는 「で」, 이동 목적지·시각은 「に」, 호불호(好き) 앞에는 「が」가 온다는 핵심 규칙부터 확실히 잡으세요.',
      targetTab: 'greetings',
      targetLabel: '기본 인사·문장 익히기',
    },
  },
  intermediate: {
    reading: {
      title: 'JLPT N4~N3 상용 한자 음독·훈독 구분 훈련',
      advice: '자주 쓰이는 2글자 한자어(経験·確認·連絡)는 장음과 촉음(っ) 유무에 주의하며 히라가나 읽기를 함께 소리 내어 익히세요.',
      targetTab: 'news',
      targetLabel: '일본 소식으로 한자 읽기',
    },
    vocab: {
      title: '중급 동사(자·타동사 쌍)와 부사 뉘앙스 정리',
      advice: '開く/開ける, 消える/消す 같은 자·타동사 짝과 せっかく·めったに 같은 빈출 부사를 예문으로 정리해 두세요.',
      targetTab: 'daily',
      targetLabel: '생활 표현 확장하기',
    },
    listening: {
      title: '문장 단위 청취와 동사 활용 어미 집중 듣기',
      advice: '문장 끝의 そうです(전문/양태), てしまう, ようになる 등 어미에서 핵심 의미가 갈리므로 끝까지 집중해 듣는 습관을 들이세요.',
      targetTab: 'travel',
      targetLabel: '실전 회화 청취 연습',
    },
    conversation: {
      title: '정중한 요청·거절·일정 조율 회화 패턴 숙달',
      advice: '〜ていただけませんか, 〜てもよろしいでしょうか 등 일본 현지에서 자주 쓰는 완곡한 표현을 상황별로 익혀 보세요.',
      targetTab: 'travel',
      targetLabel: '상황별 회화 복습하기',
    },
    grammar: {
      title: 'て형·가능형·수동형·조건형(たら/と) 활용 다지기',
      advice: '5단 동사의 음편 규칙(書いて/飲んで/待って)과 ために/ように, ことにする/ことになる 차이를 오답 노트로 집중 점검하세요.',
      targetTab: 'daily',
      targetLabel: '실전 문장 패턴 보기',
    },
  },
  advanced: {
    reading: {
      title: '고급 시사 한자어·사자성어·관용구 정밀 읽기',
      advice: '逼迫(ひっぱく)·網羅(もうら)·相応しい(ふさわしい)처럼 특수 읽기가 있는 N2~N1 어휘는 음성을 반복 청취하며 암기하세요.',
      targetTab: 'news',
      targetLabel: '일본 소식 원문 감각 키우기',
    },
    vocab: {
      title: '비즈니스·경제 어휘 및 신체 관용구 심화 학습',
      advice: '단순 번역보다 顔が広い·腰が低い·拍車をかける 같은 관용적 쓰임과 뉴스 문맥 속 연어(콜로케이션)를 함께 익히세요.',
      targetTab: 'news',
      targetLabel: '최신 일본 소식 읽기',
    },
    listening: {
      title: '고급 비즈니스 경어 및 뉴스 장문 청해 훈련',
      advice: '존경어와 겸양어가 섞인 문장은 누가 행동의 주체인지 파악하며 듣는 연습이 중요합니다. 오답 음성을 반드시 다시 재생해 보세요.',
      targetTab: 'daily',
      targetLabel: '실전 표현 리스닝',
    },
    conversation: {
      title: '격식 있는 비즈니스 메일·경어(존경어/겸양어) 숙달',
      advice: '拝見する/ご覧になる, 伺う/いらっしゃる 등 윗사람과 내 행동을 정확히 구분해 말하는 경어 쌍을 중점적으로 익히세요.',
      targetTab: 'greetings',
      targetLabel: '인사·예절 기본 다지기',
    },
    grammar: {
      title: 'N2~N1 문어 문형(〜にもかかわらず/〜ざるを得ない/〜かねない) 비교',
      advice: '비슷해 보이지만 뉘앙스가 정반대인 〜わけがない vs 〜わけにはいかない, 〜かねる vs 〜かねない 차이를 예문으로 비교 정리하세요.',
      targetTab: 'news',
      targetLabel: '일본 소식으로 문맥 익히기',
    },
  },
};

export function buildStudyPrescription(
  records: QuizAnswerSummary[],
  tier: QuizTier
): StudyPrescription {
  const total = records.length;
  const correct = records.filter((r) => r.isCorrect).length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  const stats: Partial<Record<CoreCategory, { total: number; correct: number; hintUsed: number }>> = {};
  for (const r of records) {
    const cat = r.question.category;
    if (!stats[cat]) stats[cat] = { total: 0, correct: 0, hintUsed: 0 };
    stats[cat]!.total += 1;
    if (r.isCorrect) stats[cat]!.correct += 1;
    if (r.usedHint) stats[cat]!.hintUsed += 1;
  }

  const ranked = (Object.entries(stats) as [CoreCategory, { total: number; correct: number; hintUsed: number }][])
    .map(([cat, s]) => ({
      category: cat,
      accuracy: Math.round((s.correct / s.total) * 100),
      missedCount: s.total - s.correct,
      hintUsed: s.hintUsed,
    }))
    .sort((a, b) => a.accuracy - b.accuracy || b.missedCount - a.missedCount);

  const weakCategories = ranked.filter((item) => item.missedCount > 0 || item.hintUsed > 0);
  const pickedForFocus = (weakCategories.length > 0 ? weakCategories : ranked).slice(0, 3);

  const focusItems: StudyFocusItem[] = pickedForFocus.map((item) => {
    const guide = CATEGORY_STUDY_GUIDES[tier][item.category];
    return {
      category: item.category,
      categoryLabel: CATEGORY_LABELS[item.category],
      accuracy: item.accuracy,
      missedCount: item.missedCount,
      title: guide.title,
      advice: guide.advice,
      targetTab: guide.targetTab,
      targetLabel: guide.targetLabel,
    };
  });

  if (correct === total && total > 0) {
    const nextTier: QuizTier | undefined =
      tier === 'beginner' ? 'intermediate' : tier === 'intermediate' ? 'advanced' : undefined;
    return {
      headline: nextTier
        ? `완벽합니다! 이제 ${nextTier === 'intermediate' ? '중급' : '고급'} 시험에 도전해 보세요`
        : '최고 등급 만점! 실전 감각을 유지하며 폭넓게 확장해 보세요',
      summary:
        records.some((r) => r.usedHint)
          ? '전 문항을 맞히셨지만 힌트를 참고한 영역이 있습니다. 힌트 없이도 즉시 답이 나올 수 있도록 아래 영역만 가볍게 다져 보세요.'
          : nextTier
            ? '현재 등급의 모든 영역을 안정적으로 소화하고 있습니다. 한 단계 높은 등급의 랜덤 문제로 어휘와 문형 폭을 넓혀 보세요.'
            : '고급 1,000문항 중 아직 만나지 못한 새로운 랜덤 세트로 계속 도전하며 실전 감각을 유지해 보세요.',
      focusItems: focusItems.slice(0, 2),
      recommendedNextTier: nextTier,
    };
  }

  const topWeakNames = weakCategories
    .slice(0, 2)
    .map((w) => CATEGORY_LABELS[w.category])
    .join(' · ');

  return {
    headline: `${topWeakNames || '핵심 기본기'} 영역을 가장 먼저 집중 보완해 보세요`,
    summary:
      pct >= 75
        ? `전반적으로 탄탄하지만 ${topWeakNames}에서 일부 실수가 있었습니다. 오답 문항의 발음을 다시 듣고 아래 가이드를 점검하면 점수가 확실히 오릅니다.`
        : `이번 테스트에서 오답이 집중된 ${topWeakNames} 영역부터 우선 복습하는 것이 가장 빠릅니다. 각 문제의 원어민 음성을 따라 읽으며 패턴을 익혀 보세요.`,
    focusItems,
    recommendedNextTier:
      pct >= 85 && tier === 'beginner'
        ? 'intermediate'
        : pct >= 85 && tier === 'intermediate'
          ? 'advanced'
          : undefined,
  };
}
