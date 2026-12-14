import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { AdminView } from './components/AdminView';
import { CareerView } from './components/CareerView';
import { CreatePostView } from './components/CreatePostView';
import { CultureView } from './components/CultureView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { TravelView } from './components/TravelView';
import {
  DEFAULT_CAREER_ENTRIES,
  DEFAULT_CULTURE_ITEMS,
  DEFAULT_SITE_PROFILE,
  DEFAULT_TRAVEL_LOGS,
} from './data/defaultContent';
import { ADMIN_EMAIL, auth } from './firebase';
import { fetchAllSiteData } from './services/firestoreService';
import type {
  AppSection,
  CareerEntry,
  CreateCategory,
  CultureItem,
  SiteProfile,
  TravelLog,
} from './types';

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(109, 40, 217, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function darkenHex(hex: string, factor = 0.85): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#5B21B6';
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [activeSection, setActiveSection] = useState<AppSection>('home');
  const [previousSection, setPreviousSection] = useState<AppSection>('home');
  const [createCategory, setCreateCategory] = useState<CreateCategory>('travel');

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isFromFirestore, setIsFromFirestore] = useState(false);

  const [profile, setProfile] = useState<SiteProfile>(DEFAULT_SITE_PROFILE);
  const [travelLogs, setTravelLogs] = useState<TravelLog[]>(DEFAULT_TRAVEL_LOGS);
  const [careerEntries, setCareerEntries] = useState<CareerEntry[]>(
    DEFAULT_CAREER_ENTRIES
  );
  const [cultureItems, setCultureItems] = useState<CultureItem[]>(
    DEFAULT_CULTURE_ITEMS
  );

  const [selectedTravel, setSelectedTravel] = useState<TravelLog | null>(null);

  const isAdmin = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadData = useCallback(async () => {
    if (!authReady) return;
    setLoading(true);
    setLoadError(null);
    try {
      const bundle = await fetchAllSiteData(isAdmin);
      setProfile(bundle.profile);
      setTravelLogs(bundle.travelLogs);
      setCareerEntries(bundle.careerEntries);
      setCultureItems(bundle.cultureItems);
      setIsFromFirestore(bundle.isFromFirestore);
    } catch (error) {
      console.error(error);
      setLoadError('데이터를 불러오는 중 일시적인 문제가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    const color = profile.accentColor || '#6D28D9';
    const root = document.documentElement;
    root.style.setProperty('--site-accent', color);
    root.style.setProperty('--site-accent-hover', darkenHex(color));
    root.style.setProperty('--site-accent-soft', hexToRgba(color, 0.1));
    root.style.setProperty('--site-accent-border', hexToRgba(color, 0.32));
  }, [profile.accentColor]);

  const handleOpenTravelFromHome = (log: TravelLog) => {
    setSelectedTravel(log);
    setActiveSection('travel');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCreate = (cat: CreateCategory) => {
    setPreviousSection(activeSection === 'create' ? 'home' : activeSection);
    setCreateCategory(cat);
    setSelectedTravel(null);
    setActiveSection('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col paper-dots text-[#111111]">
        <Navbar
          brandName={profile.brandName}
          activeSection={activeSection}
          onNavigate={(section) => {
            setSelectedTravel(null);
            setActiveSection(section);
          }}
          onOpenCreate={handleOpenCreate}
          isAdmin={isAdmin}
        />

        {loadError && (
          <div className="max-w-[1160px] mx-auto w-full px-4 sm:px-6 pt-4">
            <div className="bg-amber-50 border-2 border-amber-300 text-amber-900 rounded-xl px-4 py-3 text-sm flex items-center justify-between gap-4">
              <span>{loadError}</span>
              <button
                type="button"
                onClick={() => void loadData()}
                className="underline cursor-pointer shrink-0"
              >
                다시 시도
              </button>
            </div>
          </div>
        )}

        <main className="flex-1">
          {loading && activeSection !== 'home' ? (
            <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-20 text-center text-base text-[#6B6F76]">
              기록을 불러오는 중입니다...
            </div>
          ) : (
            <>
              {activeSection === 'home' && (
                <HomeView
                  profile={profile}
                  travelLogs={travelLogs}
                  onNavigate={(sec) => {
                    setActiveSection(sec);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onSelectTravel={handleOpenTravelFromHome}
                />
              )}

              {activeSection === 'travel' && (
                <TravelView
                  logs={travelLogs}
                  selectedLog={selectedTravel}
                  onSelectLog={setSelectedTravel}
                  isAdmin={isAdmin}
                  onOpenCreate={() => handleOpenCreate('travel')}
                  onRefresh={loadData}
                />
              )}

              {activeSection === 'career' && (
                <CareerView
                  entries={careerEntries}
                  isAdmin={isAdmin}
                  onOpenCreate={() => handleOpenCreate('career')}
                  onRefresh={loadData}
                />
              )}

              {activeSection === 'culture' && (
                <CultureView
                  items={cultureItems}
                  isAdmin={isAdmin}
                  onOpenCreate={() => handleOpenCreate('culture')}
                  onRefresh={loadData}
                />
              )}

              {activeSection === 'create' && (
                <CreatePostView
                  initialCategory={createCategory}
                  isAdmin={isAdmin}
                  onSuccessNavigate={(target) => {
                    setSelectedTravel(null);
                    setActiveSection(target);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onRefresh={loadData}
                  onCancel={() => {
                    setActiveSection(previousSection);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              )}

              {activeSection === 'admin' && (
                <AdminView
                  user={user}
                  isAdmin={isAdmin}
                  isFromFirestore={isFromFirestore}
                  careerEntries={careerEntries}
                  onOpenCreate={() => handleOpenCreate('travel')}
                  onRefresh={loadData}
                />
              )}
            </>
          )}
        </main>

        <Footer
          profile={profile}
          isAdmin={isAdmin}
          onNavigate={setActiveSection}
        />
      </div>
    </ErrorBoundary>
  );
}
