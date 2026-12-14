import { ArrowLeft, Edit3, Globe, MapPin, Plus, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { deleteTravelLog, saveTravelLog } from '../services/firestoreService';
import type { Continent, TravelLog } from '../types';
import { BrushHighlight, MaskingTape } from './Doodles';
import { GalleryUploadField, PhotoUploadField } from './PhotoUploadField';
import { SafeImage } from './SafeImage';
import { WorldPinMap } from './WorldPinMap';

interface TravelViewProps {
  logs: TravelLog[];
  selectedLog: TravelLog | null;
  onSelectLog: (log: TravelLog | null) => void;
  isAdmin: boolean;
  onOpenCreate: () => void;
  onRefresh: () => Promise<void>;
}

const CONTINENT_LABELS: Record<'all' | Continent, string> = {
  all: '전체',
  'Middle East': '중동',
  Europe: '유럽',
  Asia: '아시아',
  Americas: '아메리카',
  Oceania: '오세아니아',
  Africa: '아프리카',
};

const EDIT_CONTINENTS: { value: Continent; label: string }[] = [
  { value: 'Middle East', label: '중동 (Middle East)' },
  { value: 'Europe', label: '유럽 (Europe)' },
  { value: 'Asia', label: '아시아 (Asia)' },
  { value: 'Americas', label: '아메리카 (Americas)' },
  { value: 'Oceania', label: '오세아니아 (Oceania)' },
  { value: 'Africa', label: '아프리카 (Africa)' },
];

export function TravelView({
  logs,
  selectedLog,
  onSelectLog,
  isAdmin,
  onOpenCreate,
  onRefresh,
}: TravelViewProps) {
  const [continentFilter, setContinentFilter] = useState<'all' | Continent>('all');
  const [countryFilter, setCountryFilter] = useState<string>('all');
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);

  const [inlineEditing, setInlineEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editForm, setEditForm] = useState({
    country: '',
    countryKo: '',
    city: '',
    continent: 'Middle East' as Continent,
    visitedAt: '',
    moodTag: '',
    title: '',
    excerpt: '',
    content: '',
    coverImage: '',
    galleryImages: [] as string[],
    published: true,
  });

  const countries = useMemo(() => {
    const map = new Map<string, number>();
    logs.forEach((log) => {
      const label = log.countryKo || log.country;
      map.set(label, (map.get(label) ?? 0) + 1);
    });
    return Array.from(map.entries());
  }, [logs]);

  const activeContinents = useMemo(() => {
    const set = new Set<Continent>();
    logs.forEach((l) => set.add(l.continent));
    return ['all' as const, ...Array.from(set)];
  }, [logs]);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesContinent =
        continentFilter === 'all' || log.continent === continentFilter;
      const label = log.countryKo || log.country;
      const matchesCountry = countryFilter === 'all' || label === countryFilter;
      return matchesContinent && matchesCountry;
    });
  }, [logs, continentFilter, countryFilter]);

  const blogPhotos = useMemo(() => {
    if (!selectedLog) return [];
    const list = [
      selectedLog.coverImage,
      ...(selectedLog.galleryImages || []),
    ].filter(Boolean);
    return Array.from(new Set(list));
  }, [selectedLog]);

  const otherLogs = useMemo(() => {
    if (!selectedLog) return [];
    return logs.filter((l) => l.id !== selectedLog.id).slice(0, 2);
  }, [logs, selectedLog]);

  const startInlineEdit = (log: TravelLog) => {
    setEditForm({
      country: log.country,
      countryKo: log.countryKo,
      city: log.city,
      continent: log.continent,
      visitedAt: log.visitedAt,
      moodTag: log.moodTag,
      title: log.title,
      excerpt: log.excerpt,
      content: log.content,
      coverImage: log.coverImage,
      galleryImages: log.galleryImages || [],
      published: log.published,
    });
    setInlineEditing(true);
  };

  const handleSaveInline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLog) return;
    setBusy(true);
    try {
      const galleryImages = editForm.galleryImages.slice(0, 6);
      await saveTravelLog({
        id: selectedLog.id,
        isNew: false,
        country: editForm.country,
        countryKo: editForm.countryKo,
        city: editForm.city,
        continent: editForm.continent,
        title: editForm.title,
        excerpt: editForm.excerpt,
        content: editForm.content,
        visitedAt: editForm.visitedAt,
        moodTag: editForm.moodTag,
        coverImage: editForm.coverImage,
        galleryImages,
        featured: selectedLog.featured,
        published: editForm.published,
      });
      await onRefresh();
      onSelectLog({
        ...selectedLog,
        country: editForm.country,
        countryKo: editForm.countryKo,
        city: editForm.city,
        continent: editForm.continent,
        title: editForm.title,
        excerpt: editForm.excerpt,
        content: editForm.content,
        visitedAt: editForm.visitedAt,
        moodTag: editForm.moodTag,
        coverImage: editForm.coverImage,
        galleryImages,
        published: editForm.published,
      });
      setInlineEditing(false);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCurrent = async () => {
    if (!selectedLog) return;
    setBusy(true);
    try {
      await deleteTravelLog(selectedLog.id);
      await onRefresh();
      setInlineEditing(false);
      onSelectLog(null);
    } finally {
      setBusy(false);
    }
  };

  // BLOG ARTICLE VIEW (When a country pin or travel card is clicked)
  if (selectedLog) {
    return (
      <article className="max-w-[860px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Top Blog Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b-2 border-[#111111]">
          <button
            type="button"
            onClick={() => {
              setInlineEditing(false);
              onSelectLog(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm text-[#111111] bg-white border-2 border-[#111111] rounded-lg shadow-[2px_2px_0_#111111] hover:bg-[#FEF08A] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>여행 지도로 돌아가기</span>
          </button>

          {isAdmin && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  inlineEditing
                    ? setInlineEditing(false)
                    : startInlineEdit(selectedLog)
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm bg-[#FEF08A] text-[#111111] border-2 border-[#111111] rounded-lg shadow-[2px_2px_0_#111111] cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{inlineEditing ? '수정 취소' : '이 글 수정하기'}</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleDeleteCurrent}
                className="inline-flex items-center gap-1 px-3 py-2 text-sm bg-white text-rose-600 border-2 border-[#111111] rounded-lg shadow-[2px_2px_0_#111111] hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>삭제</span>
              </button>
            </div>
          )}
        </div>

        {/* INLINE EDIT MODE ON SAME PAGE */}
        {inlineEditing && isAdmin ? (
          <form
            onSubmit={handleSaveInline}
            className="bg-white border-2 border-[#111111] rounded-2xl p-6 sm:p-8 shadow-[5px_5px_0_#111111] space-y-5"
          >
            <h2 className="font-display text-2xl text-[#111111]">
              여행 글 바로 수정하기
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                required
                maxLength={80}
                value={editForm.countryKo}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, countryKo: e.target.value }))
                }
                placeholder="국가명 (한국어)"
                className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
              />
              <input
                required
                maxLength={80}
                value={editForm.country}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, country: e.target.value }))
                }
                placeholder="국가명 (영문)"
                className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
              />
              <input
                required
                maxLength={100}
                value={editForm.city}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, city: e.target.value }))
                }
                placeholder="도시"
                className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
              />
              <select
                value={editForm.continent}
                onChange={(e) =>
                  setEditForm((f) => ({
                    ...f,
                    continent: e.target.value as Continent,
                  }))
                }
                className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
              >
                {EDIT_CONTINENTS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                maxLength={32}
                value={editForm.visitedAt}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, visitedAt: e.target.value }))
                }
                placeholder="방문 시기"
                className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
              />
              <input
                maxLength={60}
                value={editForm.moodTag}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, moodTag: e.target.value }))
                }
                placeholder="분위기 키워드"
                className="sm:col-span-2 px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
              />
            </div>

            <input
              required
              maxLength={160}
              value={editForm.title}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, title: e.target.value }))
              }
              placeholder="제목"
              className="w-full px-3 py-2 text-base border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
            />

            <input
              required
              maxLength={400}
              value={editForm.excerpt}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, excerpt: e.target.value }))
              }
              placeholder="한 줄 요약"
              className="w-full px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
            />

            <PhotoUploadField
              label="대표 사진"
              value={editForm.coverImage}
              onChange={(nextUrl) =>
                setEditForm((f) => ({ ...f, coverImage: nextUrl }))
              }
            />

            <GalleryUploadField
              label="추가 사진 (최대 6장)"
              values={editForm.galleryImages}
              onChange={(nextList) =>
                setEditForm((f) => ({ ...f, galleryImages: nextList }))
              }
            />

            <textarea
              required
              rows={8}
              maxLength={10000}
              value={editForm.content}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, content: e.target.value }))
              }
              placeholder="여행 일기 내용"
              className="w-full px-3 py-2 text-lg font-diary border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7] leading-relaxed"
            />

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.published}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, published: e.target.checked }))
                  }
                  className="w-4 h-4"
                />
                <span>공개하기</span>
              </label>
              <button
                type="submit"
                disabled={busy}
                className="px-6 py-2.5 text-sm font-bold text-white accent-bg border-2 border-[#111111] rounded-xl shadow-[3px_3px_0_#111111] cursor-pointer"
              >
                {busy ? '저장 중...' : '수정 저장하기'}
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Blog Header */}
            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-sm text-[#52565E]">
                <span className="inline-flex items-center gap-1 accent-text">
                  <MapPin className="w-4 h-4" />
                  {selectedLog.countryKo} ({selectedLog.country})
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedLog.city}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{selectedLog.visitedAt}</span>
                {selectedLog.moodTag && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{selectedLog.moodTag}</span>
                  </>
                )}
              </div>

              <h1 className="font-diary-title text-3xl sm:text-4xl text-[#111111] leading-tight text-balance">
                {selectedLog.title}
              </h1>

              <p className="font-diary-summary font-bold text-lg sm:text-xl text-[#1F2328] leading-relaxed bg-[#FFFBEB] border-2 border-[#111111] rounded-xl px-5 py-4">
                {selectedLog.excerpt}
              </p>
            </header>

            {/* Main Blog Cover Photo */}
            {selectedLog.coverImage && (
              <div className="relative bg-white p-2.5 sm:p-3 border-2 border-[#111111] rounded-2xl shadow-[5px_5px_0_#111111]">
                <MaskingTape className="mx-auto -mt-5 mb-2" />
                <div
                  onClick={() => setLightboxPhoto(selectedLog.coverImage)}
                  className="aspect-[16/10] rounded-xl overflow-hidden cursor-zoom-in bg-[#F3F4F6]"
                >
                  <SafeImage
                    src={selectedLog.coverImage}
                    alt={selectedLog.title}
                    className="w-full h-full object-cover"
                    fallbackTitle={selectedLog.countryKo}
                    fallbackSubtitle={selectedLog.city}
                  />
                </div>
              </div>
            )}

            {/* Blog Body Prose (Personal Diary Handwriting Zone) */}
            <div className="bg-white border-2 border-[#111111] rounded-2xl p-6 sm:p-10 shadow-[4px_4px_0_#111111]">
              <div className="font-diary space-y-5 text-lg sm:text-[21px] text-[#1F2328] leading-[1.9] max-w-[66ch] whitespace-pre-line">
                {selectedLog.content}
              </div>
            </div>

            {/* Additional Photos Grid */}
            {blogPhotos.length > 1 && (
              <section className="space-y-4">
                <h2 className="font-display text-xl text-[#111111]">
                  <BrushHighlight tone="sky">
                    같이 찍은 사진들 ({blogPhotos.length})
                  </BrushHighlight>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {blogPhotos.map((photo, idx) => (
                    <div
                      key={photo + idx}
                      onClick={() => setLightboxPhoto(photo)}
                      className="bg-white p-2 border-2 border-[#111111] rounded-xl shadow-[3px_3px_0_#111111] cursor-zoom-in overflow-hidden"
                    >
                      <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#F3F4F6]">
                        <SafeImage
                          src={photo}
                          alt={`${selectedLog.city} 사진 ${idx + 1}`}
                          className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-200"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* Next Travel Posts */}
        {otherLogs.length > 0 && (
          <section className="pt-8 border-t-2 border-[#111111] space-y-4">
            <h2 className="font-display text-xl text-[#111111]">
              다른 나라 여행 글도 보기
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {otherLogs.map((nextLog) => (
                <button
                  key={nextLog.id}
                  type="button"
                  onClick={() => {
                    setInlineEditing(false);
                    onSelectLog(nextLog);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-left bg-white border-2 border-[#111111] rounded-xl p-4 shadow-[3px_3px_0_#111111] hover:bg-[#FEF9C3] transition-colors cursor-pointer"
                >
                  <p className="text-xs font-mono-tabular text-[#6B6F76] mb-1">
                    {nextLog.countryKo} · {nextLog.city} · {nextLog.visitedAt}
                  </p>
                  <p className="font-diary-title text-lg text-[#111111] line-clamp-2">
                    {nextLog.title}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Photo Zoom Lightbox */}
        {lightboxPhoto && (
          <div
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            onClick={() => setLightboxPhoto(null)}
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              className="absolute top-4 right-4 p-2.5 bg-white text-[#111111] border-2 border-[#111111] rounded-lg cursor-pointer"
              aria-label="사진 닫기"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxPhoto}
              alt="확대 사진"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[88vh] rounded-xl border-2 border-white object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
      </article>
    );
  }

  // MAP + TRAVEL LIST VIEW
  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#111111]">
            <BrushHighlight tone="yellow">다녀온 나라들 지도 &amp; 일기</BrushHighlight>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold bg-[#6EE7B7] hover:bg-[#34D399] text-[#111111] border-2 border-[#111111] rounded-xl shadow-[3px_3px_0_#111111] whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>새 여행 등록</span>
            </button>
          )}

          <div className="flex items-center gap-5 bg-[#FFFDF7] border-2 border-[#111111] rounded-xl px-5 py-2.5 shadow-[3px_3px_0_#111111]">
            <div>
              <p className="text-xs text-[#6B6F76]">방문 국가</p>
              <p className="font-mono-tabular font-bold text-lg text-[#111111]">
                {countries.length}개국
              </p>
            </div>
            <div className="w-0.5 h-7 bg-[#111111]/15" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#6B6F76]">올린 일기</p>
              <p className="font-mono-tabular font-bold text-lg accent-text">
                {logs.length}편
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive World Pin Map */}
      <WorldPinMap
        logs={logs}
        onSelectLog={(log) => {
          onSelectLog(log);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Continent & Country Filters */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-wrap items-center gap-2">
          {activeContinents.map((c) => {
            const active = continentFilter === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setContinentFilter(c);
                  setCountryFilter('all');
                }}
                className={`px-3.5 py-1.5 text-sm rounded-lg border-2 border-[#111111] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'accent-bg text-white shadow-[2px_2px_0_#111111]'
                    : 'bg-white text-[#111111] hover:bg-[#FEF9C3]'
                }`}
              >
                {CONTINENT_LABELS[c]}
              </button>
            );
          })}
        </div>

        {countries.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#6B6F76] mr-1 inline-flex items-center gap-1">
              <Globe className="w-3.5 h-3.5" />
              <span>나라별:</span>
            </span>
            <button
              type="button"
              onClick={() => setCountryFilter('all')}
              className={`px-3 py-1 text-xs rounded-md border border-[#111111] whitespace-nowrap shrink-0 cursor-pointer ${
                countryFilter === 'all'
                  ? 'bg-[#111111] text-white'
                  : 'bg-white text-[#111111] hover:bg-[#F3F4F6]'
              }`}
            >
              전체 ({logs.length})
            </button>
            {countries.map(([countryName, count]) => (
              <button
                key={countryName}
                type="button"
                onClick={() => {
                  setCountryFilter(countryName);
                  setContinentFilter('all');
                }}
                className={`px-3 py-1 text-xs rounded-md border border-[#111111] whitespace-nowrap shrink-0 cursor-pointer ${
                  countryFilter === countryName
                    ? 'bg-[#111111] text-white'
                    : 'bg-white text-[#111111] hover:bg-[#FEF08A]'
                }`}
              >
                {countryName} ({count})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Scrapbook Travel Cards */}
      {filteredLogs.length === 0 ? (
        <div className="bg-white border-2 border-[#111111] rounded-2xl p-12 text-center shadow-[4px_4px_0_#111111]">
          <p className="font-bold text-lg text-[#111111] mb-2">
            선택한 조건에 맞는 글이 아직 없어요
          </p>
          <button
            type="button"
            onClick={() => {
              setContinentFilter('all');
              setCountryFilter('all');
            }}
            className="mt-2 px-4 py-2 text-sm text-white accent-bg border-2 border-[#111111] rounded-lg cursor-pointer"
          >
            전체 기록 보기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredLogs.map((log, idx) => (
            <article
              key={log.id}
              onClick={() => {
                onSelectLog(log);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`group bg-white border-2 border-[#111111] rounded-2xl overflow-hidden shadow-[4px_4px_0_#111111] hover:-translate-y-1 transition-transform cursor-pointer flex flex-col ${
                idx % 2 === 0 ? 'hover:-rotate-1' : 'hover:rotate-1'
              }`}
            >
              <div className="p-3 pb-0">
                <div className="aspect-[4/3] overflow-hidden rounded-xl border border-[#111111]/20 bg-[#F3F4F6]">
                  <SafeImage
                    src={log.coverImage}
                    alt={`${log.countryKo} ${log.city}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    fallbackTitle={log.countryKo}
                    fallbackSubtitle={log.city}
                    kind="travel"
                  />
                </div>
              </div>

              <div className="p-5 flex flex-col flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6F76] mb-2">
                  <span className="inline-flex items-center gap-1 accent-text">
                    <MapPin className="w-3.5 h-3.5" />
                    {log.countryKo}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{log.city}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{log.visitedAt}</span>
                  {!log.published && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-700">임시저장</span>
                    </>
                  )}
                </div>

                <h2 className="font-diary-title text-xl sm:text-[22px] text-[#111111] leading-snug mb-2 group-hover:accent-text transition-colors">
                  {log.title}
                </h2>

                <p className="font-diary-summary font-bold text-base sm:text-lg text-[#3A3D42] leading-snug line-clamp-2 mb-4">
                  {log.excerpt}
                </p>

                <div className="mt-auto pt-3 border-t border-[#E5E7EB] flex items-center justify-between text-xs">
                  <span className="text-[#6B6F76]">
                    {log.moodTag || CONTINENT_LABELS[log.continent]}
                  </span>
                  <span className="text-[#111111] group-hover:accent-text">
                    글 읽기 →
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
