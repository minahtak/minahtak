import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { Database, LogIn, LogOut, Plus } from 'lucide-react';
import { useState } from 'react';
import { ADMIN_EMAIL, auth, googleProvider } from '../firebase';
import {
  seedStarterContentToFirestore,
  syncMissingStarterCareerEntries,
} from '../services/firestoreService';
import type { CareerEntry } from '../types';
import { BrushHighlight } from './Doodles';

interface AdminViewProps {
  user: User | null;
  isAdmin: boolean;
  isFromFirestore: boolean;
  careerEntries: CareerEntry[];
  onOpenCreate: () => void;
  onRefresh: () => Promise<void>;
}

export function AdminView({
  user,
  isAdmin,
  isFromFirestore,
  careerEntries,
  onOpenCreate,
  onRefresh,
}: AdminViewProps) {
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const notify = (type: 'success' | 'error', text: string) => {
    setStatusMsg({ type, text });
    window.setTimeout(() => {
      setStatusMsg((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  const handleLogin = async () => {
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      notify(
        'error',
        error instanceof Error
          ? `로그인 중 오류가 발생했습니다: ${error.message}`
          : '로그인에 실패했습니다.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleSeedDatabase = async () => {
    setBusy(true);
    try {
      await seedStarterContentToFirestore();
      await onRefresh();
      notify(
        'success',
        '기본 데이터가 데이터베이스에 저장되었습니다. 이제 각 페이지에서 바로 수정하거나 새 글을 등록할 수 있어요.'
      );
    } catch (error) {
      notify(
        'error',
        error instanceof Error ? error.message : '초기 데이터 저장에 실패했습니다.'
      );
    } finally {
      setBusy(false);
    }
  };

  const missingStarterSites =
    isFromFirestore &&
    (!careerEntries.some((e) => e.id === 'career-ska-israel') ||
      !careerEntries.some((e) => e.id === 'career-israel-hanin'));

  const handleSyncMissingProjects = async () => {
    setBusy(true);
    try {
      const added = await syncMissingStarterCareerEntries(
        careerEntries.map((e) => e.id)
      );
      await onRefresh();
      notify(
        'success',
        added > 0
          ? `새 기본 프로젝트 ${added}건이 DB에 추가되었습니다.`
          : '모든 기본 프로젝트가 이미 반영되어 있습니다.'
      );
    } catch (error) {
      notify(
        'error',
        error instanceof Error ? error.message : '프로젝트 반영에 실패했습니다.'
      );
    } finally {
      setBusy(false);
    }
  };

  // Auth Gate
  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <div className="bg-white border-2 border-[#111111] rounded-2xl p-8 sm:p-10 text-center shadow-[5px_5px_0_#111111] space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-3xl text-[#111111]">
              <BrushHighlight tone="yellow">관리자 로그인</BrushHighlight>
            </h1>
            <p className="text-sm sm:text-base text-[#52565E] leading-relaxed">
              관리자 계정(<span className="font-mono-tabular text-[#111111]">{ADMIN_EMAIL}</span>)으로 Google 로그인하면 각 페이지에서 바로 글을 작성·수정·삭제할 수 있습니다.
            </p>
          </div>

          {statusMsg && (
            <div
              className="px-4 py-3 rounded-xl border-2 text-sm bg-rose-50 border-rose-400 text-rose-900 text-left"
              role="status"
            >
              {statusMsg.text}
            </div>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={handleLogin}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-base font-bold text-white accent-bg accent-bg-hover border-2 border-[#111111] rounded-xl shadow-[3px_3px_0_#111111] transition-colors cursor-pointer disabled:opacity-50"
          >
            <LogIn className="w-4 h-4" />
            <span>{busy ? '로그인 연결 중...' : 'Google 계정으로 로그인'}</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <div className="bg-white border-2 border-[#111111] rounded-2xl p-8 sm:p-10 text-center shadow-[5px_5px_0_#111111] space-y-5">
          <h1 className="font-display text-2xl text-[#111111]">
            관리자 계정이 아닙니다
          </h1>
          <p className="text-sm sm:text-base text-[#52565E] leading-relaxed">
            현재 로그인된 계정(<span className="font-mono-tabular">{user.email}</span>)으로는 수정할 수 없습니다. <span className="font-mono-tabular">{ADMIN_EMAIL}</span> 계정으로 로그인해 주세요.
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#111111] text-white rounded-xl cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>다른 계정으로 전환</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-16 sm:py-20 space-y-6">
      <div className="bg-white border-2 border-[#111111] rounded-2xl p-8 sm:p-10 text-center shadow-[5px_5px_0_#111111] space-y-6">
        <div className="space-y-2">
          <h1 className="font-display text-3xl text-[#111111]">
            <BrushHighlight tone="peach">관리자 로그인 완료</BrushHighlight>
          </h1>
          <p className="text-sm text-[#52565E]">
            로그인됨: <span className="font-mono-tabular text-[#111111]">{user.email}</span>
          </p>
          <p className="text-sm text-[#52565E] leading-relaxed">
            상단 메뉴의 글쓰기 · 등록 버튼을 누르거나 각 페이지에서 바로 글을 수정·삭제할 수 있어요.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onOpenCreate}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-bold bg-[#6EE7B7] hover:bg-[#34D399] text-[#111111] border-2 border-[#111111] rounded-xl shadow-[2px_2px_0_#111111] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>글쓰기 · 등록</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-semibold bg-white border-2 border-[#111111] rounded-xl shadow-[2px_2px_0_#111111] hover:bg-[#FEF08A] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>로그아웃</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`px-5 py-3.5 rounded-xl border-2 text-sm ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
              : 'bg-rose-50 border-rose-400 text-rose-900'
          }`}
          role="status"
        >
          {statusMsg.text}
        </div>
      )}

      {!isFromFirestore && (
        <div className="bg-[#FFFBEB] border-2 border-[#111111] rounded-2xl p-5 shadow-[4px_4px_0_#111111] flex flex-col gap-3 text-center">
          <p className="font-bold text-sm text-[#111111]">
            현재 기본 예시 콘텐츠가 표시 중이에요
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={handleSeedDatabase}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold text-white accent-bg border-2 border-[#111111] rounded-xl shadow-[2px_2px_0_#111111] cursor-pointer disabled:opacity-50"
          >
            <Database className="w-4 h-4" />
            <span>{busy ? '저장 중...' : '기본 데이터 DB에 저장'}</span>
          </button>
        </div>
      )}

      {missingStarterSites && (
        <div className="bg-[#ECFDF5] border-2 border-[#111111] rounded-2xl p-5 shadow-[4px_4px_0_#111111] flex flex-col gap-3 text-center">
          <p className="font-bold text-sm text-[#111111]">
            skaisrael.com · israelhanin.net 프로젝트를 DB에 추가할 수 있어요
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={handleSyncMissingProjects}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold text-[#111111] bg-[#6EE7B7] hover:bg-[#34D399] border-2 border-[#111111] rounded-xl shadow-[2px_2px_0_#111111] cursor-pointer disabled:opacity-50"
          >
            <Database className="w-4 h-4" />
            <span>{busy ? '추가 중...' : '새 프로젝트 DB에 추가'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
