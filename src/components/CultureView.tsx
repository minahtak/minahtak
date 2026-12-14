import { ArrowLeft, BookOpen, Edit3, Film, Plus, Star, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { deleteCultureItem, saveCultureItem } from '../services/firestoreService';
import type { CultureItem, CultureType } from '../types';
import { BrushHighlight } from './Doodles';
import { PhotoUploadField } from './PhotoUploadField';
import { SafeImage } from './SafeImage';

interface CultureViewProps {
  items: CultureItem[];
  isAdmin: boolean;
  onOpenCreate: () => void;
  onRefresh: () => Promise<void>;
}

function chunkIntoShelves<T>(list: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < list.length; i += size) {
    rows.push(list.slice(i, i + size));
  }
  return rows;
}

export function CultureView({
  items,
  isAdmin,
  onOpenCreate,
  onRefresh,
}: CultureViewProps) {
  const [filter, setFilter] = useState<'all' | CultureType>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inlineEditing, setInlineEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editForm, setEditForm] = useState({
    type: 'book' as CultureType,
    title: '',
    creator: '',
    releaseYear: '',
    genre: '',
    rating: 5,
    quote: '',
    review: '',
    consumedAt: '',
    coverImage: '',
    featured: true,
    published: true,
  });

  const counts = useMemo(() => {
    const books = items.filter((i) => i.type === 'book').length;
    const movies = items.filter((i) => i.type === 'movie').length;
    return { all: items.length, book: books, movie: movies };
  }, [items]);

  const filtered = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((i) => i.type === filter);
  }, [items, filter]);

  const shelfRows = useMemo(() => chunkIntoShelves(filtered, 5), [filtered]);

  const selectedItem = useMemo(
    () => (selectedId ? items.find((i) => i.id === selectedId) ?? null : null),
    [items, selectedId]
  );

  const startInlineEdit = (item: CultureItem) => {
    setEditForm({
      type: item.type,
      title: item.title,
      creator: item.creator,
      releaseYear: item.releaseYear,
      genre: item.genre,
      rating: item.rating,
      quote: item.quote,
      review: item.review,
      consumedAt: item.consumedAt,
      coverImage: item.coverImage,
      featured: item.featured,
      published: item.published,
    });
    setInlineEditing(true);
  };

  const handleSaveInline = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveCultureItem({ id, isNew: false, ...editForm });
      await onRefresh();
      setInlineEditing(false);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      await deleteCultureItem(id);
      await onRefresh();
      setInlineEditing(false);
      setSelectedId(null);
    } finally {
      setBusy(false);
    }
  };

  // DETAIL VIEW (Clicked from bookshelf)
  if (selectedItem) {
    return (
      <article className="max-w-[860px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b-2 border-[#111111]">
          <button
            type="button"
            onClick={() => {
              setInlineEditing(false);
              setSelectedId(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-[#111111] bg-white border-2 border-[#111111] rounded-lg shadow-[2px_2px_0_#111111] hover:bg-[#FEF08A] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>서재로 돌아가기</span>
          </button>

          {isAdmin && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  inlineEditing
                    ? setInlineEditing(false)
                    : startInlineEdit(selectedItem)
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold bg-[#FEF08A] text-[#111111] border-2 border-[#111111] rounded-lg shadow-[2px_2px_0_#111111] cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{inlineEditing ? '수정 취소' : '수정하기'}</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDelete(selectedItem.id)}
                className="inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold bg-white text-rose-600 border-2 border-[#111111] rounded-lg shadow-[2px_2px_0_#111111] hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>삭제</span>
              </button>
            </div>
          )}
        </div>

        {inlineEditing && isAdmin ? (
          <form
            onSubmit={(e) => handleSaveInline(e, selectedItem.id)}
            className="bg-white border-2 border-[#111111] rounded-2xl p-6 sm:p-8 shadow-[5px_5px_0_#111111] space-y-4"
          >
            <h2 className="font-display text-2xl text-[#111111]">
              책 · 영화 수정하기
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <select
                value={editForm.type}
                onChange={(e) =>
                  setEditForm((f) => ({
                    ...f,
                    type: e.target.value as CultureType,
                  }))
                }
                className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
              >
                <option value="book">책</option>
                <option value="movie">영화</option>
              </select>
              <input
                required
                maxLength={160}
                value={editForm.title}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, title: e.target.value }))
                }
                placeholder="제목"
                className="sm:col-span-2 px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
              />
              <input
                type="number"
                step="0.1"
                min={1}
                max={5}
                required
                value={editForm.rating}
                onChange={(e) =>
                  setEditForm((f) => ({
                    ...f,
                    rating: Number(e.target.value),
                  }))
                }
                className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                required
                maxLength={120}
                value={editForm.creator}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, creator: e.target.value }))
                }
                placeholder="저자/감독"
                className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
              />
              <input
                required
                maxLength={60}
                value={editForm.genre}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, genre: e.target.value }))
                }
                placeholder="장르"
                className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
              />
              <input
                required
                maxLength={16}
                value={editForm.releaseYear}
                onChange={(e) =>
                  setEditForm((f) => ({
                    ...f,
                    releaseYear: e.target.value,
                  }))
                }
                placeholder="연도"
                className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
              />
              <input
                required
                maxLength={32}
                value={editForm.consumedAt}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, consumedAt: e.target.value }))
                }
                placeholder="감상 시기"
                className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
              />
            </div>

            <PhotoUploadField
              label="표지 · 포스터 사진 (선택)"
              value={editForm.coverImage}
              onChange={(nextUrl) =>
                setEditForm((f) => ({ ...f, coverImage: nextUrl }))
              }
            />

            <input
              maxLength={300}
              value={editForm.quote}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, quote: e.target.value }))
              }
              placeholder="기억에 남은 문장 (선택)"
              className="w-full px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7]"
            />

            <textarea
              required
              rows={5}
              maxLength={5000}
              value={editForm.review}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, review: e.target.value }))
              }
              placeholder="감상 내용"
              className="w-full px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-[#FFFDF7] leading-relaxed"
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
                className="px-6 py-2.5 text-sm font-bold text-white accent-bg border-2 border-[#111111] rounded-xl shadow-[3px_3px_0_#111111] cursor-pointer disabled:opacity-50"
              >
                {busy ? '저장 중...' : '저장하기'}
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-white border-2 border-[#111111] rounded-2xl p-6 sm:p-10 shadow-[5px_5px_0_#111111]">
            <div className="flex flex-col sm:flex-row gap-6 sm:gap-8">
              <div className="w-40 sm:w-48 aspect-[3/4] rounded-xl overflow-hidden shrink-0 border-2 border-[#111111] bg-[#F3F4F6] shadow-[4px_4px_0_#111111]">
                <SafeImage
                  src={selectedItem.coverImage}
                  alt={selectedItem.title}
                  className="w-full h-full object-cover"
                  fallbackTitle={selectedItem.title}
                  fallbackSubtitle={selectedItem.creator}
                  kind={selectedItem.type}
                />
              </div>

              <div className="flex-1 min-w-0 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#52565E]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#111111]">
                      {selectedItem.type === 'book' ? (
                        <BookOpen className="w-4 h-4 accent-text" />
                      ) : (
                        <Film className="w-4 h-4 accent-text" />
                      )}
                      <span>{selectedItem.type === 'book' ? '책' : '영화'}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedItem.genre}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {selectedItem.consumedAt}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-[#111111]">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-[#111111]" />
                      {selectedItem.rating.toFixed(1)}
                    </span>
                  </div>

                  <h1 className="font-display text-2xl sm:text-3xl text-[#111111] leading-snug">
                    {selectedItem.title}
                  </h1>
                  <p className="text-sm text-[#6B6F76]">
                    {selectedItem.creator} ({selectedItem.releaseYear})
                  </p>
                </div>

                {selectedItem.quote && (
                  <div className="bg-[#FFFBEB] border-2 border-[#111111]/25 rounded-xl px-4 py-3">
                    <p className="text-sm sm:text-base text-[#111111] leading-relaxed">
                      “{selectedItem.quote}”
                    </p>
                  </div>
                )}

                <div className="text-sm sm:text-base text-[#1F2328] leading-[1.85] whitespace-pre-line pt-1">
                  {selectedItem.review}
                </div>
              </div>
            </div>
          </div>
        )}
      </article>
    );
  }

  // BOOKSHELF VIEW (Clean library shelf: Cover + Category + Title + Rating + Date ONLY)
  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Header (Clean without extra subtitle) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#111111]">
            <BrushHighlight tone="lilac">읽은 책 &amp; 본 영화</BrushHighlight>
          </h1>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold bg-[#6EE7B7] hover:bg-[#34D399] text-[#111111] border-2 border-[#111111] rounded-xl shadow-[3px_3px_0_#111111] whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>책 · 영화 등록</span>
          </button>
        )}
      </div>

      {/* Filter Controls */}
      <div className="flex items-center gap-2">
        {(
          [
            { id: 'all', label: `전체 (${counts.all})` },
            { id: 'book', label: `책 (${counts.book})` },
            { id: 'movie', label: `영화 (${counts.movie})` },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 text-sm font-semibold rounded-lg border-2 border-[#111111] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'accent-bg text-white shadow-[2px_2px_0_#111111]'
                  : 'bg-white text-[#111111] hover:bg-[#FEF9C3]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Bookshelf Shelves */}
      {filtered.length === 0 ? (
        <div className="bg-white border-2 border-[#111111] rounded-2xl p-12 text-center shadow-[4px_4px_0_#111111]">
          <p className="font-bold text-lg text-[#111111]">
            아직 올라온 기록이 없어요
          </p>
        </div>
      ) : (
        <div className="space-y-12 sm:space-y-14 pt-2">
          {shelfRows.map((row, rowIdx) => (
            <div key={rowIdx} className="space-y-0">
              {/* Books standing on shelf (uniform cover height & aligned metadata) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-6 sm:gap-9 lg:gap-11 px-4 sm:px-8 items-stretch">
                {row.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(item.id);
                      setInlineEditing(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="group text-left flex flex-col h-full w-full max-w-[138px] mx-auto cursor-pointer focus:outline-none"
                  >
                    {/* Book / Poster Cover */}
                    <div className="relative w-full aspect-[3/4] shrink-0 rounded-t-md rounded-b-[2px] overflow-hidden border-2 border-[#111111] bg-[#F3F4F6] shadow-[3px_0_0_#111111] group-hover:-translate-y-2 transition-transform duration-200">
                      <SafeImage
                        src={item.coverImage}
                        alt={item.title}
                        className="w-full h-full object-cover"
                        fallbackTitle={item.title}
                        fallbackSubtitle={item.creator}
                        kind={item.type}
                      />
                    </div>

                    {/* Clean Minimal Metadata Below Cover */}
                    <div className="pt-2.5 pb-3 flex flex-col flex-1 w-full">
                      <div className="flex items-center gap-1 text-[11px] font-medium text-[#52565E] shrink-0">
                        <span className="inline-flex items-center gap-1 font-bold text-[#111111] shrink-0">
                          {item.type === 'book' ? (
                            <BookOpen className="w-3 h-3 accent-text" />
                          ) : (
                            <Film className="w-3 h-3 accent-text" />
                          )}
                          <span>{item.type === 'book' ? '책' : '영화'}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{item.genre}</span>
                      </div>

                      <h2 className="mt-1 text-xs sm:text-sm font-bold text-[#111111] leading-[1.35] h-[2.7em] line-clamp-2 overflow-hidden group-hover:accent-text transition-colors">
                        {item.title}
                      </h2>

                      <div className="mt-auto pt-1.5 flex items-center justify-between text-[11px] text-[#6B6F76]">
                        <span className="inline-flex items-center gap-0.5 font-mono-tabular font-semibold text-[#111111]">
                          <Star className="w-3 h-3 fill-amber-400 text-[#111111]" />
                          {item.rating.toFixed(1)}
                        </span>
                        <span className="font-mono-tabular">
                          {item.consumedAt}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Bookshelf Plank */}
              <div
                className="h-3 w-full bg-[#E8DEC8] border-2 border-[#111111] rounded-md shadow-[4px_4px_0_#111111]"
                aria-hidden="true"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
