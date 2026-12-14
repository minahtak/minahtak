import { ArrowLeft, BookOpen, Briefcase, Compass } from 'lucide-react';
import { useState } from 'react';
import {
  saveCareerEntry,
  saveCultureItem,
  saveTravelLog,
} from '../services/firestoreService';
import type {
  AppSection,
  CareerCategory,
  Continent,
  CreateCategory,
  CultureType,
} from '../types';
import { BrushHighlight } from './Doodles';
import { GalleryUploadField, PhotoUploadField } from './PhotoUploadField';

interface CreatePostViewProps {
  initialCategory?: CreateCategory;
  isAdmin: boolean;
  onSuccessNavigate: (target: AppSection) => void;
  onRefresh: () => Promise<void>;
  onCancel: () => void;
}

const CONTINENTS: { value: Continent; label: string }[] = [
  { value: 'Middle East', label: '중동 (Middle East)' },
  { value: 'Europe', label: '유럽 (Europe)' },
  { value: 'Asia', label: '아시아 (Asia)' },
  { value: 'Americas', label: '아메리카 (Americas)' },
  { value: 'Oceania', label: '오세아니아 (Oceania)' },
  { value: 'Africa', label: '아프리카 (Africa)' },
];

const CAREER_CATEGORIES: { value: CareerCategory; label: string }[] = [
  { value: 'project', label: '웹사이트 · 프로젝트 (포트폴리오)' },
  { value: 'education', label: '학교 · 전공' },
  { value: 'leadership', label: '한인회 · 학생회 임원' },
  { value: 'youtube', label: '유튜브 활동' },
  { value: 'work', label: '아르바이트 · 실무' },
];

export function CreatePostView({
  initialCategory = 'travel',
  isAdmin,
  onSuccessNavigate,
  onRefresh,
  onCancel,
}: CreatePostViewProps) {
  const [category, setCategory] = useState<CreateCategory>(initialCategory);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [travelForm, setTravelForm] = useState({
    countryKo: '',
    country: '',
    city: '',
    continent: 'Europe' as Continent,
    visitedAt: '2026-12',
    moodTag: '',
    title: '',
    excerpt: '',
    content: '',
    coverImage: '',
    galleryImages: [] as string[],
    published: true,
  });

  const [careerForm, setCareerForm] = useState({
    category: 'project' as CareerCategory,
    title: '',
    organization: '',
    role: '',
    period: '2026',
    metric: '',
    summary: '',
    details: '',
    linkUrl: '',
    coverImage: '',
    sortOrder: 10,
    published: true,
  });

  const [cultureForm, setCultureForm] = useState({
    type: 'book' as CultureType,
    title: '',
    creator: '',
    releaseYear: '2026',
    genre: '',
    rating: 4.5,
    quote: '',
    review: '',
    consumedAt: '2026-12',
    coverImage: '',
    published: true,
  });

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <p className="font-display text-2xl text-[#111111]">
          관리자 로그인 후 글을 등록할 수 있어요
        </p>
        <p className="text-sm sm:text-base text-[#52565E]">
          화면 맨 아래의 관리자 로그인 버튼으로 먼저 로그인해 주세요.
        </p>
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 text-sm bg-white border-2 border-[#111111] rounded-xl shadow-[3px_3px_0_#111111] cursor-pointer"
        >
          돌아가기
        </button>
      </div>
    );
  }

  const handleSubmitTravel = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      const galleryImages = travelForm.galleryImages.slice(0, 6);
      await saveTravelLog({
        id: 'new',
        isNew: true,
        country: travelForm.country,
        countryKo: travelForm.countryKo,
        city: travelForm.city,
        continent: travelForm.continent,
        title: travelForm.title,
        excerpt: travelForm.excerpt,
        content: travelForm.content,
        visitedAt: travelForm.visitedAt,
        moodTag: travelForm.moodTag,
        coverImage: travelForm.coverImage,
        galleryImages,
        featured: true,
        published: travelForm.published,
      });
      await onRefresh();
      onSuccessNavigate('travel');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '등록 중 오류가 발생했습니다.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitCareer = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      await saveCareerEntry({
        id: 'new',
        isNew: true,
        ...careerForm,
      });
      await onRefresh();
      onSuccessNavigate('career');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '등록 중 오류가 발생했습니다.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitCulture = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      await saveCultureItem({
        id: 'new',
        isNew: true,
        ...cultureForm,
        featured: true,
      });
      await onRefresh();
      onSuccessNavigate('culture');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '등록 중 오류가 발생했습니다.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-[880px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl text-[#111111]">
            <BrushHighlight tone="mint">새 글 등록하기</BrushHighlight>
          </h1>
          <p className="text-sm sm:text-base text-[#52565E]">
            올리고 싶은 카테고리를 고르고 작성하면 바로 홈페이지에 반영돼요.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm bg-white border-2 border-[#111111] rounded-xl shadow-[2px_2px_0_#111111] hover:bg-[#FEF08A] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>뒤로 가기</span>
        </button>
      </div>

      {/* Category Switcher */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setCategory('travel')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm rounded-xl border-2 border-[#111111] cursor-pointer transition-colors ${
            category === 'travel'
              ? 'accent-bg text-white shadow-[3px_3px_0_#111111]'
              : 'bg-white text-[#111111] hover:bg-[#FEF9C3]'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>여행 기록 등록</span>
        </button>
        <button
          type="button"
          onClick={() => setCategory('career')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm rounded-xl border-2 border-[#111111] cursor-pointer transition-colors ${
            category === 'career'
              ? 'accent-bg text-white shadow-[3px_3px_0_#111111]'
              : 'bg-white text-[#111111] hover:bg-[#FEF9C3]'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>이력 · 포트폴리오 등록</span>
        </button>
        <button
          type="button"
          onClick={() => setCategory('culture')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm rounded-xl border-2 border-[#111111] cursor-pointer transition-colors ${
            category === 'culture'
              ? 'accent-bg text-white shadow-[3px_3px_0_#111111]'
              : 'bg-white text-[#111111] hover:bg-[#FEF9C3]'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>책 · 영화 등록</span>
        </button>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border-2 border-rose-400 text-rose-900 rounded-xl px-4 py-3 text-sm">
          {errorMsg}
        </div>
      )}

      {/* TRAVEL CREATE FORM */}
      {category === 'travel' && (
        <form
          onSubmit={handleSubmitTravel}
          className="bg-white border-2 border-[#111111] rounded-2xl p-6 sm:p-8 shadow-[5px_5px_0_#111111] space-y-5"
        >
          <p className="text-sm text-[#52565E]">
            국가명(예: 프랑스, 스페인, 태국)을 적으면 세계 지도 위에도 핀이 자동으로 찍힙니다.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">국가명 (한국어)</span>
              <input
                required
                maxLength={80}
                value={travelForm.countryKo}
                onChange={(e) =>
                  setTravelForm((f) => ({ ...f, countryKo: e.target.value }))
                }
                placeholder="예: 스페인"
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">국가명 (영문)</span>
              <input
                required
                maxLength={80}
                value={travelForm.country}
                onChange={(e) =>
                  setTravelForm((f) => ({ ...f, country: e.target.value }))
                }
                placeholder="예: Spain"
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">도시</span>
              <input
                required
                maxLength={100}
                value={travelForm.city}
                onChange={(e) =>
                  setTravelForm((f) => ({ ...f, city: e.target.value }))
                }
                placeholder="예: 바르셀로나"
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">대륙</span>
              <select
                value={travelForm.continent}
                onChange={(e) =>
                  setTravelForm((f) => ({
                    ...f,
                    continent: e.target.value as Continent,
                  }))
                }
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              >
                {CONTINENTS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">다녀온 날짜</span>
              <input
                required
                maxLength={32}
                value={travelForm.visitedAt}
                onChange={(e) =>
                  setTravelForm((f) => ({ ...f, visitedAt: e.target.value }))
                }
                placeholder="2026-12"
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-sm text-[#111111]">키워드 (선택)</span>
              <input
                maxLength={60}
                value={travelForm.moodTag}
                onChange={(e) =>
                  setTravelForm((f) => ({ ...f, moodTag: e.target.value }))
                }
                placeholder="예: 맛집 투어 · 당일치기"
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-sm text-[#111111]">제목</span>
            <input
              required
              maxLength={160}
              value={travelForm.title}
              onChange={(e) =>
                setTravelForm((f) => ({ ...f, title: e.target.value }))
              }
              placeholder="글 제목을 적어주세요"
              className="w-full px-3.5 py-2.5 text-base border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm text-[#111111]">짧은 요약</span>
            <input
              required
              maxLength={400}
              value={travelForm.excerpt}
              onChange={(e) =>
                setTravelForm((f) => ({ ...f, excerpt: e.target.value }))
              }
              placeholder="목록에서 보일 한두 줄 소개"
              className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
            />
          </label>

          <PhotoUploadField
            label="대표 사진"
            value={travelForm.coverImage}
            onChange={(nextUrl) =>
              setTravelForm((f) => ({ ...f, coverImage: nextUrl }))
            }
          />

          <GalleryUploadField
            label="추가 사진 (최대 6장)"
            values={travelForm.galleryImages}
            onChange={(nextList) =>
              setTravelForm((f) => ({ ...f, galleryImages: nextList }))
            }
          />

          <label className="block space-y-1">
            <span className="text-sm text-[#111111]">일기 본문</span>
            <textarea
              required
              rows={8}
              maxLength={10000}
              value={travelForm.content}
              onChange={(e) =>
                setTravelForm((f) => ({ ...f, content: e.target.value }))
              }
              placeholder="여행하면서 있었던 일, 느낌, 사진 이야기를 편하게 적어주세요."
              className="w-full px-3.5 py-2.5 text-lg font-diary border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] leading-relaxed outline-none"
            />
          </label>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={travelForm.published}
                onChange={(e) =>
                  setTravelForm((f) => ({ ...f, published: e.target.checked }))
                }
                className="w-4 h-4"
              />
              <span>바로 공개하기</span>
            </label>
            <button
              type="submit"
              disabled={busy}
              className="px-6 py-2.5 text-sm font-bold text-white accent-bg accent-bg-hover border-2 border-[#111111] rounded-xl shadow-[3px_3px_0_#111111] cursor-pointer disabled:opacity-50"
            >
              {busy ? '등록 중...' : '여행 글 등록하기'}
            </button>
          </div>
        </form>
      )}

      {/* CAREER CREATE FORM */}
      {category === 'career' && (
        <form
          onSubmit={handleSubmitCareer}
          className="bg-white border-2 border-[#111111] rounded-2xl p-6 sm:p-8 shadow-[5px_5px_0_#111111] space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">분류</span>
              <select
                value={careerForm.category}
                onChange={(e) =>
                  setCareerForm((f) => ({
                    ...f,
                    category: e.target.value as CareerCategory,
                  }))
                }
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              >
                {CAREER_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">기간</span>
              <input
                required
                maxLength={60}
                value={careerForm.period}
                onChange={(e) =>
                  setCareerForm((f) => ({ ...f, period: e.target.value }))
                }
                placeholder="예: 2025 — 현재"
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">핵심 수치/키워드</span>
              <input
                maxLength={80}
                value={careerForm.metric}
                onChange={(e) =>
                  setCareerForm((f) => ({ ...f, metric: e.target.value }))
                }
                placeholder="예: 200만+ 조회수"
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-sm text-[#111111]">제목</span>
              <input
                required
                maxLength={160}
                value={careerForm.title}
                onChange={(e) =>
                  setCareerForm((f) => ({ ...f, title: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 text-base border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">표시 순서</span>
              <input
                type="number"
                min={0}
                max={9999}
                value={careerForm.sortOrder}
                onChange={(e) =>
                  setCareerForm((f) => ({ ...f, sortOrder: Number(e.target.value) }))
                }
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">소속 / 단체</span>
              <input
                required
                maxLength={140}
                value={careerForm.organization}
                onChange={(e) =>
                  setCareerForm((f) => ({ ...f, organization: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">역할</span>
              <input
                required
                maxLength={120}
                value={careerForm.role}
                onChange={(e) =>
                  setCareerForm((f) => ({ ...f, role: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-sm text-[#111111]">한 줄 요약</span>
            <input
              required
              maxLength={400}
              value={careerForm.summary}
              onChange={(e) =>
                setCareerForm((f) => ({ ...f, summary: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm text-[#111111]">자세한 내용</span>
            <textarea
              rows={5}
              maxLength={4000}
              value={careerForm.details}
              onChange={(e) =>
                setCareerForm((f) => ({ ...f, details: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] leading-relaxed outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm text-[#111111]">관련 링크 (선택)</span>
            <input
              maxLength={500}
              value={careerForm.linkUrl}
              onChange={(e) =>
                setCareerForm((f) => ({ ...f, linkUrl: e.target.value }))
              }
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
            />
          </label>

          <PhotoUploadField
            label="대표 사진 (포트폴리오용, 선택)"
            value={careerForm.coverImage}
            onChange={(nextUrl) =>
              setCareerForm((f) => ({ ...f, coverImage: nextUrl }))
            }
          />

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={careerForm.published}
                onChange={(e) =>
                  setCareerForm((f) => ({ ...f, published: e.target.checked }))
                }
                className="w-4 h-4"
              />
              <span>바로 공개하기</span>
            </label>
            <button
              type="submit"
              disabled={busy}
              className="px-6 py-2.5 text-sm font-bold text-white accent-bg accent-bg-hover border-2 border-[#111111] rounded-xl shadow-[3px_3px_0_#111111] cursor-pointer disabled:opacity-50"
            >
              {busy ? '등록 중...' : '이력 등록하기'}
            </button>
          </div>
        </form>
      )}

      {/* CULTURE CREATE FORM */}
      {category === 'culture' && (
        <form
          onSubmit={handleSubmitCulture}
          className="bg-white border-2 border-[#111111] rounded-2xl p-6 sm:p-8 shadow-[5px_5px_0_#111111] space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">구분</span>
              <select
                value={cultureForm.type}
                onChange={(e) =>
                  setCultureForm((f) => ({
                    ...f,
                    type: e.target.value as CultureType,
                  }))
                }
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              >
                <option value="book">책</option>
                <option value="movie">영화</option>
              </select>
            </label>
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-sm text-[#111111]">제목</span>
              <input
                required
                maxLength={160}
                value={cultureForm.title}
                onChange={(e) =>
                  setCultureForm((f) => ({ ...f, title: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 text-base border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">별점 (1~5)</span>
              <input
                type="number"
                step="0.1"
                min={1}
                max={5}
                required
                value={cultureForm.rating}
                onChange={(e) =>
                  setCultureForm((f) => ({ ...f, rating: Number(e.target.value) }))
                }
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">저자 / 감독</span>
              <input
                required
                maxLength={120}
                value={cultureForm.creator}
                onChange={(e) =>
                  setCultureForm((f) => ({ ...f, creator: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">장르</span>
              <input
                required
                maxLength={60}
                value={cultureForm.genre}
                onChange={(e) =>
                  setCultureForm((f) => ({ ...f, genre: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">출간/개봉 연도</span>
              <input
                required
                maxLength={16}
                value={cultureForm.releaseYear}
                onChange={(e) =>
                  setCultureForm((f) => ({ ...f, releaseYear: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm text-[#111111]">감상 날짜</span>
              <input
                required
                maxLength={32}
                value={cultureForm.consumedAt}
                onChange={(e) =>
                  setCultureForm((f) => ({ ...f, consumedAt: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
              />
            </label>
          </div>

          <PhotoUploadField
            label="표지 · 포스터 사진 (선택)"
            value={cultureForm.coverImage}
            onChange={(nextUrl) =>
              setCultureForm((f) => ({ ...f, coverImage: nextUrl }))
            }
          />

          <label className="block space-y-1">
            <span className="text-sm text-[#111111]">기억에 남은 한 줄</span>
            <input
              maxLength={300}
              value={cultureForm.quote}
              onChange={(e) =>
                setCultureForm((f) => ({ ...f, quote: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm text-[#111111]">감상 메모</span>
            <textarea
              required
              rows={6}
              maxLength={5000}
              value={cultureForm.review}
              onChange={(e) =>
                setCultureForm((f) => ({ ...f, review: e.target.value }))
              }
              className="w-full px-3.5 py-2.5 text-sm border-2 border-[#111111]/30 focus:border-[#111111] rounded-lg bg-[#FFFDF7] leading-relaxed outline-none"
            />
          </label>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={cultureForm.published}
                onChange={(e) =>
                  setCultureForm((f) => ({ ...f, published: e.target.checked }))
                }
                className="w-4 h-4"
              />
              <span>바로 공개하기</span>
            </label>
            <button
              type="submit"
              disabled={busy}
              className="px-6 py-2.5 text-sm font-bold text-white accent-bg accent-bg-hover border-2 border-[#111111] rounded-xl shadow-[3px_3px_0_#111111] cursor-pointer disabled:opacity-50"
            >
              {busy ? '등록 중...' : '책 · 영화 등록하기'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
