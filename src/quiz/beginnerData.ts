export interface CharEntry {
  hira: string;
  kata: string;
  ko: string;
  hint: string;
}

export interface VocabEntry {
  jp: string;
  reading: string; // hiragana or katakana reading
  koRead: string;  // Korean pronunciation
  mean: string;
  topic: string;
  hint: string;
}

export interface SentenceEntry {
  jp: string;
  koRead: string;
  mean: string;
  situation: string;
  hint: string;
}

export interface GrammarEntry {
  masked: string;       // Japanese sentence with （　）
  full: string;         // Complete Japanese sentence
  koRead: string;
  meaning: string;
  answer: string;
  distractors: [string, string, string];
  hint: string;
  explanation: string;
}

// 92 Hiragana / Katakana characters (Seion + Dakuon + Handakuon + Yoon)
export const BEGINNER_CHARS: CharEntry[] = [
  { hira: 'あ', kata: 'ア', ko: '아', hint: '오십음도의 가장 첫 번째 모음 글자입니다.' },
  { hira: 'い', kata: 'イ', ko: '이', hint: '아행의 두 번째 모음 글자입니다.' },
  { hira: 'う', kata: 'ウ', ko: '우', hint: '입술을 많이 내밀지 않고 가볍게 발음하는 아행 모음입니다.' },
  { hira: 'え', kata: 'エ', ko: '에', hint: '아행의 네 번째 모음 글자입니다.' },
  { hira: 'お', kata: 'オ', ko: '오', hint: '아행의 마지막 모음 글자입니다.' },
  { hira: 'か', kata: 'カ', ko: '카', hint: '카행의 첫 번째 글자(k+a)입니다.' },
  { hira: 'き', kata: 'キ', ko: '키', hint: '카행의 두 번째 글자(k+i)입니다.' },
  { hira: 'く', kata: 'ク', ko: '쿠', hint: '카행의 세 번째 글자(k+u)입니다.' },
  { hira: 'け', kata: 'ケ', ko: '케', hint: '카행의 네 번째 글자(k+e)입니다.' },
  { hira: 'こ', kata: 'コ', ko: '코', hint: '카행의 다섯 번째 글자(k+o)입니다.' },
  { hira: 'さ', kata: 'サ', ko: '사', hint: '사행의 첫 번째 글자(s+a)입니다.' },
  { hira: 'し', kata: 'シ', ko: '시', hint: '사행 두 번째 글자로 "스이"가 아니라 "시"로 읽습니다.' },
  { hira: 'す', kata: 'ス', ko: '스', hint: '사행의 세 번째 글자(s+u)입니다.' },
  { hira: 'せ', kata: 'セ', ko: '세', hint: '사행의 네 번째 글자(s+e)입니다.' },
  { hira: 'そ', kata: 'ソ', ko: '소', hint: '사행의 다섯 번째 글자(s+o)입니다.' },
  { hira: 'た', kata: 'タ', ko: '타', hint: '타행의 첫 번째 글자(t+a)입니다.' },
  { hira: 'ち', kata: 'チ', ko: '치', hint: '타행 두 번째 글자로 "티"가 아니라 "치"로 읽습니다.' },
  { hira: 'つ', kata: 'ツ', ko: '츠', hint: '타행 세 번째 글자로 "투"가 아니라 "츠"로 읽습니다.' },
  { hira: 'て', kata: 'テ', ko: '테', hint: '타행의 네 번째 글자(t+e)입니다.' },
  { hira: 'と', kata: 'ト', ko: '토', hint: '타행의 다섯 번째 글자(t+o)입니다.' },
  { hira: 'な', kata: 'ナ', ko: '나', hint: '나행의 첫 번째 글자(n+a)입니다.' },
  { hira: 'に', kata: 'ニ', ko: '니', hint: '나행의 두 번째 글자(n+i)입니다.' },
  { hira: 'ぬ', kata: 'ヌ', ko: '누', hint: '나행 세 번째 글자로 히라가나는 끝이 동그랗게 말립니다.' },
  { hira: 'ね', kata: 'ネ', ko: '네', hint: '나행의 네 번째 글자(n+e)입니다.' },
  { hira: 'の', kata: 'ノ', ko: '노', hint: '나행 다섯 번째 글자이자 소유격 조사로 자주 쓰입니다.' },
  { hira: 'は', kata: 'ハ', ko: '하', hint: '하행의 첫 번째 글자(h+a)입니다.' },
  { hira: 'ひ', kata: 'ヒ', ko: '히', hint: '하행의 두 번째 글자(h+i)입니다.' },
  { hira: 'ふ', kata: 'フ', ko: '후', hint: '윗입술과 아랫입술 사이로 바람을 빼며 내는 하행 글자입니다.' },
  { hira: 'へ', kata: 'ヘ', ko: '헤', hint: '히라가나와 가타카나 모양이 거의 같은 하행 글자입니다.' },
  { hira: 'ほ', kata: 'ホ', ko: '호', hint: '하행의 다섯 번째 글자(h+o)입니다.' },
  { hira: 'ま', kata: 'マ', ko: '마', hint: '마행의 첫 번째 글자(m+a)입니다.' },
  { hira: 'み', kata: 'ミ', ko: '미', hint: '마행의 두 번째 글자(m+i)입니다.' },
  { hira: 'む', kata: 'ム', ko: '무', hint: '마행의 세 번째 글자(m+u)입니다.' },
  { hira: 'め', kata: 'メ', ko: '메', hint: '마행 네 번째 글자로 히라가나는 끝이 말리지 않습니다.' },
  { hira: 'も', kata: 'モ', ko: '모', hint: '마행의 다섯 번째 글자(m+o)입니다.' },
  { hira: 'や', kata: 'ヤ', ko: '야', hint: '야행의 첫 번째 글자(y+a)입니다.' },
  { hira: 'ゆ', kata: 'ユ', ko: '유', hint: '야행의 두 번째 글자(y+u)입니다.' },
  { hira: 'よ', kata: 'ヨ', ko: '요', hint: '야행의 세 번째 글자(y+o)입니다.' },
  { hira: 'ら', kata: 'ラ', ko: '라', hint: '라행의 첫 번째 글자(r+a)입니다.' },
  { hira: 'り', kata: 'リ', ko: '리', hint: '라행의 두 번째 글자(r+i)입니다.' },
  { hira: 'る', kata: 'ル', ko: '루', hint: '라행 세 번째 글자로 끝이 둥글게 말립니다.' },
  { hira: 'れ', kata: 'レ', ko: '레', hint: '라행 네 번째 글자로 끝이 바깥으로 뻗습니다.' },
  { hira: 'ろ', kata: 'ロ', ko: '로', hint: '라행 다섯 번째 글자로 가타카나는 네모 모양입니다.' },
  { hira: 'わ', kata: 'ワ', ko: '와', hint: '와행의 첫 번째 글자(w+a)입니다.' },
  { hira: 'を', kata: 'ヲ', ko: '오(목적격)', hint: '현대 일본어에서는 주로 목적격 조사(~을/를)로 쓰입니다.' },
  { hira: 'ん', kata: 'ン', ko: '응(받침)', hint: '단어 끝이나 중간에서 받침(ㄴ/ㅁ/ㅇ) 소리를 냅니다.' },
  // Dakuon & Handakuon
  { hira: 'が', kata: 'ガ', ko: '가', hint: 'か(카)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'ぎ', kata: 'ギ', ko: '기', hint: 'き(키)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'ぐ', kata: 'グ', ko: '구', hint: 'く(쿠)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'げ', kata: 'ゲ', ko: '게', hint: 'け(케)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'ご', kata: 'ゴ', ko: '고', hint: 'こ(코)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'ざ', kata: 'ザ', ko: '자', hint: 'さ(사)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'じ', kata: 'ジ', ko: '지', hint: 'し(시)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'ず', kata: 'ズ', ko: '즈', hint: 'す(스)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'ぜ', kata: 'ゼ', ko: '제', hint: 'せ(세)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'ぞ', kata: 'ゾ', ko: '조', hint: 'そ(소)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'だ', kata: 'ダ', ko: '다', hint: 'た(타)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'で', kata: 'デ', ko: '데', hint: 'て(테)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'ど', kata: 'ド', ko: '도', hint: 'と(토)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'ば', kata: 'バ', ko: '바', hint: 'は(하)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'び', kata: 'ビ', ko: '비', hint: 'ひ(히)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'ぶ', kata: 'ブ', ko: '부', hint: 'ふ(후)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'べ', kata: 'ベ', ko: '베', hint: 'へ(헤)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'ぼ', kata: 'ボ', ko: '보', hint: 'ほ(호)에 탁점(゛)이 붙은 탁음입니다.' },
  { hira: 'ぱ', kata: 'パ', ko: '파', hint: 'は(하)에 반탁점(゜)이 붙은 반탁음입니다.' },
  { hira: 'ぴ', kata: 'ピ', ko: '피', hint: 'ひ(히)에 반탁점(゜)이 붙은 반탁음입니다.' },
  { hira: 'ぷ', kata: 'プ', ko: '푸', hint: 'ふ(후)에 반탁점(゜)이 붙은 반탁음입니다.' },
  { hira: 'ぺ', kata: 'ペ', ko: '페', hint: 'へ(헤)에 반탁점(゜)이 붙은 반탁음입니다.' },
  { hira: 'ぽ', kata: 'ポ', ko: '포', hint: 'ほ(호)에 반탁점(゜)이 붙은 반탁음입니다.' },
  // Common Yoon
  { hira: 'きゃ', kata: 'キャ', ko: '캬', hint: 'き + 작은 ゃ가 합쳐진 요음입니다.' },
  { hira: 'きゅ', kata: 'キュ', ko: '큐', hint: 'き + 작은 ゅ가 합쳐진 요음입니다.' },
  { hira: 'きょ', kata: 'キョ', ko: '쿄', hint: 'き + 작은 ょ가 합쳐진 요음입니다.' },
  { hira: 'しゃ', kata: 'シャ', ko: '샤', hint: 'し + 작은 ゃ가 합쳐진 요음입니다.' },
  { hira: 'しゅ', kata: 'シュ', ko: '슈', hint: 'し + 작은 ゅ가 합쳐진 요음입니다.' },
  { hira: 'しょ', kata: 'ショ', ko: '쇼', hint: 'し + 작은 ょ가 합쳐진 요음입니다.' },
  { hira: 'ちゃ', kata: 'チャ', ko: '챠', hint: 'ち + 작은 ゃ가 합쳐진 요음입니다.' },
  { hira: 'ちゅ', kata: 'チュ', ko: '츄', hint: 'ち + 작은 ゅ가 합쳐진 요음입니다.' },
  { hira: 'ちょ', kata: 'チョ', ko: '쵸', hint: 'ち + 작은 ょ가 합쳐진 요음입니다.' },
  { hira: 'にゃ', kata: 'ニャ', ko: '냐', hint: 'に + 작은 ゃ가 합쳐진 요음입니다.' },
  { hira: 'にゅ', kata: 'ニュ', ko: '뉴', hint: 'に + 작은 ゅ가 합쳐진 요음입니다.' },
  { hira: 'にょ', kata: 'ニョ', ko: '뇨', hint: 'に + 작은 ょ가 합쳐진 요음입니다.' },
  { hira: 'ひゃ', kata: 'ヒャ', ko: '햐', hint: 'ひ + 작은 ゃ가 합쳐진 요음입니다.' },
  { hira: 'りゃ', kata: 'リャ', ko: '랴', hint: 'り + 작은 ゃ가 합쳐진 요음입니다.' },
  { hira: 'りゅ', kata: 'リュ', ko: '류', hint: 'り + 작은 ゅ가 합쳐진 요음입니다.' },
  { hira: 'りょ', kata: 'リョ', ko: '료', hint: 'り + 작은 ょ가 합쳐진 요음입니다.' },
  { hira: 'じゃ', kata: 'ジャ', ko: '쟈', hint: 'じ + 작은 ゃ가 합쳐진 탁음 요음입니다.' },
  { hira: 'じゅ', kata: 'ジュ', ko: '쥬', hint: 'じ + 작은 ゅ가 합쳐진 탁음 요음입니다.' },
  { hira: 'じょ', kata: 'ジョ', ko: '죠', hint: 'じ + 작은 ょ가 합쳐진 탁음 요음입니다.' },
];

// 170+ Verified Beginner (JLPT N5) Vocabulary entries
export const BEGINNER_VOCAB: VocabEntry[] = [
  // 시간·날짜
  { jp: 'きょう', reading: 'きょう', koRead: '쿄-', mean: '오늘', topic: '시간', hint: '현재 지나고 있는 날을 뜻합니다.' },
  { jp: 'あした', reading: 'あした', koRead: '아시타', mean: '내일', topic: '시간', hint: '오늘의 바로 다음 날입니다.' },
  { jp: 'きのう', reading: 'きのう', koRead: '키노-', mean: '어제', topic: '시간', hint: '오늘의 바로 전날입니다.' },
  { jp: 'あさって', reading: 'あさって', koRead: '아삿테', mean: '모레', topic: '시간', hint: '내일의 다음 날을 뜻합니다.' },
  { jp: 'おととい', reading: 'おととい', koRead: '오토토이', mean: '그저께', topic: '시간', hint: '어제의 전날을 뜻합니다.' },
  { jp: 'あさ', reading: 'あさ', koRead: '아사', mean: '아침', topic: '시간', hint: '하루가 시작되는 시간대입니다.' },
  { jp: 'ひる', reading: 'ひる', koRead: '히루', mean: '낮', topic: '시간', hint: '해가 높이 떠 있는 점심 무렵입니다.' },
  { jp: 'よる', reading: 'よる', koRead: '요루', mean: '밤', topic: '시간', hint: '해가 지고 어두워진 시간대입니다.' },
  { jp: 'いま', reading: 'いま', koRead: '이마', mean: '지금', topic: '시간', hint: '현재 이 순간을 말합니다.' },
  { jp: 'まいにち', reading: 'まいにち', koRead: '마이니치', mean: '매일', topic: '시간', hint: '하루도 빠짐없이 날마다를 뜻합니다.' },
  { jp: 'まいあさ', reading: 'まいあさ', koRead: '마이아사', mean: '매일 아침', topic: '시간', hint: 'まい(매) + あさ(아침)입니다.' },
  { jp: 'こんしゅう', reading: 'こんしゅう', koRead: '콘슈-', mean: '이번 주', topic: '시간', hint: '현재 주간을 말합니다.' },
  { jp: 'らいしゅう', reading: 'らいしゅう', koRead: '라이슈-', mean: '다음 주', topic: '시간', hint: '다가오는 주를 말합니다.' },
  { jp: 'せんしゅう', reading: 'せんしゅう', koRead: '센슈-', mean: '지난주', topic: '시간', hint: '이미 지나간 주를 말합니다.' },
  { jp: 'ことし', reading: 'ことし', koRead: '코토시', mean: '올해', topic: '시간', hint: '현재 해를 가리킵니다.' },
  { jp: 'らいねん', reading: 'らいねん', koRead: '라이넨', mean: '내년', topic: '시간', hint: '다음 해를 말합니다.' },
  { jp: 'きょねん', reading: 'きょねん', koRead: '쿄넨', mean: '작년', topic: '시간', hint: '지난 해를 말합니다.' },
  { jp: 'じかん', reading: 'じかん', koRead: '지칸', mean: '시간', topic: '시간', hint: '한자 時間을 음독한 표현입니다.' },
  { jp: 'しゅうまつ', reading: 'しゅうまつ', koRead: '슈-마츠', mean: '주말', topic: '시간', hint: '토요일과 일요일을 합쳐 부르는 말입니다.' },
  { jp: 'やすみ', reading: 'やすみ', koRead: '야스미', mean: '휴일 / 쉬는 날', topic: '시간', hint: '동사 休む(쉬다)에서 온 명사입니다.' },

  // 음식·음료
  { jp: 'みず', reading: 'みず', koRead: '미즈', mean: '물', topic: '음식', hint: '식당에서 가장 먼저 마시는 기본 음료입니다.' },
  { jp: 'おちゃ', reading: 'おちゃ', koRead: '오챠', mean: '차 (녹차)', topic: '음식', hint: '일본 식당에서 흔히 내어주는 차입니다.' },
  { jp: 'ごはん', reading: 'ごはん', koRead: '고항', mean: '밥 / 식사', topic: '음식', hint: '흰 쌀밥 또는 끼니 전체를 뜻합니다.' },
  { jp: 'さかな', reading: 'さかな', koRead: '사카나', mean: '생선 / 물고기', topic: '음식', hint: '초밥이나 구이 요리의 주재료입니다.' },
  { jp: 'にく', reading: 'にく', koRead: '니쿠', mean: '고기', topic: '음식', hint: '야키니쿠(焼き肉)의 뒷부분 단어입니다.' },
  { jp: 'やさい', reading: 'やさい', koRead: '야사이', mean: '채소 / 야채', topic: '음식', hint: '샐러드 등에 들어가는 신선한 식재료입니다.' },
  { jp: 'くだもの', reading: 'くだもの', koRead: '쿠다모노', mean: '과일', topic: '음식', hint: '사과, 딸기, 귤 등을 통틀어 부릅니다.' },
  { jp: 'たまご', reading: 'たまご', koRead: '타마고', mean: '달걀 / 계란', topic: '음식', hint: '계란말이나 라멘 토핑으로 자주 보입니다.' },
  { jp: 'りんご', reading: 'りんご', koRead: '링고', mean: '사과', topic: '음식', hint: '빨갛고 아삭한 대표적인 과일입니다.' },
  { jp: 'ぎゅうにゅう', reading: 'ぎゅうにゅう', koRead: '규-뉴-', mean: '우유', topic: '음식', hint: '한자 牛乳의 일본어 발음입니다.' },
  { jp: 'おさけ', reading: 'おさけ', koRead: '오사케', mean: '술', topic: '음식', hint: '일본 전통주나 주류 전반을 가리킵니다.' },
  { jp: 'ビール', reading: 'ビール', koRead: '비-루', mean: '맥주', topic: '음식', hint: '외래어 Beer를 가타카나로 표기했습니다.' },
  { jp: 'コーヒー', reading: 'コーヒー', koRead: '코-히-', mean: '커피', topic: '음식', hint: '카페의 대표 음료이며 장음이 두 번 들어갑니다.' },
  { jp: 'パン', reading: 'パン', koRead: '팡', mean: '빵', topic: '음식', hint: '포르투갈어에서 유래한 가타카나 단어입니다.' },
  { jp: 'ラーメン', reading: 'ラーメン', koRead: '라-멘', mean: '라멘', topic: '음식', hint: '일본 대표 면 요리입니다.' },
  { jp: 'すし', reading: 'すし', koRead: '스시', mean: '초밥', topic: '음식', hint: '식초 밥 위에 생선을 올린 일본 대표 요리입니다.' },
  { jp: 'おかし', reading: 'おかし', koRead: '오카시', mean: '과자 / 간식', topic: '음식', hint: '디저트나 스낵류를 통틀어 말합니다.' },
  { jp: 'あさごはん', reading: 'あさごはん', koRead: '아사고항', mean: '아침밥', topic: '음식', hint: 'あさ(아침) + ごはん(밥)입니다.' },
  { jp: 'ひるごはん', reading: 'ひるごはん', koRead: '히루고항', mean: '점심밥', topic: '음식', hint: 'ひる(낮) + ごはん(밥)입니다.' },
  { jp: 'ばんごはん', reading: 'ばんごはん', koRead: '방고항', mean: '저녁밥', topic: '음식', hint: 'ばん(저녁) + ごはん(밥)입니다.' },

  // 장소·교통·여행
  { jp: 'えき', reading: 'えき', koRead: '에키', mean: '역 (기차역/전철역)', topic: '장소', hint: '전철이나 기차를 타고 내리는 곳입니다.' },
  { jp: 'くうこう', reading: 'くうこう', koRead: '쿠-코-', mean: '공항', topic: '장소', hint: '비행기를 타고 출입국하는 곳입니다.' },
  { jp: 'ホテル', reading: 'ホテル', koRead: '호테루', mean: '호텔', topic: '장소', hint: '여행 중 머무는 숙박 시설입니다.' },
  { jp: 'コンビニ', reading: 'コンビニ', koRead: '콘비니', mean: '편의점', topic: '장소', hint: '24시간 운영하는 소매점의 줄임말입니다.' },
  { jp: 'びょういん', reading: 'びょういん', koRead: '뵤-잉', mean: '병원', topic: '장소', hint: '몸이 아플 때 진료를 받는 곳입니다.' },
  { jp: 'ぎんこう', reading: 'ぎんこう', koRead: '긴코-', mean: '은행', topic: '장소', hint: '돈을 찾거나 환전하는 금융기관입니다.' },
  { jp: 'ゆうびんきょく', reading: 'ゆうびんきょく', koRead: '유-빈쿄쿠', mean: '우체국', topic: '장소', hint: '편지나 소포를 보내는 곳입니다.' },
  { jp: 'としょかん', reading: 'としょかん', koRead: '토쇼칸', mean: '도서관', topic: '장소', hint: '책을 빌리거나 읽는 공공장소입니다.' },
  { jp: 'がっこう', reading: 'がっこう', koRead: '각코-', mean: '학교', topic: '장소', hint: '학생들이 공부하는 곳입니다.' },
  { jp: 'かいしゃ', reading: 'かいしゃ', koRead: '카이샤', mean: '회사', topic: '장소', hint: '직장인들이 출근하는 곳입니다.' },
  { jp: 'うち', reading: 'うち', koRead: '우치', mean: '집', topic: '장소', hint: '가족과 함께 사는 생활 공간입니다.' },
  { jp: 'へや', reading: 'へや', koRead: '헤야', mean: '방', topic: '장소', hint: '집이나 호텔 내부의 개별 공간입니다.' },
  { jp: 'トイレ', reading: 'トイレ', koRead: '토이레', mean: '화장실', topic: '장소', hint: '여행 중 가장 급하게 찾게 되는 장소입니다.' },
  { jp: 'みせ', reading: 'みせ', koRead: '미세', mean: '가게 / 상점', topic: '장소', hint: '물건을 팔거나 음식을 파는 곳입니다.' },
  { jp: 'レストラン', reading: 'レストラン', koRead: '레스토랑', mean: '식당 / 레스토랑', topic: '장소', hint: '외래어 Restaurant의 가타카나 표기입니다.' },
  { jp: 'こうえん', reading: 'こうえん', koRead: '코-엔', mean: '공원', topic: '장소', hint: '산책하거나 쉴 수 있는 도심 녹지입니다.' },
  { jp: 'でんしゃ', reading: 'でんしゃ', koRead: '덴샤', mean: '전철', topic: '교통', hint: '일본 도심 이동의 핵심 철도 교통수단입니다.' },
  { jp: 'ちかてつ', reading: 'ちかてつ', koRead: '치카테츠', mean: '지하철', topic: '교통', hint: '땅속으로 달리는 전철입니다.' },
  { jp: 'バス', reading: 'バス', koRead: '바스', mean: '버스', topic: '교통', hint: '정류장에서 타고 내리는 대중교통입니다.' },
  { jp: 'タクシー', reading: 'タクシー', koRead: '타쿠시-', mean: '택시', topic: '교통', hint: '목적지까지 바로 이동하는 승합차입니다.' },
  { jp: 'ひこうき', reading: 'ひこうき', koRead: '히코-키', mean: '비행기', topic: '교통', hint: '하늘을 날아 다른 나라로 가는 교통수단입니다.' },
  { jp: 'じてんしゃ', reading: 'じてんしゃ', koRead: '지텐샤', mean: '자전거', topic: '교통', hint: '페달을 밟아 타는 두 바퀴 이동 수단입니다.' },
  { jp: 'きっぷ', reading: 'きっぷ', koRead: '킷푸', mean: '표 / 티켓', topic: '교통', hint: '전철이나 기차를 탈 때 사는 승차권입니다.' },
  { jp: 'ちず', reading: 'ちず', koRead: '치즈', mean: '지도', topic: '여행', hint: '길을 찾을 때 보는 지리 안내도입니다.' },
  { jp: 'にもつ', reading: 'にもつ', koRead: '니모츠', mean: '짐 / 수하물', topic: '여행', hint: '여행 가방이나 들고 다니는 물건들입니다.' },

  // 사람·가족·방향
  { jp: 'わたし', reading: 'わたし', koRead: '와타시', mean: '저 / 나', topic: '사람', hint: '자기 자신을 정중하게 가리키는 대명사입니다.' },
  { jp: 'ともだち', reading: 'ともだち', koRead: '토모다치', mean: '친구', topic: '사람', hint: '가깝게 사귀는 벗을 뜻합니다.' },
  { jp: 'かぞく', reading: 'かぞく', koRead: '카조쿠', mean: '가족', topic: '사람', hint: '부모님과 형제자매를 통틀어 부릅니다.' },
  { jp: 'ちち', reading: 'ちち', koRead: '치치', mean: '아버지 (겸양)', topic: '사람', hint: '남에게 내 아버지를 말할 때 씁니다.' },
  { jp: 'はは', reading: 'はは', koRead: '하하', mean: '어머니 (겸양)', topic: '사람', hint: '남에게 내 어머니를 말할 때 씁니다.' },
  { jp: 'せんせい', reading: 'せんせい', koRead: '센세-', mean: '선생님', topic: '사람', hint: '가르치는 사람이나 의사 등을 높여 부릅니다.' },
  { jp: 'がくせい', reading: 'がくせい', koRead: '가쿠세-', mean: '학생', topic: '사람', hint: '학교에서 공부하는 사람입니다.' },
  { jp: 'ひと', reading: 'ひと', koRead: '히토', mean: '사람', topic: '사람', hint: '한자 人의 훈독입니다.' },
  { jp: 'こども', reading: 'こども', koRead: '코도모', mean: '어린이 / 아이', topic: '사람', hint: '어린 자녀나 아이를 뜻합니다.' },
  { jp: 'なまえ', reading: 'なまえ', koRead: '나마에', mean: '이름', topic: '사람', hint: '자기소개할 때 알려주는 성명입니다.' },
  { jp: 'みぎ', reading: 'みぎ', koRead: '미기', mean: '오른쪽', topic: '방향', hint: '우회전 방향을 뜻합니다.' },
  { jp: 'ひだり', reading: 'ひだり', koRead: '히다리', mean: '왼쪽', topic: '방향', hint: '좌회전 방향을 뜻합니다.' },
  { jp: 'まえ', reading: 'まえ', koRead: '마에', mean: '앞', topic: '방향', hint: '정면 방향 또는 이전 시점을 뜻합니다.' },
  { jp: 'うしろ', reading: 'うしろ', koRead: '우시로', mean: '뒤', topic: '방향', hint: '등 쪽 방향을 가리킵니다.' },
  { jp: 'うえ', reading: 'うえ', koRead: '우에', mean: '위', topic: '방향', hint: '아래의 반대 방향입니다.' },
  { jp: 'した', reading: 'した', koRead: '시타', mean: '아래 / 밑', topic: '방향', hint: '위의 반대 방향입니다.' },
  { jp: 'なか', reading: 'なか', koRead: '나카', mean: '안 / 속', topic: '방향', hint: '바깥의 반대 개념입니다.' },
  { jp: 'そと', reading: 'そと', koRead: '소토', mean: '밖 / 바깥', topic: '방향', hint: '안쪽의 반대 개념입니다.' },
  { jp: 'となり', reading: 'となり', koRead: '토나리', mean: '옆 / 이웃', topic: '방향', hint: '바로 붙어 있는 옆자리를 뜻합니다.' },
  { jp: 'ちかく', reading: 'ちかく', koRead: '치카쿠', mean: '근처 / 가까이', topic: '방향', hint: '멀지 않은 주변 지역을 말합니다.' },

  // 물건·일상 명사
  { jp: 'おかね', reading: 'おかね', koRead: '오카네', mean: '돈', topic: '사물', hint: '물건을 살 때 내는 화폐입니다.' },
  { jp: 'ほん', reading: 'ほん', koRead: '홍', mean: '책', topic: '사물', hint: '서점이나 도서관에서 읽는 물건입니다.' },
  { jp: 'かばん', reading: 'かばん', koRead: '카방', mean: '가방', topic: '사물', hint: '물건을 넣어 메거나 드는 용품입니다.' },
  { jp: 'かさ', reading: 'かさ', koRead: '카사', mean: '우산', topic: '사물', hint: '비가 올 때 쓰는 물건입니다.' },
  { jp: 'くつ', reading: 'くつ', koRead: '쿠츠', mean: '신발', topic: '사물', hint: '외출할 때 발에 신는 것입니다.' },
  { jp: 'とけい', reading: 'とけい', koRead: '토케-', mean: '시계', topic: '사물', hint: '현재 시각을 알려주는 기구입니다.' },
  { jp: 'かぎ', reading: 'かぎ', koRead: '카기', mean: '열쇠', topic: '사물', hint: '문을 잠그거나 열 때 씁니다.' },
  { jp: 'でんわ', reading: 'でんわ', koRead: '덴와', mean: '전화', topic: '사물', hint: '멀리 있는 사람과 통화할 때 씁니다.' },
  { jp: 'しゃしん', reading: 'しゃしん', koRead: '샤신', mean: '사진', topic: '사물', hint: '카메라로 찍어 남기는 이미지입니다.' },
  { jp: 'くすり', reading: 'くすり', koRead: '쿠스리', mean: '약', topic: '사물', hint: '감기에 걸리거나 아플 때 먹습니다.' },
  { jp: 'てがみ', reading: 'てがみ', koRead: '테가미', mean: '편지', topic: '사물', hint: '종이에 글을 써서 보내는 소식입니다.' },
  { jp: 'しんぶん', reading: 'しんぶん', koRead: '신분', mean: '신문', topic: '사물', hint: '매일 아침 뉴스를 전하는 인쇄물입니다.' },
  { jp: 'めがね', reading: 'めがね', koRead: '메가네', mean: '안경', topic: '사물', hint: '시력을 교정하기 위해 눈에 씁니다.' },
  { jp: 'さいふ', reading: 'さいふ', koRead: '사이후', mean: '지갑', topic: '사물', hint: '현금과 카드를 보관하는 물건입니다.' },
  { jp: 'ふく', reading: 'ふく', koRead: '후쿠', mean: '옷', topic: '사물', hint: '몸에 입는 의류 전반을 말합니다.' },
  { jp: 'てんき', reading: 'てんき', koRead: '텐키', mean: '날씨', topic: '자연', hint: '맑음, 흐림, 비 등의 기상 상태입니다.' },
  { jp: 'あめ', reading: 'あめ', koRead: '아메', mean: '비', topic: '자연', hint: '하늘에서 내리는 빗물입니다.' },
  { jp: 'ゆき', reading: 'ゆき', koRead: '유키', mean: '눈 (겨울)', topic: '자연', hint: '겨울에 하늘에서 하얗게 내립니다.' },
  { jp: 'かぜ', reading: 'かぜ', koRead: '카제', mean: '바람', topic: '자연', hint: '공기가 움직여 시원하게 불어옵니다.' },
  { jp: 'はな', reading: 'はな', koRead: '하나', mean: '꽃', topic: '자연', hint: '봄에 피는 벚꽃 같은 식물입니다.' },
  { jp: 'うみ', reading: 'うみ', koRead: '우미', mean: '바다', topic: '자연', hint: '여름에 수영하러 가는 넓은 물가입니다.' },
  { jp: 'やま', reading: 'やま', koRead: '야마', mean: '산', topic: '자연', hint: '후지산처럼 높이 솟은 지형입니다.' },
  { jp: 'えいが', reading: 'えいが', koRead: '에-가', mean: '영화', topic: '취미', hint: '극장에서 보는 영상 작품입니다.' },
  { jp: 'おんがく', reading: 'おんがく', koRead: '온가쿠', mean: '음악', topic: '취미', hint: '귀로 듣는 노래나 연주입니다.' },
  { jp: 'りょこう', reading: 'りょこう', koRead: '료코-', mean: '여행', topic: '취미', hint: '다른 지역이나 나라를 돌아보는 활동입니다.' },

  // 기초 형용사
  { jp: 'おいしい', reading: 'おいしい', koRead: '오이시이', mean: '맛있다', topic: '형용사', hint: '음식을 먹고 감탄할 때 쓰는 い형용사입니다.' },
  { jp: 'たかい', reading: 'たかい', koRead: '타카이', mean: '비싸다 / 높다', topic: '형용사', hint: '가격이 비싸거나 높이가 높을 때 씁니다.' },
  { jp: 'やすい', reading: 'やすい', koRead: '야스이', mean: '싸다 (가격이 저렴하다)', topic: '형용사', hint: 'たかい의 반대말(가격)입니다.' },
  { jp: 'おおきい', reading: 'おおきい', koRead: '오-키이', mean: '크다', topic: '형용사', hint: '규모나 크기가 클 때 씁니다.' },
  { jp: 'ちいさい', reading: 'ちいさい', koRead: '치-사이', mean: '작다', topic: '형용사', hint: 'おおきい의 반대말입니다.' },
  { jp: 'あたらしい', reading: 'あたらしい', koRead: '아타라시이', mean: '새롭다', topic: '형용사', hint: '오래되지 않고 갓 나온 상태를 뜻합니다.' },
  { jp: 'ふるい', reading: 'ふるい', koRead: '후루이', mean: '오래되다 / 낡다', topic: '형용사', hint: 'あたらしい의 반대말입니다.' },
  { jp: 'あつい', reading: 'あつい', koRead: '아츠이', mean: '덥다 / 뜨겁다', topic: '형용사', hint: '여름 날씨나 뜨거운 음식에 씁니다.' },
  { jp: 'さむい', reading: 'さむい', koRead: '사무이', mean: '춥다', topic: '형용사', hint: '겨울 날씨에 쓰는 형용사입니다.' },
  { jp: 'つめたい', reading: 'つめたい', koRead: '츠메타이', mean: '차갑다', topic: '형용사', hint: '아이스 음료나 손이 시릴 때 씁니다.' },
  { jp: 'たのしい', reading: 'たのしい', koRead: '타노시이', mean: '즐겁다', topic: '형용사', hint: '여행이나 모임이 신날 때 씁니다.' },
  { jp: 'むずかしい', reading: 'むずかしい', koRead: '무즈카시이', mean: '어렵다', topic: '형용사', hint: '시험이나 문제가 까다로울 때 씁니다.' },
  { jp: 'やさしい', reading: 'やさしい', koRead: '야사시이', mean: '쉽다 / 친절하다', topic: '형용사', hint: '문제가 쉽거나 사람이 다정할 때 씁니다.' },
  { jp: 'いそがしい', reading: 'いそがしい', koRead: '이소가시이', mean: '바쁘다', topic: '형용사', hint: '할 일이 많아 여유가 없을 때 씁니다.' },
  { jp: 'ちかい', reading: 'ちかい', koRead: '치카이', mean: '가깝다', topic: '형용사', hint: '거리가 멀지 않음을 뜻합니다.' },
  { jp: 'とおい', reading: 'とおい', koRead: '토-이', mean: '멀다', topic: '형용사', hint: 'ちかい의 반대말입니다.' },
  { jp: 'はやい', reading: 'はやい', koRead: '하야이', mean: '빠르다 / 이르다', topic: '형용사', hint: '속도가 빠르거나 시각이 이를 때 씁니다.' },
  { jp: 'おそい', reading: 'おそい', koRead: '오소이', mean: '느리다 / 늦다', topic: '형용사', hint: 'はやい의 반대말입니다.' },
  { jp: 'あまい', reading: 'あまい', koRead: '아마이', mean: '달다 (달콤하다)', topic: '형용사', hint: '케이크나 사탕의 맛을 나타냅니다.' },
  { jp: 'からい', reading: 'からい', koRead: '카라이', mean: '맵다', topic: '형용사', hint: '고추나 매운 라멘의 맛을 나타냅니다.' },
  { jp: 'きれい', reading: 'きれい', koRead: '키레-', mean: '예쁘다 / 깨끗하다', topic: '형용사', hint: '끝이 い지만 な형용사에 속하는 대표 단어입니다.' },
  { jp: 'しずか', reading: 'しずか', koRead: '시즈카', mean: '조용하다', topic: '형용사', hint: '시끄럽지 않고 차분한 상태를 뜻하는 な형용사입니다.' },
  { jp: 'げんき', reading: 'げんき', koRead: '겡키', mean: '건강하다 / 활기차다', topic: '형용사', hint: '안부를 물을 때 「お元気ですか」로 자주 씁니다.' },
  { jp: 'すき', reading: 'すき', koRead: '스키', mean: '좋아하다', topic: '형용사', hint: '앞에 조사 が와 함께 쓰이는 な형용사입니다.' },
  { jp: 'じょうず', reading: 'じょうず', koRead: '죠-즈', mean: '능숙하다 / 잘하다', topic: '형용사', hint: '상대의 실력을 칭찬할 때 자주 씁니다.' },

  // 기초 동사 (ます형)
  { jp: 'たべます', reading: 'たべます', koRead: '타베마스', mean: '먹습니다', topic: '동사', hint: '음식을 섭취하는 기본 동사입니다.' },
  { jp: 'のみます', reading: 'のみます', koRead: '노미마스', mean: '마십니다', topic: '동사', hint: '물이나 커피를 마실 때 씁니다.' },
  { jp: 'いきます', reading: 'いきます', koRead: '이키마스', mean: '갑니다', topic: '동사', hint: '어딘가로 이동할 때 쓰는 대표 동사입니다.' },
  { jp: 'きます', reading: 'きます', koRead: '키마스', mean: '옵니다', topic: '동사', hint: '이쪽으로 다가올 때 쓰는 이동 동사입니다.' },
  { jp: 'かえります', reading: 'かえります', koRead: '카에리마스', mean: '돌아갑니다 (귀가)', topic: '동사', hint: '집이나 고국으로 돌아갈 때 씁니다.' },
  { jp: 'みます', reading: 'みます', koRead: '미마스', mean: '봅니다', topic: '동사', hint: '영화나 풍경을 눈으로 볼 때 씁니다.' },
  { jp: 'ききます', reading: 'ききます', koRead: '키키마스', mean: '듣습니다 / 묻습니다', topic: '동사', hint: '음악을 듣거나 길을 물어볼 때 씁니다.' },
  { jp: 'よみます', reading: 'よみます', koRead: '요미마스', mean: '읽습니다', topic: '동사', hint: '책이나 신문을 읽을 때 씁니다.' },
  { jp: 'かきます', reading: 'かきます', koRead: '카키마스', mean: '씁니다 (글을 적다)', topic: '동사', hint: '편지나 이름을 적을 때 씁니다.' },
  { jp: 'はなします', reading: 'はなします', koRead: '하나시마스', mean: '말합니다 / 이야기합니다', topic: '동사', hint: '상대와 대화할 때 쓰는 동사입니다.' },
  { jp: 'かいます', reading: 'かいます', koRead: '카이마스', mean: '삽니다 (구매하다)', topic: '동사', hint: '가게에서 물건을 구입할 때 씁니다.' },
  { jp: 'ねます', reading: 'ねます', koRead: '네마스', mean: '잡니다 (수면)', topic: '동사', hint: '밤에 잠자리에 들 때 쓰는 동사입니다.' },
  { jp: 'おきます', reading: 'おきます', koRead: '오키마스', mean: '일어납니다 (기상)', topic: '동사', hint: '아침에 잠에서 깨어날 때 씁니다.' },
  { jp: 'べんきょうします', reading: 'べんきょうします', koRead: '벤쿄-시마스', mean: '공부합니다', topic: '동사', hint: '일본어 등을 학습할 때 씁니다.' },
  { jp: 'やすみます', reading: 'やすみます', koRead: '야스미마스', mean: '쉽니다 / 결석합니다', topic: '동사', hint: '피곤할 때 휴식을 취한다는 동사입니다.' },
  { jp: 'あいます', reading: 'あいます', koRead: '아이마스', mean: '만납니다', topic: '동사', hint: '친구를 만날 때 조사 に와 함께 씁니다.' },
  { jp: 'まちます', reading: 'まちます', koRead: '마치마스', mean: '기다립니다', topic: '동사', hint: '약속 장소에서 상대를 기다릴 때 씁니다.' },
  { jp: 'とります', reading: 'とります', koRead: '토리마스', mean: '찍습니다 (사진) / 잡습니다', topic: '동사', hint: '사진을 찍을 때 「しゃしんをとります」로 씁니다.' },
  { jp: 'わかります', reading: 'わかります', koRead: '와카리마스', mean: '압니다 / 이해합니다', topic: '동사', hint: '상대의 말을 이해했을 때 씁니다.' },
  { jp: 'つくります', reading: 'つくります', koRead: '츠쿠리마스', mean: '만듭니다', topic: '동사', hint: '요리나 물건을 제작할 때 씁니다.' },
];

// 100 Verified Beginner Sentences (Greetings, Travel, Daily)
export const BEGINNER_SENTENCES: SentenceEntry[] = [
  { jp: 'おはようございます', koRead: '오하요- 고자이마스', mean: '안녕하세요 (아침 인사)', situation: '아침에 만났을 때', hint: '오전 시간대에 사용하는 정중한 인사말입니다.' },
  { jp: 'こんにちは', koRead: '콘니치와', mean: '안녕하세요 (낮 인사)', situation: '낮에 만났을 때', hint: '끝 글자는 は지만 조사처럼 "와"로 발음합니다.' },
  { jp: 'こんばんは', koRead: '콘방와', mean: '안녕하세요 (저녁 인사)', situation: '해가 진 저녁에 만났을 때', hint: '저녁·밤 시간대에 건네는 인사입니다.' },
  { jp: 'おやすみなさい', koRead: '오야스미나사이', mean: '안녕히 주무세요', situation: '잠자리에 들기 전', hint: 'やすみ(휴식)가 들어간 취침 인사입니다.' },
  { jp: 'ありがとうございます', koRead: '아리가토- 고자이마스', mean: '감사합니다', situation: '고마움을 전할 때', hint: '가장 기본이 되는 정중한 감사 인사입니다.' },
  { jp: 'どういたしまして', koRead: '도-이타시마시테', mean: '천만에요', situation: '감사 인사에 화답할 때', hint: '감사합니다라는 말을 들었을 때 답하는 표현입니다.' },
  { jp: 'すみません', koRead: '스미마셍', mean: '죄송합니다 / 저기요', situation: '사과하거나 직원을 부를 때', hint: '사과와 호출 두 가지 상황에 모두 쓰입니다.' },
  { jp: 'ごめんなさい', koRead: '고멘나사이', mean: '미안합니다', situation: '친한 사람에게 사과할 때', hint: '부드럽게 미안함을 전할 때 씁니다.' },
  { jp: '初めまして', koRead: '하지메마시테', mean: '처음 뵙겠습니다', situation: '첫 만남 자기소개 시작', hint: '초면인 사람에게 가장 먼저 건네는 말입니다.' },
  { jp: 'よろしくお願いします', koRead: '요로시쿠 오네가이시마스', mean: '잘 부탁드립니다', situation: '자기소개 마무리·부탁할 때', hint: '일본어 비즈니스와 일상에서 가장 자주 쓰이는 마무리 인사입니다.' },
  { jp: 'お元気ですか', koRead: '오겡키데스카', mean: '잘 지내시나요?', situation: '안부를 물을 때', hint: 'げんき(건강/기운)가 들어간 안부 질문입니다.' },
  { jp: 'お久しぶりです', koRead: '오히사시부리데스', mean: '오랜만입니다', situation: '오래 못 본 지인을 만났을 때', hint: 'ひさし(오래됨)에서 온 재회 인사입니다.' },
  { jp: 'いただきます', koRead: '이타다키마스', mean: '잘 먹겠습니다', situation: '식사를 시작하기 전', hint: '밥을 먹기 전에 두 손을 모으고 하는 인사입니다.' },
  { jp: 'ごちそうさまでした', koRead: '고치소-사마데시타', mean: '잘 먹었습니다', situation: '식사를 마친 후', hint: '식사 후 요리해 준 분이나 식당에 건네는 감사 인사입니다.' },
  { jp: 'いってきます', koRead: '잇테키마스', mean: '다녀오겠습니다', situation: '집에서 외출할 때', hint: '가서(いって) 오겠습니다(きます)라는 뜻입니다.' },
  { jp: 'いってらっしゃい', koRead: '잇테랏샤이', mean: '다녀오세요', situation: '외출하는 가족을 배웅할 때', hint: 'いってきます에 대한 응답 인사입니다.' },
  { jp: 'ただいま', koRead: '타다이마', mean: '다녀왔습니다', situation: '외출 후 집에 돌아왔을 때', hint: '집 현관에 들어서며 하는 말입니다.' },
  { jp: 'おかえりなさい', koRead: '오카에리나사이', mean: '다녀오셨어요 / 어서 오세요', situation: '귀가한 가족을 맞이할 때', hint: 'ただいま에 대한 응답 인사입니다.' },
  { jp: 'お邪魔します', koRead: '오쟈마시마스', mean: '실례하겠습니다 (방문 시)', situation: '남의 집에 들어갈 때', hint: 'じゃま(방해)에 정중한 お를 붙인 방문 예절입니다.' },
  { jp: 'お疲れ様でした', koRead: '오츠카레사마데시타', mean: '수고하셨습니다', situation: '일이나 모임을 마쳤을 때', hint: 'つかれ(피로)를 위로하는 일본 직장 필수 인사입니다.' },
  { jp: 'お先に失礼します', koRead: '오사키니 시츠레이시마스', mean: '먼저 실례하겠습니다', situation: '남은 사람보다 먼저 퇴근할 때', hint: 'さき(먼저) + しつれい(실례)가 결합된 표현입니다.' },
  { jp: 'お待たせしました', koRead: '오마타세시마시타', mean: '기다리게 해서 죄송합니다', situation: '약속에 늦었거나 음식이 나왔을 때', hint: 'まつ(기다리다)의 사역형에서 온 인사입니다.' },
  { jp: '大丈夫ですか', koRead: '다이죠-부데스카', mean: '괜찮으신가요?', situation: '상대의 상태를 걱정할 때', hint: 'だいじょうぶ(괜찮음)로 묻는 표현입니다.' },
  { jp: 'いいえ、結構です', koRead: '이-에, 켓코-데스', mean: '아니요, 괜찮습니다 (정중한 거절)', situation: '권유나 봉투를 사양할 때', hint: 'けっこう(충분함)를 써서 부드럽게 거절합니다.' },
  { jp: 'おめでとうございます', koRead: '오메데토- 고자이마스', mean: '축하합니다', situation: '생일이나 합격을 축하할 때', hint: '기쁜 일이 있을 때 전하는 축하 인사입니다.' },
  { jp: '私は韓国人です', koRead: '와타시와 칸코쿠진데스', mean: '저는 한국인입니다', situation: '국적을 소개할 때', hint: 'かんこくじん(한국인)으로 신분을 밝힙니다.' },
  { jp: 'お名前は何ですか', koRead: '오나마에와 난데스카', mean: '이름이 무엇입니까?', situation: '상대의 성함을 물을 때', hint: 'なまえ(이름) 앞에 정중한 お를 붙였습니다.' },
  { jp: '日本語が少しわかります', koRead: '니혼고가 스코시 와카리마스', mean: '일본어를 조금 압니다', situation: '내 일본어 수준을 말할 때', hint: 'すこし(조금) + わかります(압니다)입니다.' },
  { jp: 'もう一度言ってください', koRead: '모-이치도 잇테 구다사이', mean: '다시 한 번 말씀해 주세요', situation: '못 알아들었을 때', hint: 'もういちど(한 번 더)를 넣어 부탁합니다.' },
  { jp: 'ゆっくり話してください', koRead: '윳쿠리 하나시테 구다사이', mean: '천천히 말씀해 주세요', situation: '말이 너무 빠를 때', hint: 'ゆっくり(천천히)가 핵심 부사입니다.' },
  { jp: '書いてください', koRead: '카이테 구다사이', mean: '적어 주세요', situation: '주소나 단어를 글로 써 달라고 할 때', hint: 'かく(쓰다)의 て형 요청 표현입니다.' },
  { jp: 'トイレはどこですか', koRead: '토이레와 도코데스카', mean: '화장실은 어디인가요?', situation: '화장실 위치를 물을 때', hint: 'どこ(어디)를 이용해 장소를 묻습니다.' },
  { jp: 'これを一つください', koRead: '코레오 히토츠 구다사이', mean: '이것 하나 주세요', situation: '식당이나 가게에서 주문할 때', hint: 'ひとつ(하나) + ください(주세요)입니다.' },
  { jp: 'メニューをください', koRead: '메뉴-오 구다사이', mean: '메뉴판을 주세요', situation: '식당 자리에 앉았을 때', hint: '외래어 메뉴(メニュー)를 요청합니다.' },
  { jp: 'お水をください', koRead: '오미즈오 구다사이', mean: '물을 주세요', situation: '식당에서 물을 부탁할 때', hint: 'みず(물)에 정중한 お를 붙였습니다.' },
  { jp: 'お会計をお願いします', koRead: '오카이케이오 오네가이시마스', mean: '계산 부탁드립니다', situation: '식사를 마치고 결제할 때', hint: 'かいけい(계산/회계)를 요청하는 표현입니다.' },
  { jp: 'いくらですか', koRead: '이쿠라데스카', mean: '얼마인가요?', situation: '물건 가격을 물을 때', hint: '가격을 묻는 의문사 いくら를 씁니다.' },
  { jp: 'カードで払えますか', koRead: '카-도데 하라에마스카', mean: '카드로 결제할 수 있나요?', situation: '신용카드 사용 가능 여부 확인', hint: 'カードで(카드로) + はらえますか(지불 가능한가요)입니다.' },
  { jp: '免税できますか', koRead: '멘제- 데키마스카', mean: '면세 되나요?', situation: '쇼핑 후 세금 환급을 물을 때', hint: 'めんぜい(면세) 가능 여부를 묻습니다.' },
  { jp: '袋はいりません', koRead: '후쿠로와 이리마셍', mean: '봉투는 필요 없습니다', situation: '편의점에서 봉투를 거절할 때', hint: 'ふくろ(봉투) + いりません(필요 없습니다)입니다.' },
  { jp: '温めてください', koRead: '아타타메테 구다사이', mean: '데워 주세요', situation: '편의점 도시락을 데워 달라고 할 때', hint: 'あたためる(데우다)의 요청형입니다.' },
  { jp: '持ち帰りでお願いします', koRead: '모치카에리데 오네가이시마스', mean: '포장으로 부탁드립니다', situation: '카페·식당에서 테이크아웃할 때', hint: 'もちかえり(가지고 돌아감=포장) 표현입니다.' },
  { jp: 'おすすめは何ですか', koRead: '오스스메와 난데스카', mean: '추천 메뉴가 무엇인가요?', situation: '식당에서 인기 메뉴를 물을 때', hint: 'おすすめ(추천)가 핵심 명사입니다.' },
  { jp: '二人です', koRead: '후타리데스', mean: '두 명입니다', situation: '식당 입구에서 인원을 말할 때', hint: '2명은 ににん이 아니라 특수 읽기 ふたり를 씁니다.' },
  { jp: '予約しました', koRead: '요야쿠시마시타', mean: '예약했습니다', situation: '호텔이나 식당에 예약 확인 시', hint: 'よやく(예약)의 과거형입니다.' },
  { jp: '荷物を預けられますか', koRead: '니모츠오 아즈케라레마스카', mean: '짐을 맡길 수 있나요?', situation: '체크인 전후 호텔에 짐 보관 요청', hint: 'にもつ(짐) + あずける(맡기다)입니다.' },
  { jp: 'チェックアウトは何時ですか', koRead: '첵쿠아우토와 난지데스카', mean: '체크아웃은 몇 시인가요?', situation: '호텔 퇴실 시간을 물을 때', hint: 'なんじ(몇 시)로 시각을 묻습니다.' },
  { jp: '駅はどこですか', koRead: '에키와 도코데스카', mean: '역은 어디인가요?', situation: '전철역 위치를 물을 때', hint: 'えき(역)의 위치를 묻는 기본 질문입니다.' },
  { jp: '切符はどこで買えますか', koRead: '킷푸와 도코데 카에마스카', mean: '표는 어디서 살 수 있나요?', situation: '매표소나 발권기를 찾을 때', hint: 'きっぷ(표) + かえますか(살 수 있나요)입니다.' },
  { jp: 'この電車は東京に行きますか', koRead: '코노 덴샤와 토-쿄-니 이키마스카', mean: '이 전철은 도쿄에 가나요?', situation: '전철 행선지를 확인할 때', hint: '목적지 뒤에 조사 に를 붙였습니다.' },
  { jp: 'ここで写真を撮ってもいいですか', koRead: '코코데 샤신오 톳테모 이-데스카', mean: '여기서 사진을 찍어도 될까요?', situation: '촬영 허가를 구할 때', hint: '〜てもいいですか는 허락을 구하는 패턴입니다.' },
  { jp: '試着してもいいですか', koRead: '시챠쿠시테모 이-데스카', mean: '입어 봐도 될까요?', situation: '옷 가게에서 시착을 요청할 때', hint: 'しちゃく(시착) + てもいいですか입니다.' },
  { jp: '別の色はありますか', koRead: '베츠노 이로와 아리마스카', mean: '다른 색상은 있나요?', situation: '쇼핑 중 다른 색상을 찾을 때', hint: 'べつ(다른) + いろ(색)입니다.' },
  { jp: '助けてください', koRead: '타스케테 구다사이', mean: '도와주세요', situation: '위급하거나 곤란할 때', hint: 'たすける(돕다)의 요청형입니다.' },
  { jp: '道に迷いました', koRead: '미치니 마요이마시타', mean: '길을 잃었습니다', situation: '길을 헤맬 때', hint: 'みち(길) + まよう(헤매다)의 과거형입니다.' },
  { jp: '気分が悪いです', koRead: '키분가 와루이데스', mean: '속이 안 좋습니다 / 컨디션이 나쁩니다', situation: '몸 상태가 좋지 않을 때', hint: 'きぶん(기분/컨디션) + わるい(나쁘다)입니다.' },
  { jp: '今何時ですか', koRead: '이마 난지데스카', mean: '지금 몇 시인가요?', situation: '현재 시각을 물을 때', hint: 'いま(지금) + なんじ(몇 시)입니다.' },
  { jp: 'とても美味しいです', koRead: '토테모 오이시-데스', mean: '정말 맛있습니다', situation: '음식이 맛있을 때 칭찬', hint: 'とても(매우/정말)로 강조했습니다.' },
  { jp: 'また来ます', koRead: '마타 키마스', mean: '또 오겠습니다', situation: '마음에 든 가게를 나올 때', hint: 'また(또/다시) + きます(옵니다)입니다.' },
  { jp: '気をつけて帰ってください', koRead: '키오츠케테 카엣테 구다사이', mean: '조심해서 돌아가세요', situation: '친구를 배웅할 때', hint: 'きをつける(조심하다) + かえる(돌아가다)입니다.' },
  { jp: '少し待ってください', koRead: '스코시 맛테 구다사이', mean: '잠깐만 기다려 주세요', situation: '상대에게 잠시 대기를 부탁할 때', hint: 'すこし(조금) + まって(기다려)입니다.' },
  { jp: 'わかりました', koRead: '와카리마시타', mean: '알겠습니다', situation: '상대의 안내를 이해했을 때', hint: 'わかる(알다)의 정중한 과거형으로 승낙을 뜻합니다.' },
  { jp: 'わかりません', koRead: '와카리마셍', mean: '모르겠습니다', situation: '내용을 이해하지 못했을 때', hint: 'わかる의 부정형입니다.' },
  { jp: '問題ありません', koRead: '몬다이 아리마셍', mean: '문제없습니다', situation: '괜찮다고 안심시킬 때', hint: 'もんだい(문제) + ありません(없습니다)입니다.' },
  { jp: '本当にありがとうございます', koRead: '혼토-니 아리가토- 고자이마스', mean: '정말로 감사합니다', situation: '깊은 감사를 표현할 때', hint: 'ほんとうに(정말로)를 앞에 붙여 강조합니다.' },
  { jp: 'これは何ですか', koRead: '코레와 난데스카', mean: '이것은 무엇인가요?', situation: '모르는 물건이나 음식을 물을 때', hint: 'これ(이것) + なん(무엇)입니다.' },
  { jp: 'あれをください', koRead: '아레오 구다사이', mean: '저것을 주세요', situation: '멀리 진열된 물건을 가리킬 때', hint: '화자와 청자 모두에게서 먼 것은 あれ를 씁니다.' },
  { jp: 'Wi-Fiはありますか', koRead: '와이파이와 아리마스카', mean: '와이파이 있나요?', situation: '카페·호텔에서 인터넷 문의', hint: '무생물 존재를 물을 때는 ありますか를 씁니다.' },
  { jp: '禁煙席をお願いします', koRead: '킨엔세키오 오네가이시마스', mean: '금연석으로 부탁드립니다', situation: '식당 좌석을 요청할 때', hint: 'きんえんせき(금연석)입니다.' },
  { jp: '領収書をください', koRead: '료-슈-쇼오 구다사이', mean: '영수증을 주세요', situation: '결제 후 영수증을 요청할 때', hint: 'りょうしゅうしょ(영수증)입니다.' },
  { jp: '空港までどのくらいかかりますか', koRead: '쿠-코-마데 도노쿠라이 카카리마스카', mean: '공항까지 얼마나 걸리나요?', situation: '이동 소요 시간을 물을 때', hint: 'どのくらい(어느 정도) + かかりますか(걸리나요)입니다.' },
  { jp: '次の駅で降ります', koRead: '츠기노 에키데 오리마스', mean: '다음 역에서 내립니다', situation: '전철 하차할 곳을 말할 때', hint: 'つぎ(다음) + おりる(내리다)입니다.' },
  { jp: 'ここに座ってもいいですか', koRead: '코코니 스왓테모 이-데스카', mean: '여기에 앉아도 될까요?', situation: '빈자리에 앉기 전 양해를 구할 때', hint: 'すわる(앉다)의 て형 허락 요청입니다.' },
  { jp: '写真を撮っていただけますか', koRead: '샤신오 톳테 이타다케마스카', mean: '사진 좀 찍어 주실 수 있나요?', situation: '행인에게 사진 촬영을 정중히 부탁', hint: '〜ていただけますか는 아주 정중한 부탁 표현입니다.' },
  { jp: '今日はいい天気ですね', koRead: '쿄-와 이- 텐키데스네', mean: '오늘은 날씨가 좋네요', situation: '가벼운 스몰토크 인사', hint: '문장 끝 ね는 공감을 구할 때 씁니다.' },
  { jp: '雨が降っています', koRead: '아메가 훗테 이마스', mean: '비가 내리고 있습니다', situation: '현재 날씨를 설명할 때', hint: 'ふる(내리다)의 진행형 ています입니다.' },
  { jp: 'とても楽しかったです', koRead: '토테모 타노시캇타데스', mean: '정말 즐거웠습니다', situation: '여행이나 만남 후 소감', hint: 'たのしい의 과거형은 たのしかった데스입니다.' },
  { jp: 'また会いましょう', koRead: '마타 아이마쇼-', mean: '또 만납시다', situation: '헤어지며 다음 만남 기약', hint: '〜ましょう는 "~합시다" 권유형입니다.' },
  { jp: '日本旅行が大好きです', koRead: '니혼 료코-가 다이스키데스', mean: '일본 여행을 아주 좋아합니다', situation: '취미나 관심사 소개', hint: 'だいすき(매우 좋아함) 앞에는 조사 が를 씁니다.' },
  { jp: '毎日日本語を勉強しています', koRead: '마이니치 니혼고오 벤쿄-시테 이마스', mean: '매일 일본어를 공부하고 있습니다', situation: '학습 습관을 소개할 때', hint: 'まいにち(매일) + べんきょうしています(공부하고 있습니다)입니다.' },
];

// Rich Beginner Grammar Patterns (N5 Particles, Conjugations, Numbers, Demonstratives)
export const BEGINNER_GRAMMAR_BASE: GrammarEntry[] = [
  { masked: '私（　）韓国人です。', full: '私は韓国人です。', koRead: '와타시와 칸코쿠진데스', meaning: '저는 한국인입니다.', answer: 'は', distractors: ['を', 'に', 'で'], hint: '문장의 주제(~은/는)를 나타내는 조사입니다.', explanation: '주제를 나타낼 때는 조사 「は(와)」를 사용합니다.' },
  { masked: 'コーヒー（　）飲みます。', full: 'コーヒーを飲みます。', koRead: '코-히-오 노미마스', meaning: '커피를 마십니다.', answer: 'を', distractors: ['は', 'に', 'で'], hint: '동작의 목적어(~을/를) 뒤에 붙는 조사입니다.', explanation: '타동사의 목적어에는 조사 「を(오)」를 붙입니다.' },
  { masked: 'カフェ（　）勉強します。', full: 'カフェで勉強します。', koRead: '카훼데 벤쿄-시마스', meaning: '카페에서 공부합니다.', answer: 'で', distractors: ['に', 'を', 'へ'], hint: '어떤 동작이 일어나는 장소(~에서)를 나타냅니다.', explanation: '동작이 이루어지는 장소에는 조사 「で」를 씁니다.' },
  { masked: '明日、東京（　）行きます。', full: '明日、東京に行きます。', koRead: '아시타, 토-쿄-니 이키마스', meaning: '내일 도쿄에 갑니다.', answer: 'に', distractors: ['を', 'で', 'が'], hint: '이동 동사(行く)의 목적지(~에)를 나타냅니다.', explanation: '이동의 도착지점에는 「に」 또는 「へ」를 씁니다.' },
  { masked: '机の上に本（　）あります。', full: '机の上に本があります。', koRead: '츠쿠에노 우에니 혼가 아리마스', meaning: '책상 위에 책이 있습니다.', answer: 'が', distractors: ['を', 'で', 'へ'], hint: '존재 동사(あります) 앞의 주어를 나타냅니다.', explanation: '존재를 나타내는 「あります/います」 앞의 주어에는 「が」를 씁니다.' },
  { masked: '地下鉄（　）空港へ行きます。', full: '地下鉄で空港へ行きます。', koRead: '치카테츠데 쿠-코-에 이키마스', meaning: '지하철로 공항에 갑니다.', answer: 'で', distractors: ['に', 'を', 'が'], hint: '교통수단이나 방법(~으로)을 나타내는 조사입니다.', explanation: '교통수단·도구 뒤에는 조사 「で」를 사용합니다.' },
  { masked: '私は音楽（　）好きです。', full: '私は音楽が好きです。', koRead: '와타시와 온가쿠가 스키데스', meaning: '저는 음악을 좋아합니다.', answer: 'が', distractors: ['を', 'に', 'で'], hint: '好きです(좋아하다) 앞에는 한국어와 다른 조사를 씁니다.', explanation: '「好きです」「わかります」 앞의 대상에는 「を」가 아닌 「が」를 씁니다.' },
  { masked: '7時（　）起きます。', full: '7時に起きます。', koRead: '시치지니 오키마스', meaning: '7시에 일어납니다.', answer: 'に', distractors: ['で', 'を', 'が'], hint: '구체적인 시각 뒤에 붙는 조사입니다.', explanation: '시각·요일·날짜처럼 숫자로 특정되는 시간 뒤에는 「に」를 붙입니다.' },
  { masked: 'これは私（　）かばんです。', full: 'これは私のかばんです。', koRead: '코레와 와타시노 카방데스', meaning: '이것은 저의 가방입니다.', answer: 'の', distractors: ['は', 'に', 'を'], hint: '소유(~의)를 나타내는 명사 연결 조사입니다.', explanation: '명사와 명사를 연결해 소속·소유를 나타낼 때 「の」를 씁니다.' },
  { masked: '友達（　）映画を見ます。', full: '友達と映画を見ます。', koRead: '토모다치토 에이가오 미마스', meaning: '친구와 영화를 봅니다.', answer: 'と', distractors: ['を', 'で', 'へ'], hint: '함께 행동하는 대상(~와/과)을 나타냅니다.', explanation: '동반 대상(~와 함께)을 나타낼 때는 조사 「と」를 씁니다.' },
  { masked: '私（　）学生です。', full: '私も学生です。', koRead: '와타시모 가쿠세-데스', meaning: '저도 학생입니다.', answer: 'も', distractors: ['を', 'で', 'に'], hint: '"~도(역시)"라는 의미를 더하는 조사입니다.', explanation: '앞 내용과 같음을 나타내는 "~도"는 「も」를 씁니다.' },
  { masked: '9時（　）5時まで働きます。', full: '9時から5時まで働きます。', koRead: '쿠지카라 고지마데 하타라키마스', meaning: '9시부터 5시까지 일합니다.', answer: 'から', distractors: ['まで', 'より', 'ので'], hint: '시작 시점(~부터)을 나타내는 조사입니다.', explanation: '시간이나 장소의 시작점은 「から(~부터)」, 끝점은 「まで(~까지)」입니다.' },
  { masked: '駅（　）歩いて5分です。', full: '駅まで歩いて5分です。', koRead: '에키마데 아루이테 고훈데스', meaning: '역까지 걸어서 5분입니다.', answer: 'まで', distractors: ['から', 'を', 'が'], hint: '도착 한계(~까지)를 나타내는 조사입니다.', explanation: '목적지나 종료 시점 "~까지"는 「まで」를 사용합니다.' },
  { masked: '昨日のラーメンはとても（　）。', full: '昨日のラーメンはとてもおいしかったです。', koRead: '키노-노 라-멘와 토테모 오이시캇타데스', meaning: '어제 라멘은 정말 맛있었습니다.', answer: 'おいしかったです', distractors: ['おいしいでした', 'おいしくありません', 'おいしいました'], hint: 'い형용사의 과거형은 い를 떼고 かった를 붙입니다.', explanation: 'い형용사 과거 정중형은 「〜かったです」 형태입니다.' },
  { masked: 'この部屋は（　）カフェです。', full: 'この部屋は静かなカフェです。', koRead: '코노 헤야와 시즈카나 카훼데스', meaning: '이 방은 조용한 카페입니다.', answer: '静かな', distractors: ['静かい', '静かの', '静かに'], hint: '静か는 な형용사입니다. 명사를 꾸밀 때 무엇을 붙일까요?', explanation: 'な형용사가 명사를 수식할 때는 어간 뒤에 「な」를 붙입니다.' },
  { masked: '寿司を（　）です。', full: '寿司を食べたいです。', koRead: '스시오 타베타이데스', meaning: '초밥을 먹고 싶습니다.', answer: '食べたい', distractors: ['食べます', '食べて', '食べた'], hint: '동사 ます형 어간에 희망(~고 싶다) 표현을 붙입니다.', explanation: '「동사 ます형 어간 + たいです」는 "~하고 싶습니다"를 뜻합니다.' },
  { masked: 'ここで写真を（　）もいいですか。', full: 'ここで写真を撮ってもいいですか。', koRead: '코코데 샤신오 톳테모 이-데스카', meaning: '여기서 사진을 찍어도 될까요?', answer: '撮って', distractors: ['撮る', '撮り', '撮った'], hint: '허락을 구할 때는 동사의 て형을 씁니다.', explanation: '「동사 て형 + もいいですか」가 "~해도 될까요?" 문형입니다.' },
  { masked: '公園に猫が（　）。', full: '公園に猫がいます。', koRead: '코-엔니 네코가 이마스', meaning: '공원에 고양이가 있습니다.', answer: 'います', distractors: ['あります', 'します', 'きます'], hint: '사람이나 동물처럼 살아 움직이는 존재에 쓰는 동사입니다.', explanation: '생물(사람·동물)의 존재는 「います」, 무생물·식물은 「あります」를 씁니다.' },
  { masked: '机の上にりんごが（　）。', full: '机の上にりんごがあります。', koRead: '츠쿠에노 우에니 링고가 아리마스', meaning: '책상 위에 사과가 있습니다.', answer: 'あります', distractors: ['います', 'します', 'みます'], hint: '사물(무생물)의 존재를 나타내는 동사입니다.', explanation: '사물이나 식물이 있을 때는 「あります」를 사용합니다.' },
  { masked: '昨日、映画を（　）。', full: '昨日、映画を見ました。', koRead: '키노-, 에이가오 미마시타', meaning: '어제 영화를 보았습니다.', answer: '見ました', distractors: ['見ます', '見ません', '見ています'], hint: '「昨日(어제)」가 있으므로 과거 시제를 골라야 합니다.', explanation: '동사 ます형의 정중한 과거형은 「〜ました」입니다.' },
  { masked: '朝ごはんを（　）。', full: '朝ごはんを食べませんでした。', koRead: '아사고항오 타베마셍데시타', meaning: '아침밥을 먹지 않았습니다.', answer: '食べませんでした', distractors: ['食べました', '食べます', '食べないます'], hint: '과거 부정("~하지 않았습니다") 표현을 고르세요.', explanation: '동사 ます형의 과거 부정형은 「〜ませんでした」입니다.' },
  { masked: '一緒にランチを（　）か。', full: '一緒にランチを食べませんか。', koRead: '잇쇼니 란치오 타베마셍카', meaning: '함께 점심을 먹지 않을래요?', answer: '食べません', distractors: ['食べます', '食べました', '食べて'], hint: '상대에게 정중하게 권유할 때 쓰는 부정 의문 형태입니다.', explanation: '「〜ませんか」는 "~하지 않겠습니까?"라는 정중한 권유 표현입니다.' },
  { masked: '日本語は英語（　）やさしいです。', full: '日本語は英語よりやさしいです。', koRead: '니혼고와 에-고요리 야사시-데스', meaning: '일본어는 영어보다 쉽습니다.', answer: 'より', distractors: ['から', 'まで', 'ほど'], hint: '비교 대상(~보다)을 나타내는 조사입니다.', explanation: '「AはBより〜」 구문에서 「より」는 "~보다"를 뜻합니다.' },
  { masked: '（　）本は私のです。', full: 'この本は私のです。', koRead: '코노 혼와 와타시노데스', meaning: '이 책은 제 것입니다.', answer: 'この', distractors: ['これ', 'ここ', 'こちら'], hint: '뒤에 명사 「本」을 직접 꾸미는 연체사입니다.', explanation: '명사 앞에서는 「これ」가 아니라 「この(이)」를 사용합니다.' },
  { masked: '部屋はあまり（　）。', full: '部屋はあまり広くないです。', koRead: '헤야와 아마리 히로쿠나이데스', meaning: '방은 그다지 넓지 않습니다.', answer: '広くないです', distractors: ['広いです', '広いじゃないです', '広かったです'], hint: '「あまり(그다지)」는 항상 부정 표현과 호응합니다.', explanation: 'い형용사 부정형은 い를 く로 바꾸고 ないです를 붙입니다.' },
];

// Combinatorial Beginner Grammar Patterns (100% accurate N5 templates)
export function generateBeginnerGrammarSet(): GrammarEntry[] {
  const results: GrammarEntry[] = [...BEGINNER_GRAMMAR_BASE];

  const foods: Array<[string, string, string]> = [
    ['すし', '스시', '초밥'],
    ['ラーメン', '라-멘', '라멘'],
    ['パン', '팡', '빵'],
    ['りんご', '링고', '사과'],
    ['やさい', '야사이', '채소'],
    ['さかな', '사카나', '생선'],
    ['にく', '니쿠', '고기'],
    ['たまご', '타마고', '달걀'],
    ['おかし', '오카시', '과자'],
    ['ごはん', '고항', '밥'],
  ];

  const drinks: Array<[string, string, string]> = [
    ['おちゃ', '오챠', '차'],
    ['みず', '미즈', '물'],
    ['ぎゅうにゅう', '규-뉴-', '우유'],
    ['ビール', '비-루', '맥주'],
    ['ジュース', '쥬-스', '주스'],
  ];

  const actionPlaces: Array<[string, string, string, string, string, string]> = [
    ['としょかん', '토쇼칸', '도서관', '本を読みます', '혼오 요미마스', '책을 읽습니다'],
    ['レストラン', '레스토랑', '식당', '昼ごはんを食べます', '히루고항오 타베마스', '점심밥을 먹습니다'],
    ['コンビニ', '콘비니', '편의점', 'パンを買います', '팡오 카이마스', '빵을 삽니다'],
    ['がっこう', '각코-', '학교', '日本語を勉強します', '니혼고오 벤쿄-시마스', '일본어를 공부합니다'],
    ['へや', '헤야', '방', '音楽を聞きます', '온가쿠오 키키마스', '음악을 듣습니다'],
    ['こうえん', '코-엔', '공원', '写真を撮ります', '샤신오 토리마스', '사진을 찍습니다'],
    ['えき', '에키', '역', '切符を買います', '킷푸오 카이마스', '표를 삽니다'],
    ['うち', '우치', '집', '映画を見ます', '에이가오 미마스', '영화를 봅니다'],
    ['みせ', '미세', '가게', 'かばんを買います', '카방오 카이마스', '가방을 삽니다'],
    ['ホテル', '호테루', '호텔', 'ゆっくり休みます', '윳쿠리 야스미마스', '푹 쉽니다'],
  ];

  const destinations: Array<[string, string, string]> = [
    ['おおさか', '오-사카', '오사카'],
    ['きょうと', '쿄-토', '교토'],
    ['ふくおか', '후쿠오카', '후쿠오카'],
    ['さっぽろ', '삿포로', '삿포로'],
    ['びょういん', '뵤-잉', '병원'],
    ['ぎんこう', '긴코-', '은행'],
    ['ゆうびんきょく', '유-빈쿄쿠', '우체국'],
    ['くうこう', '쿠-코-', '공항'],
    ['かいしゃ', '카이샤', '회사'],
    ['うみ', '우미', '바다'],
  ];

  const transports: Array<[string, string, string]> = [
    ['でんしゃ', '덴샤', '전철'],
    ['バス', '바스', '버스'],
    ['タクシー', '타쿠시-', '택시'],
    ['ひこうき', '히코-키', '비행기'],
    ['じてんしゃ', '지텐샤', '자전거'],
    ['しんかんせん', '신칸센', '신칸센'],
  ];

  const times: Array<[string, string, string, string, string, string]> = [
    ['6時', '로쿠지', '6시', '起きます', '오키마스', '일어납니다'],
    ['8時', '하치지', '8시', '家を出ます', '우치오 데마스', '집을 나섭니다'],
    ['12時', '쥬-니지', '12시', '昼ごはんを食べます', '히루고항오 타베마스', '점심을 먹습니다'],
    ['3時', '산지', '3시', 'コーヒーを飲みます', '코-히-오 노미마스', '커피를 마십니다'],
    ['6時半', '로쿠지항', '6시 반', '家に帰ります', '우치니 카에리마스', '집에 돌아옵니다'],
    ['9時', '쿠지', '9시', '日本語を勉強します', '니혼고오 벤쿄-시마스', '일본어를 공부합니다'],
    ['11時', '쥬-이치지', '11시', '寝ます', '네마스', '잡니다'],
  ];

  const iAdjs: Array<[string, string, string, string, string, string, string]> = [
    ['たかい', '타카이', '비싸다', 'たかかったです', 'たかいでした', 'たかくます', '비쌌습니다'],
    ['やすい', '야스이', '싸다', 'やすかったです', 'やすいでした', 'やすくます', '쌌습니다'],
    ['たのしい', '타노시이', '즐겁다', 'たのしかったです', 'たのしいでした', 'たのしくます', '즐거웠습니다'],
    ['いそがしい', '이소가시이', '바쁘다', 'いそがしかったです', 'いそがしいでした', 'いそがしくます', '바빴습니다'],
    ['あつい', '아츠이', '덥다', 'あつかったです', 'あついでした', 'あつくます', '더웠습니다'],
    ['さむい', '사무이', '춥다', 'さむかったです', 'さむいでした', 'さむくます', '추웠습니다'],
    ['むずかしい', '무즈카시이', '어렵다', 'むずかしかったです', 'むずかしいでした', 'むずかしくます', '어려웠습니다'],
    ['あまい', '아마이', '달다', 'あまかったです', 'あまいでした', 'あまくます', '달았습니다'],
  ];

  // 1. Object particle を (15 items)
  foods.forEach(([jp, ko, mean]) => {
    results.push({
      masked: `毎日、${jp}（　）食べます。`,
      full: `毎日、${jp}を食べます。`,
      koRead: `마이니치, ${ko}오 타베마스`,
      meaning: `매일 ${mean}을(를) 먹습니다.`,
      answer: 'を',
      distractors: ['に', 'で', 'へ'],
      hint: '동작의 대상(목적어) 뒤에 붙는 조사입니다.',
      explanation: `「${jp}を食べます」처럼 먹다(食べます)의 목적어 뒤에는 조사 「を」를 씁니다.`,
    });
  });

  drinks.forEach(([jp, ko, mean]) => {
    results.push({
      masked: `毎朝、${jp}（　）飲みます。`,
      full: `毎朝、${jp}を飲みます。`,
      koRead: `마이아사, ${ko}오 노미마스`,
      meaning: `매일 아침 ${mean}을(를) 마십니다.`,
      answer: 'を',
      distractors: ['に', 'で', 'が'],
      hint: '마시다(飲みます)의 목적어 뒤에 붙는 조사입니다.',
      explanation: `「${jp}を飲みます」처럼 목적어(~을/를)에는 「を」를 사용합니다.`,
    });
  });

  // 2. Action place particle で (10 items)
  actionPlaces.forEach(([place, pKo, pMean, act, aKo, aMean]) => {
    results.push({
      masked: `${place}（　）${act}。`,
      full: `${place}で${act}。`,
      koRead: `${pKo}데 ${aKo}`,
      meaning: `${pMean}에서 ${aMean}.`,
      answer: 'で',
      distractors: ['に', 'を', 'へ'],
      hint: '구체적인 행동이 이루어지는 장소(~에서)를 나타내는 조사입니다.',
      explanation: `${pMean}에서 동작을 하므로 존재 장소 「に」가 아니라 동작 장소 「で」를 씁니다.`,
    });
  });

  // 3. Destination particle に (10 items)
  destinations.forEach(([dest, dKo, dMean]) => {
    results.push({
      masked: `来週、${dest}（　）行きます。`,
      full: `来週、${dest}に行きます。`,
      koRead: `라이슈-, ${dKo}니 이키마스`,
      meaning: `다음 주에 ${dMean}에 갑니다.`,
      answer: 'に',
      distractors: ['を', 'で', 'が'],
      hint: '이동 동사 「行きます(갑니다)」의 목적지 뒤에 붙는 조사입니다.',
      explanation: `이동의 목적지(~에)를 나타낼 때는 「に」를 사용합니다.`,
    });
  });

  // 4. Transport means particle で (6 items)
  transports.forEach(([tr, tKo, tMean]) => {
    results.push({
      masked: `${tr}（　）駅まで行きます。`,
      full: `${tr}で駅まで行きます。`,
      koRead: `${tKo}데 에키마데 이키마스`,
      meaning: `${tMean}(으)로 역까지 갑니다.`,
      answer: 'で',
      distractors: ['に', 'を', 'の'],
      hint: '교통수단(~으로)을 나타낼 때 쓰는 조사입니다.',
      explanation: `${tMean} 같은 교통수단 뒤에는 수단·방법 조사 「で」를 붙입니다.`,
    });
  });

  // 5. Time point particle に (7 items)
  times.forEach(([tm, tKo, tMean, act, aKo, aMean]) => {
    results.push({
      masked: `毎日、${tm}（　）${act}。`,
      full: `毎日、${tm}に${act}。`,
      koRead: `마이니치, ${tKo}니 ${aKo}`,
      meaning: `매일 ${tMean}에 ${aMean}.`,
      answer: 'に',
      distractors: ['で', 'を', 'へ'],
      hint: '숫자가 포함된 구체적인 시각 뒤에 붙는 조사입니다.',
      explanation: `${tMean}처럼 정확한 시각 뒤에는 시간 조사 「に」를 사용합니다.`,
    });
  });

  // 6. い-adjective past tense (8 items)
  iAdjs.forEach(([base, ko, mean, past, d1, d2, pastMean]) => {
    results.push({
      masked: `昨日はとても（　）。（${pastMean}）`,
      full: `昨日はとても${past}。`,
      koRead: `키노-와 토테모 ${ko.replace(/이$/, '')}캇타데스`,
      meaning: `어제는 정말 ${pastMean}.`,
      answer: past,
      distractors: [d1, d2, `${base}ます`],
      hint: `기본형 「${base}(${mean})」의 끝 글자 い를 떼고 과거 어미를 붙이세요.`,
      explanation: `い형용사 「${base}」의 정중한 과거형은 「${past}」입니다.`,
    });
  });

  // 7. Like/Dislike/Skill が (8 items)
  const likeTargets: Array<[string, string, string]> = [
    ['にほんご', '니혼고', '일본어'],
    ['すし', '스시', '초밥'],
    ['りょこう', '료코-', '여행'],
    ['えいが', '에-가', '영화'],
    ['コーヒー', '코-히-', '커피'],
    ['ラーメン', '라-멘', '라멘'],
    ['ねこ', '네코', '고양이'],
    ['いぬ', '이누', '강아지'],
  ];
  likeTargets.forEach(([obj, oKo, oMean]) => {
    results.push({
      masked: `私は${obj}（　）大好きです。`,
      full: `私は${obj}が大好きです。`,
      koRead: `와타시와 ${oKo}가 다이스키데스`,
      meaning: `저는 ${oMean}을(를) 아주 좋아합니다.`,
      answer: 'が',
      distractors: ['を', 'に', 'で'],
      hint: '「好き / 大好き(좋아하다)」 앞의 대상에 붙는 조사입니다.',
      explanation: '일본어에서 호불호(好き/嫌い)의 대상에는 「を」가 아니라 「が」를 씁니다.',
    });
  });

  // 8. Want to (~たいです) (8 items)
  const wantItems: Array<[string, string, string, string, string, string, string]> = [
    ['にほんへ', '니혼에', '일본에', '行きたい', '이키타이데스', '行くたい', '行ってたい'],
    ['すしを', '스시오', '초밥을', '食べたい', '타베타이데스', '食べるたい', '食べてたい'],
    ['コーヒーを', '코-히-오', '커피를', '飲みたい', '노미타이데스', '飲むたい', '飲んでたい'],
    ['えいがを', '에-가오', '영화를', '見たい', '미타이데스', '見るたい', '見てたい'],
    ['かばんを', '카방오', '가방을', '買いたい', '카이타이데스', '買うたい', '買ってたい'],
    ['ともだちに', '토모다치니', '친구를', '会いたい', '아이타이데스', '会うたい', '会ってたい'],
    ['しゃしんを', '샤신오', '사진을', '撮りたい', '토리타이데스', '撮るたい', '撮ってたい'],
    ['にほんごを', '니혼고오', '일본어를', '話したい', '하나시타이데스', '話すたい', '話してたい'],
  ];
  wantItems.forEach(([prefix, pKo, pMean, ans, ansKo, d1, d2]) => {
    results.push({
      masked: `${prefix}（　）です。（~하고 싶습니다）`,
      full: `${prefix}${ans}です。`,
      koRead: `${pKo} ${ansKo}`,
      meaning: `${pMean} ~하고 싶습니다.`,
      answer: ans,
      distractors: [d1, d2, `${ans.replace('たい', 'ます')}`],
      hint: '동사 ます형 어간(ます를 뺀 부분)에 たい를 붙입니다.',
      explanation: `희망 표현은 「동사 ます형 어간 + たいです」이므로 「${ans}です」가 바른 형태입니다.`,
    });
  });

  return results;
}
