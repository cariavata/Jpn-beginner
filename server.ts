import express from "express";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import path from "path";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, collection, getDocs, orderBy, query, limit } from "firebase/firestore";

// Read Firebase Config
const firebaseConfig = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'firebase-applet-config.json'), 'utf8'));
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  async function getSeoDataFromFirestore() {
    try {
      const docSnap = await getDoc(doc(db, 'settings', 'seo'));
      if (docSnap.exists()) {
        return docSnap.data();
      }
    } catch(e) { console.error(e); }
    return {
      domain: '',
      robotsTxt: 'User-agent: *\nAllow: /',
      sitemapXml: '',
      rssXml: ''
    };
  }

  async function getAppDataFromFirestore() {
    try {
      const docSnap = await getDoc(doc(db, 'settings', 'app'));
      if (docSnap.exists()) {
        return docSnap.data();
      }
    } catch(e) { console.error(e); }
    return {};
  }

  async function getAllNewsFromFirestore() {
    try {
      const q = query(collection(db, 'news'), orderBy('createdAt', 'desc'), limit(200));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
    } catch(e) {
      console.error("Error fetching news list for SEO:", e);
      return [];
    }
  }

  async function getNewsByIdFromFirestore(id: string) {
    try {
      const docSnap = await getDoc(doc(db, 'news', id));
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as any;
      }
    } catch(e) {
      console.error(`Error fetching news ${id} for SEO:`, e);
    }
    return null;
  }

  function escapeHtml(str: string) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  async function generateSeoTags(req: express.Request, rawUrl: string) {
    const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    const host = req.headers['x-forwarded-host'] || req.get('host');
    const domain = `${protocol}://${host}`;

    const cleanPath = rawUrl.split('?')[0].split('#')[0];
    const pathParts = cleanPath.substring(1).split('/');
    const section = pathParts[0] || 'home';
    const subId = pathParts[1];

    const appData = await getAppDataFromFirestore();

    const defaultSiteTitle = appData.siteTitle || '처음 만나는 일본어 🌸';
    const defaultSiteSubtitle = appData.siteSubtitle || '왕초보를 위한 가장 쉽고 재미있는 일본어 공부 놀이터';

    let pageTitle = defaultSiteTitle;
    let pageDesc = `${defaultSiteSubtitle}. 히라가나, 가타카나, 필수 인사말, 여행 회화, 일상 표현, 일본 최신 소식까지 한번에!`;
    let pageImage = `${domain}/icon.png`;
    let ogType = 'website';
    let jsonLdScript = '';

    const fullCanonicalUrl = `${domain}${cleanPath === '/' ? '' : cleanPath}`;

    const newsList = (section === 'home' || cleanPath === '' || cleanPath === '/' || (section === 'news' && !subId))
      ? await getAllNewsFromFirestore()
      : [];
    let currentNewsArticle: any = null;

    if (section === 'home' || cleanPath === '' || cleanPath === '/') {
      pageTitle = `${defaultSiteTitle}`;
      pageDesc = `${defaultSiteSubtitle}. 히라가나, 가타카나, 필수 인사말, 여행 회화, 일상 표현, 일본 최신 소식 제공.`;
      
      const jsonLdData = {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebSite",
            "name": defaultSiteTitle,
            "alternateName": "처음 만나는 일본어 - 기초 일본어 공부 & 최신 소식",
            "url": domain,
            "description": defaultSiteSubtitle
          },
          {
            "@type": "SiteNavigationElement",
            "name": "글자 익히기",
            "url": `${domain}/letters`,
            "description": "히라가나 및 가타카나 오디오 발음 및 쓰기 학습"
          },
          {
            "@type": "SiteNavigationElement",
            "name": "기본 인사말",
            "url": `${domain}/greetings`,
            "description": "일본어 필수 기초 인사말 100선"
          },
          {
            "@type": "SiteNavigationElement",
            "name": "여행 회화",
            "url": `${domain}/travel`,
            "description": "공항, 호텔, 식당, 쇼핑 일본 여행 필수 회화"
          },
          {
            "@type": "SiteNavigationElement",
            "name": "일상 회화",
            "url": `${domain}/daily`,
            "description": "생활속 유용한 일본어 회화 표현"
          },
          {
            "@type": "SiteNavigationElement",
            "name": "실력 퀴즈",
            "url": `${domain}/quiz`,
            "description": "초급·중급·고급 등급별 1,000문항(총 3,000문항) 랜덤 일본어 실력 진단 시험"
          },
          {
            "@type": "SiteNavigationElement",
            "name": "일본 소식",
            "url": `${domain}/news`,
            "description": "최신 일본 정보, 문화, 뉴스 및 트렌드"
          }
        ]
      };
      jsonLdScript = `<script type="application/ld+json">${JSON.stringify(jsonLdData)}</script>`;

    } else if (section === 'letters') {
      pageTitle = `글자 익히기 (히라가나/가타카나) | ${defaultSiteTitle}`;
      pageDesc = `히라가나와 가타카나의 정확한 오디오 발음과 암기 가이드를 확인해보세요.`;
    } else if (section === 'greetings') {
      pageTitle = `기본 인사말 | ${defaultSiteTitle}`;
      pageDesc = `일상생활과 일본 여행에서 바로 쓰이는 필수 일본어 인사말 모음과 오디오 발음.`;
    } else if (section === 'travel') {
      pageTitle = `여행 회화 | ${defaultSiteTitle}`;
      pageDesc = `공항, 식당, 호텔, 길묻기 등 일본 여행에서 필수적인 실전 회화 표현 가이드.`;
    } else if (section === 'daily') {
      pageTitle = `일상 회화 | ${defaultSiteTitle}`;
      pageDesc = `상황별 감정 표현 및 일상생활 속에서 자주 쓰이는 유용한 일본어 회화 표현.`;
    } else if (section === 'quiz') {
      pageTitle = `일본어 실력 진단 시험 (초급·중급·고급 3,000문항) | ${defaultSiteTitle}`;
      pageDesc = `초급(JLPT N5)·중급(N4~N3)·고급(N2~N1) 등급별 각 1,000문항, 총 3,000문항에서 매번 랜덤 출제되는 무료 일본어 실력 테스트! 힌트, 원어민 발음 듣기, 점수별 맞춤 학습 처방까지 제공합니다.`;
    } else if (section === 'about') {
      pageTitle = `사이트 소개 | ${defaultSiteTitle}`;
      pageDesc = `처음 만나는 일본어 서비스 소개. 왕초보를 위한 무료 히라가나, 가타카나, 여행·일상 회화 및 일본 최신 소식 학습 플랫폼.`;
    } else if (section === 'privacy') {
      pageTitle = `개인정보처리방침 | ${defaultSiteTitle}`;
      pageDesc = `처음 만나는 일본어 개인정보처리방침 및 쿠키·Google 애드센스 광고 정책 안내.`;
    } else if (section === 'contact') {
      pageTitle = `문의하기 | ${defaultSiteTitle}`;
      pageDesc = `처음 만나는 일본어 운영자 문의, 콘텐츠 오류 제보 및 제휴 안내.`;
    } else if (section === 'news') {
      if (subId) {
        currentNewsArticle = await getNewsByIdFromFirestore(subId);
        if (currentNewsArticle) {
          pageTitle = `${currentNewsArticle.title} | 일본 소식 - ${defaultSiteTitle}`;
          const cleanContent = (currentNewsArticle.content || '').replace(/<[^>]+>/g, ' ').replace(/[#*`>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 160);
          pageDesc = cleanContent || `일본 소식: ${currentNewsArticle.title}`;
          if (currentNewsArticle.thumbnail) {
            pageImage = currentNewsArticle.thumbnail;
          }
          ogType = 'article';

          const jsonLdData = {
            "@context": "https://schema.org",
            "@type": "NewsArticle",
            "headline": currentNewsArticle.title,
            "description": pageDesc,
            "image": [pageImage],
            "datePublished": currentNewsArticle.createdAt ? new Date(currentNewsArticle.createdAt).toISOString() : new Date().toISOString(),
            "dateModified": currentNewsArticle.createdAt ? new Date(currentNewsArticle.createdAt).toISOString() : new Date().toISOString(),
            "mainEntityOfPage": fullCanonicalUrl,
            "author": {
              "@type": "Organization",
              "name": defaultSiteTitle,
              "url": domain
            },
            "publisher": {
              "@type": "Organization",
              "name": defaultSiteTitle,
              "url": domain
            }
          };
          jsonLdScript = `<script type="application/ld+json">${JSON.stringify(jsonLdData)}</script>`;
        } else {
          pageTitle = `일본 소식 | ${defaultSiteTitle}`;
          pageDesc = `실시간으로 업데이트되는 일본의 최신 소식과 이슈 트렌드를 확인하세요.`;
        }
      } else {
        pageTitle = `일본 소식 | ${defaultSiteTitle}`;
        pageDesc = `실시간으로 업데이트되는 일본의 최신 소식과 이슈 트렌드를 확인하세요.`;
      }
    }

    let injectedTags = `
    <title>${escapeHtml(pageTitle)}</title>
    <meta name="description" content="${escapeHtml(pageDesc)}" />
    <meta name="keywords" content="일본어, 일본어 공부, 히라가나, 가타카나, 일본어 회화, 일본 여행 회화, 일본 소식, 일본 뉴스, 기초 일본어" />
    <meta name="robots" content="index, follow" />
    <meta name="google-adsense-account" content="ca-pub-6799823492487492" />
    <link rel="canonical" href="${fullCanonicalUrl}" />
    <meta property="og:type" content="${ogType}" />
    <meta property="og:site_name" content="${escapeHtml(defaultSiteTitle)}" />
    <meta property="og:title" content="${escapeHtml(pageTitle)}" />
    <meta property="og:description" content="${escapeHtml(pageDesc)}" />
    <meta property="og:url" content="${fullCanonicalUrl}" />
    <meta property="og:image" content="${pageImage}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(pageTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(pageDesc)}" />
    <meta name="twitter:image" content="${pageImage}" />
`;

    if (appData.naverMeta) {
      let metaTag = appData.naverMeta.trim().startsWith('<meta')
        ? appData.naverMeta
        : `<meta name="naver-site-verification" content="${appData.naverMeta}" />`;
      injectedTags += `    ${metaTag}\n`;
    }

    const effectiveGoogleMeta = appData.googleMeta || 'AbaPmPf0JsC8htxeAKtBcHOzz9gSG07Sj7Lx233DmfQ';
    if (effectiveGoogleMeta) {
      let metaTag = effectiveGoogleMeta.trim().startsWith('<meta')
        ? effectiveGoogleMeta
        : `<meta name="google-site-verification" content="${effectiveGoogleMeta}" />`;
      injectedTags += `    ${metaTag}\n`;
    }

    if (jsonLdScript) {
      injectedTags += `    ${jsonLdScript}\n`;
    }

    const ssrBodyHtml = buildSsrFallbackHtml({
      section,
      subId,
      defaultSiteTitle,
      defaultSiteSubtitle,
      newsList,
      currentNewsArticle,
      appData
    });

    return { seoTags: injectedTags, ssrBodyHtml };
  }

  function formatPlainParagraphs(raw: string): string {
    if (!raw) return '';
    const stripped = raw
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[#*`>]/g, '');
    return stripped
      .split(/\n{2,}/)
      .map(p => p.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .map(p => `<p>${escapeHtml(p)}</p>`)
      .join('\n');
  }

  function buildSsrFallbackHtml(params: {
    section: string;
    subId?: string;
    defaultSiteTitle: string;
    defaultSiteSubtitle: string;
    newsList: any[];
    currentNewsArticle: any;
    appData: any;
  }) {
    const { section, defaultSiteTitle, defaultSiteSubtitle, newsList, currentNewsArticle, appData } = params;
    const headerHtml = `
      <header>
        <h1><a href="/">${escapeHtml(defaultSiteTitle)}</a></h1>
        <p>${escapeHtml(defaultSiteSubtitle)}</p>
        <nav aria-label="주요 메뉴">
          <a href="/">홈</a> |
          <a href="/letters">문자 마스터</a> |
          <a href="/greetings">필수 인사말</a> |
          <a href="/travel">여행 회화</a> |
          <a href="/daily">생활 표현</a> |
          <a href="/quiz">실력 퀴즈</a> |
          <a href="/news">일본 소식</a>
        </nav>
      </header>`;

    const footerHtml = `
      <footer>
        <nav aria-label="사이트 정보">
          <a href="/about">사이트 소개</a> |
          <a href="/privacy">개인정보처리방침</a> |
          <a href="/contact">문의하기</a>
        </nav>
        <p>${escapeHtml(appData.footerText || '© 2026 처음 만나는 일본어. 실전 일본어 학습기')}</p>
      </footer>`;

    let mainContent = '';

    if (section === 'news' && currentNewsArticle) {
      const pubDate = currentNewsArticle.createdAt ? new Date(currentNewsArticle.createdAt).toLocaleDateString('ko-KR') : '';
      mainContent = `
        <article>
          <h1>${escapeHtml(currentNewsArticle.title)}</h1>
          <time>${escapeHtml(pubDate)}</time>
          ${formatPlainParagraphs(currentNewsArticle.content || '')}
          <p><a href="/news">일본 소식 목록으로 돌아가기</a></p>
        </article>`;
    } else if (section === 'news') {
      const itemsHtml = newsList.map((post: any) => {
        const excerpt = (post.content || '').replace(/<[^>]+>/g, ' ').replace(/[#*`>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 140);
        return `<li><article><h2><a href="/news/${escapeHtml(post.id)}">${escapeHtml(post.title)}</a></h2><p>${escapeHtml(excerpt)}</p></article></li>`;
      }).join('\n');
      mainContent = `
        <section>
          <h2>일본 소식 &amp; 문화 트렌드</h2>
          <p>일본 여행 팁, 현지 생활 문화, 최신 이슈와 유용한 일본어 표현을 정리해 소개합니다.</p>
          <ul>${itemsHtml || '<li>최신 일본 소식이 곧 업데이트됩니다.</li>'}</ul>
        </section>`;
    } else if (section === 'about') {
      mainContent = `
        <article>
          <h2>사이트 소개 - 처음 만나는 일본어</h2>
          <p>처음 만나는 일본어는 일본어 입문자와 일본 여행 준비자를 위해 히라가나·가타카나 오디오 문자 학습, 상황별 필수 인사말·여행 회화·일상 표현, 그리고 일본 최신 소식을 무료로 제공하는 일본어 학습 플랫폼입니다.</p>
          <p>회원가입 없이 누구나 모든 학습 콘텐츠를 자유롭게 이용할 수 있으며, 원어민 음성(TTS)을 통해 정확한 발음을 반복 청취할 수 있습니다.</p>
        </article>`;
    } else if (section === 'privacy') {
      mainContent = `
        <article>
          <h2>개인정보처리방침</h2>
          <p>처음 만나는 일본어는 별도의 회원가입 없이 이용 가능한 무료 학습 사이트이며 개인을 직접 식별할 수 있는 민감정보를 수집하지 않습니다. 서비스 품질 개선을 위해 방문자 수, 기기 유형, 브라우저 종류 등 비식별 통계만 집계합니다.</p>
          <p>본 사이트는 Google 애드센스(Google AdSense)를 포함한 제3자 광고 서비스를 이용할 수 있으며, Google 및 파트너는 쿠키를 사용해 사용자의 이전 방문 기록을 기반으로 맞춤형 광고를 게재할 수 있습니다. 사용자는 Google 광고 설정(adssettings.google.com)에서 맞춤 광고를 해제할 수 있습니다.</p>
          <p>문의처: cariavata1@gmail.com</p>
        </article>`;
    } else if (section === 'contact') {
      mainContent = `
        <article>
          <h2>문의하기</h2>
          <p>일본어 표기·발음 오류 제보, 신규 회화 제안, 일본 소식 관련 제보 및 저작권·제휴 문의는 아래 이메일로 연락해 주세요.</p>
          <p>운영자 이메일: cariavata1@gmail.com</p>
        </article>`;
    } else if (section === 'letters') {
      mainContent = `
        <article>
          <h2>히라가나·가타카나 기본 문자 익히기</h2>
          <p>일본어의 기초 문자 체계인 히라가나(ひらがな)와 가타카나(カタカナ) 오십음도 전체를 한글 발음과 원어민 오디오로 학습할 수 있습니다.</p>
          <p>히라가나는 고유어와 문법 표현에, 가타카나는 외래어와 강조 표현에 사용됩니다. 하루 10글자씩 소리 내어 따라 읽으면 일주일 만에 일본어 메뉴판과 간판을 읽을 수 있습니다.</p>
        </article>`;
    } else if (section === 'quiz') {
      mainContent = `
        <article>
          <h2>일본어 실력 진단 시험 (초급·중급·고급 각 1,000문항)</h2>
          <p>초급(JLPT N5), 중급(JLPT N4~N3), 고급(JLPT N2~N1) 3단계 등급별로 각 1,000문항씩 총 3,000문항이 수록되어 있으며, 시험을 시작할 때마다 새로운 문제를 랜덤으로 출제합니다.</p>
          <h3>등급별 출제 구성</h3>
          <ul>
            <li><strong>초급 시험 (1,000문항 · JLPT N5):</strong> 히라가나·가타카나 문자와 발음 듣기, 일상 필수 어휘, 여행·인사 회화, 기초 조사와 형용사 활용을 점검합니다.</li>
            <li><strong>중급 시험 (1,000문항 · JLPT N4~N3):</strong> 상용 한자 읽기, 자·타동사, て형·가능형·수동형·조건형 문법과 실전 생활·직장 표현을 테스트합니다.</li>
            <li><strong>고급 시험 (1,000문항 · JLPT N2~N1):</strong> 비즈니스 존경어·겸양어, 경제·시사 뉴스 어휘, 사자성어·관용구, 고급 복합 문형을 종합 진단합니다.</li>
          </ul>
          <p>모든 문제에 힌트 보기와 정답·오답 문항 원어민 발음 듣기가 지원되며, 시험 종료 후 점수와 정답 수에 따른 맞춤 반응 및 중점 학습 가이드를 제공합니다.</p>
        </article>`;
    } else if (section === 'greetings' || section === 'travel' || section === 'daily') {
      const listKey = section === 'greetings' ? 'greetingsData' : section === 'travel' ? 'travelData' : 'dailyData';
      const titleLabel = section === 'greetings' ? '일본어 필수 인사말' : section === 'travel' ? '일본 여행 필수 회화' : '일본어 실생활 표현';
      const items = Array.isArray(appData[listKey]) ? appData[listKey].slice(0, 30) : [];
      const listHtml = items.map((it: any) => `<li><strong>${escapeHtml(it.jp)}</strong> (${escapeHtml(it.ko)}) - ${escapeHtml(it.mean)}</li>`).join('\n');
      mainContent = `
        <article>
          <h2>${titleLabel}</h2>
          <p>원어민 발음을 들으며 일본어 회화 핵심 문장을 익혀보세요.</p>
          <ul>${listHtml}</ul>
        </article>`;
    } else {
      const recentNewsHtml = newsList.slice(0, 6).map((post: any) => {
        const excerpt = (post.content || '').replace(/<[^>]+>/g, ' ').replace(/[#*`>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 120);
        return `<li><a href="/news/${escapeHtml(post.id)}">${escapeHtml(post.title)}</a> - ${escapeHtml(excerpt)}</li>`;
      }).join('\n');
      mainContent = `
        <article>
          <h2>처음 만나는 일본어, 쉽고 재미있게 시작하세요</h2>
          <p>왕초보를 위한 무료 일본어 독학 사이트입니다. 히라가나·가타카나 오십음도 발음 듣기, 일본 여행 필수 회화, 일상생활 표현, 최신 일본 소식과 문화 정보를 한곳에서 학습할 수 있습니다.</p>
          <h3>왕초보 일본어 독학 3단계 로드맵</h3>
          <ol>
            <li><strong>히라가나·가타카나 익히기:</strong> 오디오 발음을 들으며 하루 10글자씩 기본 문자를 익힙니다.</li>
            <li><strong>인사말과 여행 회화 통암기:</strong> 공항, 호텔, 식당, 쇼핑에서 바로 쓰는 실전 문장을 반복 청취합니다.</li>
            <li><strong>일본 소식으로 감각 키우기:</strong> 최신 일본 문화·생활·여행 소식을 읽으며 현지 트렌드와 어휘를 확장합니다.</li>
          </ol>
          <h3>최신 일본 소식</h3>
          <ul>${recentNewsHtml}</ul>
        </article>`;
    }

    return `<div style="max-width:960px;margin:0 auto;padding:24px;font-family:sans-serif;line-height:1.7;color:#333;">${headerHtml}<main>${mainContent}</main>${footerHtml}</div>`;
  }

  function injectSeoIntoHtml(html: string, seoTags: string, ssrBodyHtml?: string) {
    let cleanedHtml = html
      .replace(/<title>[\s\S]*?<\/title>/gi, '')
      .replace(/<meta\s+name="description"[\s\S]*?>/gi, '')
      .replace(/<meta\s+name="keywords"[\s\S]*?>/gi, '')
      .replace(/<meta\s+name="robots"[\s\S]*?>/gi, '')
      .replace(/<meta\s+name="google-adsense-account"[\s\S]*?>/gi, '')
      .replace(/<meta\s+name="google-site-verification"[\s\S]*?>/gi, '')
      .replace(/<link\s+rel="canonical"[\s\S]*?>/gi, '');

    let result = cleanedHtml.replace('</head>', `${seoTags}</head>`);
    if (ssrBodyHtml) {
      result = result.replace('<div id="root"></div>', `<div id="root">${ssrBodyHtml}</div>`);
    }
    return result;
  }

  // Serve the actual files
  app.get("/robots.txt", async (req, res) => {
    const data = await getSeoDataFromFirestore();
    const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    const host = req.headers['x-forwarded-host'] || req.get('host');
    const domain = `${protocol}://${host}`;

    res.type('text/plain');
    if (data.robotsTxt && data.robotsTxt.trim() !== '') {
      let content = data.robotsTxt;
      if (!content.includes('Sitemap:')) {
        content += `\n\nSitemap: ${domain}/sitemap.xml`;
      }
      res.send(content);
    } else {
      res.send(`User-agent: *\nAllow: /\n\nSitemap: ${domain}/sitemap.xml`);
    }
  });

  app.get("/ads.txt", async (req, res) => {
    const data = await getSeoDataFromFirestore();
    res.type('text/plain');
    res.send(data.adsTxt || 'google.com, pub-6799823492487492, DIRECT, f08c47fec0942fa0');
  });

  app.get("/sitemap.xml", async (req, res) => {
    const data = await getSeoDataFromFirestore();
    res.type('application/xml');
    
    if (data.sitemapXml && data.sitemapXml.trim() !== '' && data.sitemapXml.includes('<loc>')) {
      res.send(data.sitemapXml);
      return;
    }

    const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    const host = req.headers['x-forwarded-host'] || req.get('host');
    const domain = `${protocol}://${host}`;

    const newsList = await getAllNewsFromFirestore();
    
    let newsUrlsXml = '';
    newsList.forEach(item => {
      const dateStr = item.createdAt ? new Date(item.createdAt).toISOString() : new Date().toISOString();
      newsUrlsXml += `
  <url>
    <loc>${domain}/news/${item.id}</loc>
    <lastmod>${dateStr}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
    });

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${domain}/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${domain}/letters</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${domain}/greetings</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${domain}/travel</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${domain}/daily</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${domain}/quiz</loc>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${domain}/news</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${domain}/about</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>${domain}/privacy</loc>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${domain}/contact</loc>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>${newsUrlsXml}
</urlset>`;

    res.send(sitemap.trim());
  });

  app.get("/rss.xml", async (req, res) => {
    const data = await getSeoDataFromFirestore();
    const appData = await getAppDataFromFirestore();
    res.type('application/xml');
    
    if (data.rssXml && data.rssXml.trim() !== '' && data.rssXml.includes('<item>')) {
      res.send(data.rssXml);
      return;
    }

    const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    const host = req.headers['x-forwarded-host'] || req.get('host');
    const domain = `${protocol}://${host}`;
    const title = appData.siteTitle || '처음 만나는 일본어 🌸';
    const description = appData.siteSubtitle || '왕초보를 위한 가장 쉽고 재미있는 일본어 공부 놀이터';

    const newsList = await getAllNewsFromFirestore();

    let itemsXml = `
    <item>
      <title><![CDATA[${title} - 홈]]></title>
      <link>${domain}/</link>
      <description><![CDATA[${description}]]></description>
      <guid>${domain}/</guid>
    </item>
    <item>
      <title><![CDATA[글자 익히기 (히라가나/가타카나)]]></title>
      <link>${domain}/letters</link>
      <description><![CDATA[히라가나와 가타카나를 오디오 발음과 함께 쉽게 암기해보세요.]]></description>
      <guid>${domain}/letters</guid>
    </item>
    <item>
      <title><![CDATA[기본 인사말]]></title>
      <link>${domain}/greetings</link>
      <description><![CDATA[일본어의 기본인 필수 인사말 100선과 오디오 발음.]]></description>
      <guid>${domain}/greetings</guid>
    </item>
    <item>
      <title><![CDATA[여행 회화]]></title>
      <link>${domain}/travel</link>
      <description><![CDATA[공항, 호텔, 식당, 쇼핑 등 일본 여행 필수 회화 가이드.]]></description>
      <guid>${domain}/travel</guid>
    </item>
    <item>
      <title><![CDATA[일상 회화]]></title>
      <link>${domain}/daily</link>
      <description><![CDATA[일상 생활에서 자주 쓰이는 유용한 일본어 회화 표현.]]></description>
      <guid>${domain}/daily</guid>
    </item>
    <item>
      <title><![CDATA[일본 소식 & 트렌드]]></title>
      <link>${domain}/news</link>
      <description><![CDATA[가장 빠른 실시간 일본 소식과 문화 트렌드 정보.]]></description>
      <guid>${domain}/news</guid>
    </item>`;

    newsList.forEach(item => {
      const itemTitle = item.title ? item.title.replace(/]]>/g, ']]&gt;') : '일본 소식';
      const itemContent = item.content ? item.content.replace(/[#*`>]/g, '').slice(0, 300) : '';
      const pubDate = item.createdAt ? new Date(item.createdAt).toUTCString() : new Date().toUTCString();
      itemsXml += `
    <item>
      <title><![CDATA[${itemTitle}]]></title>
      <link>${domain}/news/${item.id}</link>
      <description><![CDATA[${itemContent}]]></description>
      <pubDate>${pubDate}</pubDate>
      <guid isPermaLink="true">${domain}/news/${item.id}</guid>
    </item>`;
    });

    const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title><![CDATA[${title}]]></title>
    <link>${domain}/</link>
    <description><![CDATA[${description}]]></description>
    <language>ko-KR</language>
    ${itemsXml}
  </channel>
</rss>`;

    res.send(rss.trim());
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "custom",
    });
    app.use(vite.middlewares);
    
    app.use('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        let template = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        
        const { seoTags, ssrBodyHtml } = await generateSeoTags(req, url);
        template = injectSeoIntoHtml(template, seoTags, ssrBodyHtml);

        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch(e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });

  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, { index: false }));
    app.get('*', async (req, res) => {
      try {
        let html = fs.readFileSync(path.join(distPath, 'index.html'), 'utf-8');
        
        const { seoTags, ssrBodyHtml } = await generateSeoTags(req, req.originalUrl);
        html = injectSeoIntoHtml(html, seoTags, ssrBodyHtml);

        res.status(200).set({ 'Content-Type': 'text/html' }).send(html);
      } catch(e) {
        res.status(500).end('Error loading index.html');
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
