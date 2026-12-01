import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, ShieldCheck, Mail, Sparkles, CheckCircle2, Globe } from 'lucide-react';

interface PolicySectionProps {
  type: 'about' | 'privacy' | 'contact';
  onNavigate: (tab: string) => void;
}

export function PolicySection({ type, onNavigate }: PolicySectionProps) {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, tab: string) => {
    e.preventDefault();
    onNavigate(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (type === 'about') {
    return (
      <motion.article
        key="about"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        className="space-y-8 text-gray-700 leading-relaxed"
      >
        <header className="border-b border-pink-100 pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-50 text-[#FF6B6B] text-xs font-bold mb-3">
            <Sparkles size={14} />
            <span>사이트 소개</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 mb-3">
            처음 만나는 일본어 🌸
          </h1>
          <p className="text-sm md:text-base text-gray-600">
            일본어를 처음 시작하는 입문자와 일본 여행을 준비하는 분들을 위해, 복잡한 문법 용어 대신 꼭 필요한 문자·실전 회화·현지 최신 소식을 누구나 무료로 쉽고 재미있게 익힐 수 있도록 만든 일본어 학습 플랫폼입니다.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-lg md:text-xl font-extrabold text-gray-900 flex items-center gap-2">
            <BookOpen size={20} className="text-[#FF6B6B]" />
            제공하는 주요 학습 콘텐츠
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#FFF8F9] border border-pink-100">
              <h3 className="font-bold text-gray-900 mb-1.5">1. 히라가나·가타카나 오디오 문자 학습</h3>
              <p className="text-sm text-gray-600">
                일본어 오십음도 전체를 한글 발음 표기와 원어민 음성(TTS)으로 반복 청취하며 기초 문자를 자연스럽게 암기할 수 있습니다.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#F4FBF9] border border-teal-100">
              <h3 className="font-bold text-gray-900 mb-1.5">2. 상황별 실전 회화 (인사·여행·생활)</h3>
              <p className="text-sm text-gray-600">
                공항, 호텔, 식당, 쇼핑, 길 묻기 등 실제 일본 여행과 일상 대화에서 바로 써먹을 수 있는 핵심 문장을 발음과 함께 제공합니다.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#FFFDF5] border border-amber-100 md:col-span-2">
              <h3 className="font-bold text-gray-900 mb-1.5">3. 일본 최신 소식 & 문화 트렌드</h3>
              <p className="text-sm text-gray-600">
                언어는 문화와 함께 배울 때 가장 오래 기억됩니다. 일본 여행 팁, 현지 생활 문화, 최신 이슈와 관련 일본어 표현을 꾸준히 정리해 공유합니다.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg md:text-xl font-extrabold text-gray-900 flex items-center gap-2">
            <CheckCircle2 size={20} className="text-[#4ECDC4]" />
            운영 원칙
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-sm md:text-base text-gray-600">
            <li>초보자 눈높이에 맞춘 정확한 발음 안내와 검증된 예문을 제공합니다.</li>
            <li>회원가입이나 결제 없이 모든 학습 콘텐츠를 무료로 이용할 수 있습니다.</li>
            <li>사용자 피드백을 반영해 오탈자 수정 및 신규 회화·일본 소식 콘텐츠를 지속적으로 업데이트합니다.</li>
          </ul>
        </section>

        <div className="pt-4 border-t border-gray-100 flex flex-wrap gap-3 text-sm">
          <a
            href="/letters"
            onClick={(e) => handleLinkClick(e, 'letters')}
            className="px-4 py-2 rounded-xl bg-[#FF6B6B] text-white font-bold hover:bg-[#ff5252] transition-colors"
          >
            히라가나·가타카나 학습하기
          </a>
          <a
            href="/news"
            onClick={(e) => handleLinkClick(e, 'news')}
            className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200 transition-colors"
          >
            일본 소식 보러가기
          </a>
          <a
            href="/contact"
            onClick={(e) => handleLinkClick(e, 'contact')}
            className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200 transition-colors"
          >
            운영자 문의하기
          </a>
        </div>
      </motion.article>
    );
  }

  if (type === 'privacy') {
    return (
      <motion.article
        key="privacy"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        className="space-y-6 text-gray-700 leading-relaxed text-sm md:text-base"
      >
        <header className="border-b border-pink-100 pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold mb-3">
            <ShieldCheck size={14} />
            <span>Privacy Policy</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 mb-2">
            개인정보처리방침
          </h1>
          <p className="text-xs md:text-sm text-gray-500">
            시행일자: 2026년 1월 1일 | 사이트명: 처음 만나는 일본어
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-lg font-extrabold text-gray-900">1. 개인정보의 수집 및 이용 목적</h2>
          <p>
            ‘처음 만나는 일본어’(이하 “본 사이트”)는 별도의 회원가입 없이 누구나 이용할 수 있는 무료 일본어 학습 웹 서비스입니다. 본 사이트는 이름, 주민등록번호, 전화번호 등 개인을 직접 식별할 수 있는 민감정보를 수집하지 않습니다. 다만 서비스 품질 향상과 접속 환경 분석을 위해 방문자 수, 접속 기기 유형(PC/모바일), 브라우저 종류, 유입 경로 등 비식별 통계 정보만 익명으로 집계합니다.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-extrabold text-gray-900">2. 쿠키(Cookie) 및 제3자 광고(Google AdSense) 안내</h2>
          <p>
            본 사이트는 무료 서비스 운영 및 콘텐츠 유지를 위해 Google 애드센스(Google AdSense)를 포함한 제3자 광고 서비스를 이용할 수 있습니다.
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-gray-600">
            <li>
              Google을 비롯한 제3자 공급업체는 쿠키를 사용하여 사용자의 본 사이트 및 다른 웹사이트 과거 방문 기록을 기반으로 맞춤형 광고를 게재할 수 있습니다.
            </li>
            <li>
              Google의 광고 쿠키 사용으로 Google 및 파트너는 사용자의 본 사이트 방문 및 기타 인터넷 사이트 방문 기록을 바탕으로 사용자에게 적합한 광고를 제공할 수 있습니다.
            </li>
            <li>
              사용자는{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 underline hover:text-indigo-800"
              >
                Google 광고 설정(adssettings.google.com)
              </a>
              에서 언제든지 맞춤 광고를 해제할 수 있으며,{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 underline hover:text-indigo-800"
              >
                www.aboutads.info
              </a>
              를 방문하여 제3자 공급업체의 맞춤 광고용 쿠키 사용을 거부할 수 있습니다.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-extrabold text-gray-900">3. 로컬 스토리지(Local Storage) 사용</h2>
          <p>
            본 사이트는 빠른 화면 로딩과 학습 환경 유지를 위해 사용자의 브라우저 내 로컬 스토리지를 활용할 수 있습니다. 저장된 데이터는 사용자의 브라우저에만 보관되며 브라우저 설정에서 언제든 삭제할 수 있습니다.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-extrabold text-gray-900">4. 외부 링크 및 저작권</h2>
          <p>
            본 사이트에 포함된 외부 웹사이트 링크로 이동한 경우, 해당 외부 사이트의 개인정보처리방침이 적용되므로 본 사이트는 외부 사이트의 개인정보 관리에 대해 책임을 지지 않습니다. 본 사이트가 직접 작성한 학습 자료 및 게시글의 무단 복제·배포를 금지합니다.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-extrabold text-gray-900">5. 개인정보 보호 문의처</h2>
          <p>
            개인정보처리방침 또는 사이트 이용과 관련한 문의사항은 아래 연락처로 문의해 주시면 신속하게 확인 후 안내해 드리겠습니다.
          </p>
          <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-sm">
            <p><strong>운영자 이메일:</strong> cariavata1@gmail.com</p>
            <p className="mt-1">
              <a
                href="/contact"
                onClick={(e) => handleLinkClick(e, 'contact')}
                className="text-indigo-600 font-bold hover:underline"
              >
                문의하기 페이지로 이동 →
              </a>
            </p>
          </div>
        </section>
      </motion.article>
    );
  }

  return (
    <motion.article
      key="contact"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-6 text-gray-700 leading-relaxed"
    >
      <header className="border-b border-pink-100 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-teal-600 text-xs font-bold mb-3">
          <Mail size={14} />
          <span>Contact</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 mb-2">
          문의하기
        </h1>
        <p className="text-sm md:text-base text-gray-600">
          ‘처음 만나는 일본어’를 이용해 주셔서 감사합니다. 학습 콘텐츠 오류 제보, 추가되었으면 하는 일본어 표현 제안, 저작권 및 제휴 문의는 아래 이메일로 편하게 보내주세요.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 rounded-2xl bg-[#FFF8F9] border border-pink-100 space-y-2">
          <div className="flex items-center gap-2 text-[#FF6B6B] font-extrabold text-base">
            <Mail size={18} />
            <span>이메일 문의</span>
          </div>
          <p className="text-sm text-gray-600">가장 빠르고 정확하게 답변을 받으실 수 있습니다.</p>
          <a
            href="mailto:cariavata1@gmail.com"
            className="inline-block mt-2 text-base font-black text-gray-900 underline decoration-[#FF9B9B] decoration-2 underline-offset-4 hover:text-[#FF6B6B]"
          >
            cariavata1@gmail.com
          </a>
          <p className="text-xs text-gray-400 pt-1">평일 기준 1~2일 이내 답변드립니다.</p>
        </div>

        <div className="p-6 rounded-2xl bg-[#F4FBF9] border border-teal-100 space-y-2">
          <div className="flex items-center gap-2 text-teal-600 font-extrabold text-base">
            <Globe size={18} />
            <span>이런 내용을 보내주실 수 있어요</span>
          </div>
          <ul className="list-disc pl-5 text-sm text-gray-600 space-y-1">
            <li>일본어 표기·발음·번역 오탈자 수정 요청</li>
            <li>여행 회화 및 생활 표현 신규 문장 제안</li>
            <li>일본 소식 게시판 관련 제보 및 정정 요청</li>
            <li>저작권 및 기타 사이트 운영 관련 문의</li>
          </ul>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-100 flex flex-wrap gap-3 text-sm">
        <a
          href="/about"
          onClick={(e) => handleLinkClick(e, 'about')}
          className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200 transition-colors"
        >
          사이트 소개 보기
        </a>
        <a
          href="/privacy"
          onClick={(e) => handleLinkClick(e, 'privacy')}
          className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200 transition-colors"
        >
          개인정보처리방침 보기
        </a>
      </div>
    </motion.article>
  );
}
