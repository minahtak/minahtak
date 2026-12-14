import { ArrowRight } from 'lucide-react';
import type {
  AppSection,
  SiteProfile,
  TravelLog,
} from '../types';
import {
  BrushHighlight,
  ClickMeStarburst,
  DoodleArrow,
  MaskingTape,
  SquiggleUnderline,
} from './Doodles';
import { SafeImage } from './SafeImage';
import { WorldPinMap } from './WorldPinMap';

interface HomeViewProps {
  profile: SiteProfile;
  travelLogs: TravelLog[];
  onNavigate: (section: AppSection) => void;
  onSelectTravel: (log: TravelLog) => void;
}

const LEGACY_HEADLINE = '다녀온 나라들 기록하고, 내 멋대로 채우는 공간';
const LEGACY_SUBHEADLINE =
  '히브리대 경제·경영학과 1학년. 여행 가서 찍은 사진이랑 일기, 이것저것 해본 이력들, 재밌게 본 책·영화 모아두는 개인 홈페이지.';
const NEXT_SUBHEADLINE =
  '히브리대학교에서 경제학과 경영학을 전공하고 있습니다.\n여행 사진과 일기, 그동안 만든 프로젝트와 책·영화 감상을 기록합니다.';

export function HomeView({
  profile,
  travelLogs,
  onNavigate,
  onSelectTravel,
}: HomeViewProps) {
  const uniqueCountries = new Set(travelLogs.map((l) => l.countryKo || l.country));
  const collageTravels = travelLogs.slice(0, 3);

  const customTagline =
    profile.headline &&
    profile.headline !== '미나의 다이어리' &&
    profile.headline !== LEGACY_HEADLINE &&
    profile.headline !== 'Notes on places, projects, books, and films'
      ? profile.headline
      : null;

  const displaySubcopy =
    !profile.subheadline || profile.subheadline === LEGACY_SUBHEADLINE
      ? NEXT_SUBHEADLINE
      : profile.subheadline;

  return (
    <div className="space-y-16 sm:space-y-24 pb-28 sm:pb-36">
      {/* mmm.page-inspired Digital Paper Hero Collage */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-10 sm:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left: MemomentKkukkkuk Display Title + Clean Pretendard Intro + Chunky Buttons */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 text-sm font-medium text-[#3A3D42]">
              <ClickMeStarburst label="HELLO!" />
              <span className="font-semibold text-[#111111]">{profile.ownerName}</span>
              <span aria-hidden="true">·</span>
              <span>{profile.university}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#111111]">Developer</span>
            </div>

            <div className="space-y-3">
              <div className="relative inline-block">
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] tracking-tight text-[#111111] leading-[1.18] text-balance">
                  <BrushHighlight tone="peach" className="mr-2">
                    미나의
                  </BrushHighlight>
                  <span className="inline-block relative">
                    다이어리
                    <SquiggleUnderline className="mt-1" />
                  </span>
                </h1>
              </div>
              {customTagline && (
                <p className="text-lg sm:text-xl font-bold text-[#111111] pt-2 leading-snug text-balance">
                  {customTagline}
                </p>
              )}
            </div>

            <p className="text-base sm:text-[17px] text-[#4B5058] leading-relaxed max-w-xl whitespace-pre-line">
              {displaySubcopy}
            </p>

            {/* mmm.page-inspired Chunky Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('travel')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-bold text-white accent-bg accent-bg-hover border-2 border-[#111111] rounded-xl shadow-[4px_4px_0_#111111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_#111111] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>여행 지도 &amp; 일기 →</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('career')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-bold text-[#111111] bg-[#6EE7B7] hover:bg-[#34D399] border-2 border-[#111111] rounded-xl shadow-[4px_4px_0_#111111] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_#111111] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>이력 보기 →</span>
              </button>
            </div>
          </div>

          {/* Right: Tilted Polaroid Scrapbook Collage (Handwritten Diary Captions ONLY) */}
          <div className="lg:col-span-5 relative py-4">
            <div className="grid grid-cols-2 gap-4 sm:gap-5 items-center">
              <div
                onClick={() => collageTravels[0] && onSelectTravel(collageTravels[0])}
                className="relative bg-white p-2.5 pb-5 border-2 border-[#111111] rounded-xl shadow-[5px_5px_0_#111111] -rotate-2 hover:rotate-0 transition-transform cursor-pointer"
              >
                <MaskingTape className="mx-auto -mt-5 mb-1.5" />
                <div className="aspect-[4/3] overflow-hidden rounded-md border border-[#111111]/20">
                  <SafeImage
                    src="/src/assets/images/hero_jerusalem_terrace_1797186981801.jpg"
                    alt="예루살렘 아치와 여행 노트"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="font-diary mt-2 text-lg sm:text-xl text-[#111111] truncate leading-tight">
                  Jerusalem · 학교 생활
                </p>
              </div>

              <div className="space-y-4">
                {collageTravels[1] && (
                  <div
                    onClick={() => onSelectTravel(collageTravels[1])}
                    className="relative bg-white p-2 pb-3.5 border-2 border-[#111111] rounded-xl shadow-[4px_4px_0_#111111] rotate-2 hover:rotate-0 transition-transform cursor-pointer"
                  >
                    <div className="aspect-[4/3] overflow-hidden rounded-md">
                      <SafeImage
                        src={collageTravels[1].coverImage}
                        alt={collageTravels[1].countryKo}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="font-diary mt-1.5 text-base text-[#111111] truncate leading-tight">
                      {collageTravels[1].countryKo} · {collageTravels[1].city}
                    </p>
                  </div>
                )}

                {collageTravels[2] && (
                  <div
                    onClick={() => onSelectTravel(collageTravels[2])}
                    className="relative bg-[#FEF9C3] p-2 pb-3.5 border-2 border-[#111111] rounded-xl shadow-[4px_4px_0_#111111] -rotate-1 hover:rotate-0 transition-transform cursor-pointer"
                  >
                    <div className="aspect-[4/3] overflow-hidden rounded-md">
                      <SafeImage
                        src={collageTravels[2].coverImage}
                        alt={collageTravels[2].countryKo}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="font-diary mt-1.5 text-base text-[#111111] truncate leading-tight">
                      {collageTravels[2].countryKo} · {collageTravels[2].city}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive World Map Section Right on Main Page */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-2xl sm:text-3xl text-[#111111]">
                <BrushHighlight tone="yellow">다녀온 나라들 지도</BrushHighlight>
              </h2>
              <DoodleArrow className="w-10 h-7 hidden sm:block" />
            </div>
            <p className="text-sm sm:text-base text-[#4B5058]">
              지금까지 <span className="font-mono-tabular font-bold text-[#111111]">{uniqueCountries.size}개국</span> 기록이 올라와 있어요. 지도 위 핀을 누르면 사진이랑 일기를 바로 읽을 수 있습니다.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('travel')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111111] hover:accent-text underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <span>전체 여행 글 목록 보기</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <WorldPinMap logs={travelLogs} onSelectLog={onSelectTravel} />
      </section>
    </div>
  );
}
