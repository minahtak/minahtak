import {
  ArrowUpRight,
  Briefcase,
  Edit3,
  Globe,
  Plus,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { deleteCareerEntry, saveCareerEntry } from '../services/firestoreService';
import type { CareerCategory, CareerEntry } from '../types';
import { BrushHighlight } from './Doodles';
import { PhotoUploadField } from './PhotoUploadField';
import { SafeImage } from './SafeImage';

interface CareerViewProps {
  entries: CareerEntry[];
  isAdmin: boolean;
  onOpenCreate: () => void;
  onRefresh: () => Promise<void>;
}

type WorkSubTab = 'portfolio' | 'resume';

const CATEGORY_LABELS: Record<CareerCategory, string> = {
  education: '학업',
  leadership: '한인회·학생회',
  youtube: '유튜브',
  project: '웹사이트·개발',
  work: '아르바이트',
};

const EDIT_CATEGORIES: { value: CareerCategory; label: string }[] = [
  { value: 'project', label: '웹사이트 · 프로젝트 (포트폴리오)' },
  { value: 'education', label: '학교 · 전공' },
  { value: 'leadership', label: '한인회 · 학생회' },
  { value: 'youtube', label: '유튜브 200만 뷰' },
  { value: 'work', label: '아르바이트' },
];

function getPeriodSortScore(period: string, sortOrder: number): number {
  const isCurrent = /현재|present|now/i.test(period);
  const years = period.match(/\d{4}/g)?.map(Number) ?? [0];
  const latestYear = years.length > 0 ? Math.max(...years) : 0;
  const startYear = years.length > 0 ? years[0] : 0;
  return (isCurrent ? 10000000 : 0) + latestYear * 1000 + startYear - sortOrder * 0.01;
}

function formatHostLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '웹사이트 열기';
  }
}

export function CareerView({
  entries,
  isAdmin,
  onOpenCreate,
  onRefresh,
}: CareerViewProps) {
  const [subTab, setSubTab] = useState<WorkSubTab>('portfolio');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [editForm, setEditForm] = useState({
    category: 'project' as CareerCategory,
    title: '',
    organization: '',
    role: '',
    period: '',
    metric: '',
    summary: '',
    details: '',
    linkUrl: '',
    coverImage: '',
    sortOrder: 1,
    published: true,
  });

  const portfolioProjects = useMemo(
    () =>
      entries
        .filter((e) => e.category === 'project')
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [entries]
  );

  const chronologicalEntries = useMemo(
    () =>
      [...entries].sort(
        (a, b) =>
          getPeriodSortScore(b.period, b.sortOrder) -
          getPeriodSortScore(a.period, a.sortOrder)
      ),
    [entries]
  );

  const startInlineEdit = (entry: CareerEntry) => {
    setEditingId(entry.id);
    setEditForm({
      category: entry.category,
      title: entry.title,
      organization: entry.organization,
      role: entry.role,
      period: entry.period,
      metric: entry.metric,
      summary: entry.summary,
      details: entry.details,
      linkUrl: entry.linkUrl,
      coverImage: entry.coverImage,
      sortOrder: entry.sortOrder,
      published: entry.published,
    });
  };

  const handleSaveInline = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveCareerEntry({ id, isNew: false, ...editForm });
      await onRefresh();
      setEditingId(null);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      await deleteCareerEntry(id);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const renderInlineEditForm = (entry: CareerEntry) => (
    <form
      key={entry.id}
      onSubmit={(e) => handleSaveInline(e, entry.id)}
      className="p-6 sm:p-8 bg-[#FFFDF7] border-2 border-[#111111] rounded-2xl shadow-[4px_4px_0_#111111] space-y-4"
    >
      <div className="flex items-center justify-between">
        <span className="font-bold text-base text-[#111111]">
          항목 수정 중
        </span>
        <button
          type="button"
          onClick={() => setEditingId(null)}
          className="text-sm font-medium text-[#52565E] hover:text-[#111111] cursor-pointer"
        >
          취소
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select
          value={editForm.category}
          onChange={(e) =>
            setEditForm((f) => ({
              ...f,
              category: e.target.value as CareerCategory,
            }))
          }
          className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-white"
        >
          {EDIT_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <input
          required
          maxLength={60}
          value={editForm.period}
          onChange={(e) =>
            setEditForm((f) => ({ ...f, period: e.target.value }))
          }
          placeholder="기간 (예: 2026 — 현재)"
          className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-white"
        />
        <input
          maxLength={80}
          value={editForm.metric}
          onChange={(e) =>
            setEditForm((f) => ({ ...f, metric: e.target.value }))
          }
          placeholder="핵심 키워드/스택"
          className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-white"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          required
          maxLength={160}
          value={editForm.title}
          onChange={(e) =>
            setEditForm((f) => ({ ...f, title: e.target.value }))
          }
          placeholder="제목"
          className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-white"
        />
        <input
          required
          maxLength={140}
          value={editForm.organization}
          onChange={(e) =>
            setEditForm((f) => ({ ...f, organization: e.target.value }))
          }
          placeholder="소속 / 프로젝트 구분"
          className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-white"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          required
          maxLength={120}
          value={editForm.role}
          onChange={(e) =>
            setEditForm((f) => ({ ...f, role: e.target.value }))
          }
          placeholder="역할"
          className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-white"
        />
        <input
          maxLength={500}
          value={editForm.linkUrl}
          onChange={(e) =>
            setEditForm((f) => ({ ...f, linkUrl: e.target.value }))
          }
          placeholder="웹사이트 / 관련 링크 URL"
          className="px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-white"
        />
      </div>

      <PhotoUploadField
        label="대표 사진 (포트폴리오용, 선택)"
        value={editForm.coverImage}
        onChange={(nextUrl) =>
          setEditForm((f) => ({ ...f, coverImage: nextUrl }))
        }
      />

      <input
        required
        maxLength={400}
        value={editForm.summary}
        onChange={(e) =>
          setEditForm((f) => ({ ...f, summary: e.target.value }))
        }
        placeholder="한 줄 요약"
        className="w-full px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-white"
      />

      <textarea
        rows={4}
        maxLength={4000}
        value={editForm.details}
        onChange={(e) =>
          setEditForm((f) => ({ ...f, details: e.target.value }))
        }
        placeholder="세부 내용"
        className="w-full px-3 py-2 text-sm border-2 border-[#111111]/30 rounded-lg bg-white leading-relaxed"
      />

      <div className="flex items-center justify-between gap-3">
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
          className="px-5 py-2 text-sm font-bold text-white accent-bg border-2 border-[#111111] rounded-lg cursor-pointer disabled:opacity-50"
        >
          {busy ? '저장 중...' : '저장하기'}
        </button>
      </div>
    </form>
  );

  return (
    <div className="max-w-[1040px] mx-auto px-6 sm:px-10 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#111111]">
            <BrushHighlight tone="mint">이력</BrushHighlight>
          </h1>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold bg-[#6EE7B7] hover:bg-[#34D399] text-[#111111] border-2 border-[#111111] rounded-xl shadow-[3px_3px_0_#111111] whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>새 항목 등록</span>
          </button>
        )}
      </div>

      {/* Sub-Tabs inside Work: 포트폴리오 vs 이력 */}
      <div className="flex items-center gap-2.5 border-b-2 border-[#111111] pb-4">
        <button
          type="button"
          onClick={() => {
            setSubTab('portfolio');
            setEditingId(null);
          }}
          className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl border-2 border-[#111111] whitespace-nowrap shrink-0 transition-all cursor-pointer ${
            subTab === 'portfolio'
              ? 'accent-bg text-white shadow-[3px_3px_0_#111111]'
              : 'bg-white text-[#111111] hover:bg-[#FEF9C3]'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>포트폴리오 ({portfolioProjects.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab('resume');
            setEditingId(null);
          }}
          className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl border-2 border-[#111111] whitespace-nowrap shrink-0 transition-all cursor-pointer ${
            subTab === 'resume'
              ? 'accent-bg text-white shadow-[3px_3px_0_#111111]'
              : 'bg-white text-[#111111] hover:bg-[#FEF9C3]'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>이력 ({chronologicalEntries.length})</span>
        </button>
      </div>

      {/* SUB-TAB 1: 포트폴리오 (Clicking opens the website directly in a new tab) */}
      {subTab === 'portfolio' && (
        <div className="space-y-6">
          {portfolioProjects.length === 0 ? (
            <div className="bg-white border-2 border-[#111111] rounded-2xl p-12 text-center shadow-[4px_4px_0_#111111]">
              <p className="font-bold text-lg text-[#111111]">
                아직 등록된 웹사이트 프로젝트가 없어요
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 px-2 sm:px-4">
              {portfolioProjects.map((project) => {
                const isEditing = editingId === project.id;

                if (isEditing && isAdmin) {
                  return (
                    <div key={project.id} className="md:col-span-2 lg:col-span-3">
                      {renderInlineEditForm(project)}
                    </div>
                  );
                }

                const hasUrl = Boolean(project.linkUrl && project.linkUrl.trim());

                return (
                  <div
                    key={project.id}
                    className="relative group bg-white border-2 border-[#111111] rounded-2xl overflow-hidden shadow-[4px_4px_0_#111111] hover:-translate-y-1 transition-transform flex flex-col"
                  >
                    {isAdmin && (
                      <div className="absolute top-5 right-5 z-10 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            startInlineEdit(project);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-[#FEF9C3] border border-[#111111] rounded-md shadow-[1px_1px_0_#111111] cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>수정</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            void handleDelete(project.id);
                          }}
                          className="p-1.5 bg-white text-rose-600 border border-[#111111] hover:bg-rose-50 rounded-md shadow-[1px_1px_0_#111111] cursor-pointer"
                          aria-label="삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <a
                      href={hasUrl ? project.linkUrl : undefined}
                      target={hasUrl ? '_blank' : undefined}
                      rel={hasUrl ? 'noopener noreferrer' : undefined}
                      onClick={(e) => {
                        if (!hasUrl) e.preventDefault();
                      }}
                      className={`flex flex-col flex-1 ${
                        hasUrl ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <div className="p-2.5 pb-0">
                        <div className="aspect-[16/10] overflow-hidden rounded-xl border border-[#111111]/20 bg-[#F3F4F6]">
                          <SafeImage
                            src={project.coverImage}
                            alt={project.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            fallbackTitle={project.title}
                            fallbackSubtitle={project.organization}
                            kind="career"
                          />
                        </div>
                      </div>

                      <div className="px-4 pt-3 pb-3.5 flex flex-col flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B6F76]">
                          <span className="font-mono-tabular">{project.period}</span>
                          {project.metric && (
                            <span className="font-semibold accent-text truncate">
                              {project.metric}
                            </span>
                          )}
                        </div>

                        <h2 className="font-display text-[17px] sm:text-lg text-[#111111] leading-snug line-clamp-1 group-hover:accent-text transition-colors">
                          {project.title}
                        </h2>

                        <p className="text-[11px] font-medium text-[#52565E] truncate">
                          {project.organization} · {project.role}
                        </p>

                        <p className="text-xs sm:text-[13px] text-[#3A3D42] leading-snug line-clamp-2">
                          {project.summary}
                        </p>

                        <div className="mt-auto pt-2 border-t border-[#E5E7EB] flex items-center justify-between text-[11px] font-semibold">
                          <span className="font-mono-tabular text-[#6B6F76] truncate pr-2">
                            {hasUrl ? formatHostLabel(project.linkUrl) : '링크 미등록'}
                          </span>
                          {hasUrl && (
                            <span className="inline-flex items-center gap-1 text-[#111111] group-hover:accent-text whitespace-nowrap shrink-0">
                              <span>사이트 바로가기</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                      </div>
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: 이력 (Clean Chronological Single-Sheet Resume including websites) */}
      {subTab === 'resume' && (
        <div className="bg-white border-2 border-[#111111] rounded-2xl shadow-[5px_5px_0_#111111] divide-y divide-[#E5E7EB]">
          {chronologicalEntries.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-bold text-lg text-[#111111]">
                등록된 이력이 없습니다
              </p>
            </div>
          ) : (
            chronologicalEntries.map((entry) => {
              const isEditing = editingId === entry.id;

              if (isEditing && isAdmin) {
                return (
                  <div key={entry.id} className="p-4 sm:p-6">
                    {renderInlineEditForm(entry)}
                  </div>
                );
              }

              return (
                <div
                  key={entry.id}
                  className="p-5 sm:px-8 sm:py-6 flex flex-col sm:flex-row gap-3 sm:gap-8"
                >
                  {/* Left Chronological Meta */}
                  <div className="sm:w-44 shrink-0 space-y-1">
                    <p className="font-mono-tabular text-xs font-semibold text-[#111111]">
                      {entry.period}
                    </p>
                    <p className="text-xs font-medium text-[#6B6F76]">
                      {CATEGORY_LABELS[entry.category]}
                    </p>
                    {entry.metric && (
                      <p className="text-xs font-bold accent-text pt-0.5">
                        {entry.metric}
                      </p>
                    )}
                  </div>

                  {/* Right Resume Content */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="text-lg sm:text-xl font-bold text-[#111111] leading-snug">
                          {entry.title}
                        </h2>
                        <p className="text-xs sm:text-sm font-medium text-[#52565E] mt-0.5">
                          {entry.organization} · {entry.role}
                        </p>
                      </div>

                      {isAdmin && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startInlineEdit(entry)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-[#FEF9C3] border border-[#111111] rounded-md cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>수정</span>
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDelete(entry.id)}
                            className="p-1.5 text-rose-600 border border-[#111111]/30 hover:border-rose-600 rounded-md cursor-pointer"
                            aria-label="삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <p className="text-sm sm:text-[15px] text-[#2D3035] leading-relaxed pt-0.5">
                      {entry.summary}
                    </p>

                    {entry.details && entry.details !== entry.summary && (
                      <p className="text-xs sm:text-sm text-[#52565E] leading-relaxed whitespace-pre-line">
                        {entry.details}
                      </p>
                    )}

                    {entry.linkUrl && (
                      <div className="pt-1">
                        <a
                          href={entry.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold accent-text hover:underline underline-offset-4"
                        >
                          <span>웹사이트 · 링크 열기</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
