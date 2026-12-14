import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_CAREER_ENTRIES,
  DEFAULT_CULTURE_ITEMS,
  DEFAULT_SITE_PROFILE,
  DEFAULT_TRAVEL_LOGS,
  getStarterSeedData,
} from '../data/defaultContent';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type {
  CareerCategory,
  CareerEntry,
  Continent,
  CultureItem,
  CultureType,
  SiteProfile,
  TravelLog,
} from '../types';

const CONTINENTS: Continent[] = [
  'Middle East',
  'Europe',
  'Asia',
  'Americas',
  'Oceania',
  'Africa',
];

const CULTURE_TYPES: CultureType[] = ['book', 'movie'];

const CAREER_CATEGORIES: CareerCategory[] = [
  'education',
  'leadership',
  'project',
  'youtube',
  'work',
];

function sanitizeText(val: string, maxLen: number, fallback = ''): string {
  const trimmed = (val ?? '').trim();
  if (!trimmed && fallback) return fallback.slice(0, maxLen);
  return trimmed.slice(0, maxLen);
}

export function generateSafeDocId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'doc';
  const rand = Math.random().toString(36).slice(2, 8);
  return `${cleanPrefix}-${Date.now()}-${rand}`;
}

const mediaDataUrlCache = new Map<string, string>();

export function getCachedMediaAssetUrl(src?: string): string | undefined {
  if (!src || !src.startsWith('media://')) return src;
  const assetId = src.slice('media://'.length);
  return mediaDataUrlCache.get(assetId);
}

export async function resolveMediaAssetUrl(src: string): Promise<string> {
  if (!src.startsWith('media://')) return src;
  const assetId = src.slice('media://'.length);
  const cached = mediaDataUrlCache.get(assetId);
  if (cached) return cached;

  try {
    const snap = await getDoc(doc(db, 'mediaAssets', assetId));
    if (snap.exists()) {
      const dataUrl = String(snap.data().dataUrl ?? '');
      if (dataUrl) {
        mediaDataUrlCache.set(assetId, dataUrl);
        return dataUrl;
      }
    }
  } catch (error) {
    console.error('Failed to resolve media asset:', error);
  }
  return '';
}

async function compressImageFile(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('이미지 파일을 불러올 수 없습니다.'));
      el.src = objectUrl;
    });

    const attempts: Array<{ maxDim: number; quality: number }> = [
      { maxDim: 1200, quality: 0.82 },
      { maxDim: 1000, quality: 0.74 },
      { maxDim: 840, quality: 0.64 },
      { maxDim: 680, quality: 0.56 },
    ];

    for (const { maxDim, quality } of attempts) {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('이미지 처리를 지원하지 않는 브라우저입니다.');
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (dataUrl.length <= 320000) {
        return dataUrl;
      }
    }
    throw new Error('사진 용량이 너무 큽니다. 다른 사진을 선택해 주세요.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadImageFile(file: File): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('관리자 로그인이 필요합니다.');
  if (!file.type.startsWith('image/')) {
    throw new Error('이미지 파일(JPG, PNG, WEBP 등)만 업로드할 수 있습니다.');
  }

  const dataUrl = await compressImageFile(file);
  const assetId = generateSafeDocId('img');
  try {
    await setDoc(doc(db, 'mediaAssets', assetId), {
      dataUrl,
      mimeType: 'image/jpeg',
      authorUid: uid,
      createdAt: serverTimestamp(),
    });
    mediaDataUrlCache.set(assetId, dataUrl);
    return `media://${assetId}`;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `mediaAssets/${assetId}`);
  }
}

export interface SiteDataBundle {
  profile: SiteProfile;
  travelLogs: TravelLog[];
  cultureItems: CultureItem[];
  careerEntries: CareerEntry[];
  isFromFirestore: boolean;
}

export async function fetchAllSiteData(isAdminView: boolean): Promise<SiteDataBundle> {
  let profile = DEFAULT_SITE_PROFILE;
  let hasProfileInDb = false;

  try {
    const profileSnap = await getDoc(doc(db, 'siteSettings', 'profile'));
    if (profileSnap.exists()) {
      hasProfileInDb = true;
      const d = profileSnap.data();
      profile = {
        brandName: String(d.brandName ?? DEFAULT_SITE_PROFILE.brandName),
        ownerName: String(d.ownerName ?? DEFAULT_SITE_PROFILE.ownerName),
        headline: String(d.headline ?? DEFAULT_SITE_PROFILE.headline),
        subheadline: String(d.subheadline ?? DEFAULT_SITE_PROFILE.subheadline),
        aboutBio: String(d.aboutBio ?? DEFAULT_SITE_PROFILE.aboutBio),
        university: String(d.university ?? DEFAULT_SITE_PROFILE.university),
        location: String(d.location ?? DEFAULT_SITE_PROFILE.location),
        accentColor: /^#[0-9A-Fa-f]{6}$/.test(String(d.accentColor ?? ''))
          ? String(d.accentColor)
          : DEFAULT_SITE_PROFILE.accentColor,
        youtubeUrl: String(d.youtubeUrl ?? ''),
        blogUrl: String(d.blogUrl ?? ''),
        githubUrl: String(d.githubUrl ?? ''),
        instagramUrl: String(d.instagramUrl ?? ''),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'siteSettings/profile');
  }

  let travelLogs: TravelLog[] = [];
  try {
    const travelQ = isAdminView
      ? query(collection(db, 'travelLogs'), limit(50))
      : query(
          collection(db, 'travelLogs'),
          where('published', '==', true),
          limit(50)
        );
    const snap = await getDocs(travelQ);
    travelLogs = snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          country: String(d.country ?? ''),
          countryKo: String(d.countryKo ?? ''),
          city: String(d.city ?? ''),
          continent: (CONTINENTS.includes(d.continent)
            ? d.continent
            : 'Middle East') as Continent,
          title: String(d.title ?? ''),
          excerpt: String(d.excerpt ?? ''),
          content: String(d.content ?? ''),
          visitedAt: String(d.visitedAt ?? ''),
          moodTag: String(d.moodTag ?? ''),
          coverImage: String(d.coverImage ?? ''),
          galleryImages: Array.isArray(d.galleryImages)
            ? d.galleryImages.map(String).slice(0, 6)
            : [],
          featured: Boolean(d.featured),
          published: Boolean(d.published),
          authorUid: String(d.authorUid ?? ''),
        };
      })
      .sort((a, b) => b.visitedAt.localeCompare(a.visitedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'travelLogs');
  }

  let cultureItems: CultureItem[] = [];
  try {
    const cultureQ = isAdminView
      ? query(collection(db, 'cultureItems'), limit(50))
      : query(
          collection(db, 'cultureItems'),
          where('published', '==', true),
          limit(50)
        );
    const snap = await getDocs(cultureQ);
    cultureItems = snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          type: (CULTURE_TYPES.includes(d.type) ? d.type : 'book') as CultureType,
          title: String(d.title ?? ''),
          creator: String(d.creator ?? ''),
          releaseYear: String(d.releaseYear ?? ''),
          genre: String(d.genre ?? ''),
          rating: Number(d.rating ?? 5),
          quote: String(d.quote ?? ''),
          review: String(d.review ?? ''),
          consumedAt: String(d.consumedAt ?? ''),
          coverImage: String(d.coverImage ?? ''),
          featured: Boolean(d.featured),
          published: Boolean(d.published),
          authorUid: String(d.authorUid ?? ''),
        };
      })
      .sort((a, b) => b.consumedAt.localeCompare(a.consumedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'cultureItems');
  }

  let careerEntries: CareerEntry[] = [];
  try {
    const careerQ = isAdminView
      ? query(collection(db, 'careerEntries'), limit(50))
      : query(
          collection(db, 'careerEntries'),
          where('published', '==', true),
          limit(50)
        );
    const snap = await getDocs(careerQ);
    careerEntries = snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          category: (CAREER_CATEGORIES.includes(d.category)
            ? d.category
            : 'project') as CareerCategory,
          title: String(d.title ?? ''),
          organization: String(d.organization ?? ''),
          role: String(d.role ?? ''),
          period: String(d.period ?? ''),
          metric: String(d.metric ?? ''),
          summary: String(d.summary ?? ''),
          details: String(d.details ?? ''),
          linkUrl: String(d.linkUrl ?? ''),
          coverImage: String(d.coverImage ?? ''),
          sortOrder: Number(d.sortOrder ?? 10),
          published: Boolean(d.published),
          authorUid: String(d.authorUid ?? ''),
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'careerEntries');
  }

  const hasAnyFirestoreDocs =
    hasProfileInDb ||
    travelLogs.length > 0 ||
    cultureItems.length > 0 ||
    careerEntries.length > 0;

  return {
    profile,
    travelLogs: travelLogs.length > 0 ? travelLogs : DEFAULT_TRAVEL_LOGS,
    cultureItems: cultureItems.length > 0 ? cultureItems : DEFAULT_CULTURE_ITEMS,
    careerEntries: careerEntries.length > 0 ? careerEntries : DEFAULT_CAREER_ENTRIES,
    isFromFirestore: hasAnyFirestoreDocs,
  };
}

export async function seedStarterContentToFirestore(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('관리자 로그인이 필요합니다.');

  const seed = getStarterSeedData();
  const batch = writeBatch(db);

  batch.set(doc(db, 'siteSettings', 'profile'), {
    brandName: sanitizeText(seed.profile.brandName, 60, 'Minahtak.com'),
    ownerName: sanitizeText(seed.profile.ownerName, 60, '탁민아 · Minah Tak'),
    headline: sanitizeText(seed.profile.headline, 200),
    subheadline: sanitizeText(seed.profile.subheadline, 400),
    aboutBio: sanitizeText(seed.profile.aboutBio, 2000),
    university: sanitizeText(seed.profile.university, 140),
    location: sanitizeText(seed.profile.location, 100),
    accentColor: /^#[0-9A-Fa-f]{6}$/.test(seed.profile.accentColor)
      ? seed.profile.accentColor
      : '#2563EB',
    youtubeUrl: sanitizeText(seed.profile.youtubeUrl, 300),
    blogUrl: sanitizeText(seed.profile.blogUrl, 300),
    githubUrl: sanitizeText(seed.profile.githubUrl, 300),
    instagramUrl: sanitizeText(seed.profile.instagramUrl, 300),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  });

  for (const log of seed.travelLogs) {
    batch.set(doc(db, 'travelLogs', log.id), {
      country: sanitizeText(log.country, 80),
      countryKo: sanitizeText(log.countryKo, 80),
      city: sanitizeText(log.city, 100),
      continent: log.continent,
      title: sanitizeText(log.title, 160),
      excerpt: sanitizeText(log.excerpt, 400),
      content: sanitizeText(log.content, 10000),
      visitedAt: sanitizeText(log.visitedAt, 32),
      moodTag: sanitizeText(log.moodTag, 60),
      coverImage: sanitizeText(log.coverImage, 500),
      galleryImages: log.galleryImages.slice(0, 6).map((u) => sanitizeText(u, 500)),
      featured: Boolean(log.featured),
      published: Boolean(log.published),
      authorUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const item of seed.cultureItems) {
    batch.set(doc(db, 'cultureItems', item.id), {
      type: item.type,
      title: sanitizeText(item.title, 160),
      creator: sanitizeText(item.creator, 120),
      releaseYear: sanitizeText(item.releaseYear, 16),
      genre: sanitizeText(item.genre, 60),
      rating: Math.min(5, Math.max(1, Number(item.rating))),
      quote: sanitizeText(item.quote, 300),
      review: sanitizeText(item.review, 5000),
      consumedAt: sanitizeText(item.consumedAt, 32),
      coverImage: sanitizeText(item.coverImage, 500),
      featured: Boolean(item.featured),
      published: Boolean(item.published),
      authorUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const entry of seed.careerEntries) {
    batch.set(doc(db, 'careerEntries', entry.id), {
      category: entry.category,
      title: sanitizeText(entry.title, 160),
      organization: sanitizeText(entry.organization, 140),
      role: sanitizeText(entry.role, 120),
      period: sanitizeText(entry.period, 60),
      metric: sanitizeText(entry.metric, 80),
      summary: sanitizeText(entry.summary, 400),
      details: sanitizeText(entry.details, 4000),
      linkUrl: sanitizeText(entry.linkUrl, 500),
      coverImage: sanitizeText(entry.coverImage, 500),
      sortOrder: Math.min(9999, Math.max(0, Number(entry.sortOrder))),
      published: Boolean(entry.published),
      authorUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}

export async function syncMissingStarterCareerEntries(
  existingIds: string[]
): Promise<number> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('관리자 로그인이 필요합니다.');

  const existingSet = new Set(existingIds);
  const missing = DEFAULT_CAREER_ENTRIES.filter((e) => !existingSet.has(e.id));
  if (missing.length === 0) return 0;

  const batch = writeBatch(db);
  for (const entry of missing) {
    batch.set(doc(db, 'careerEntries', entry.id), {
      category: entry.category,
      title: sanitizeText(entry.title, 160),
      organization: sanitizeText(entry.organization, 140),
      role: sanitizeText(entry.role, 120),
      period: sanitizeText(entry.period, 60),
      metric: sanitizeText(entry.metric, 80),
      summary: sanitizeText(entry.summary, 400),
      details: sanitizeText(entry.details, 4000),
      linkUrl: sanitizeText(entry.linkUrl, 500),
      coverImage: sanitizeText(entry.coverImage, 500),
      sortOrder: Math.min(9999, Math.max(0, Number(entry.sortOrder))),
      published: Boolean(entry.published),
      authorUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return missing.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_sync_career');
  }
}

export async function saveTravelLog(
  input: Omit<TravelLog, 'authorUid' | 'createdAt' | 'updatedAt'> & { isNew?: boolean }
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('관리자 로그인이 필요합니다.');

  const docId = input.isNew ? generateSafeDocId('travel') : input.id;
  const path = `travelLogs/${docId}`;

  const cleanGallery = (input.galleryImages || [])
    .map((u) => sanitizeText(u, 500))
    .filter(Boolean)
    .slice(0, 6);

  const basePayload = {
    country: sanitizeText(input.country, 80, 'Korea'),
    countryKo: sanitizeText(input.countryKo, 80, '대한민국'),
    city: sanitizeText(input.city, 100, '서울'),
    continent: CONTINENTS.includes(input.continent) ? input.continent : 'Asia',
    title: sanitizeText(input.title, 160, '제목 없는 여행 기록'),
    excerpt: sanitizeText(input.excerpt, 400, '여행의 짧은 요약입니다.'),
    content: sanitizeText(input.content, 10000, '여행 일기 내용입니다.'),
    visitedAt: sanitizeText(input.visitedAt, 32, '2026-12'),
    moodTag: sanitizeText(input.moodTag, 60),
    coverImage: sanitizeText(input.coverImage, 500),
    galleryImages: cleanGallery,
    featured: Boolean(input.featured),
    published: Boolean(input.published),
    updatedAt: serverTimestamp(),
  };

  try {
    const existingSnap = await getDoc(doc(db, 'travelLogs', docId));
    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'travelLogs', docId), basePayload);
    } else {
      await setDoc(doc(db, 'travelLogs', docId), {
        ...basePayload,
        authorUid: uid,
        createdAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(
      error,
      input.isNew ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function deleteTravelLog(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'travelLogs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `travelLogs/${id}`);
  }
}

export async function saveCultureItem(
  input: Omit<CultureItem, 'authorUid' | 'createdAt' | 'updatedAt'> & { isNew?: boolean }
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('관리자 로그인이 필요합니다.');

  const docId = input.isNew ? generateSafeDocId(input.type) : input.id;
  const path = `cultureItems/${docId}`;

  const basePayload = {
    type: CULTURE_TYPES.includes(input.type) ? input.type : 'book',
    title: sanitizeText(input.title, 160, '제목 미입력'),
    creator: sanitizeText(input.creator, 120, '저자/감독 미입력'),
    releaseYear: sanitizeText(input.releaseYear, 16, '2026'),
    genre: sanitizeText(input.genre, 60, '에세이'),
    rating: Math.min(5, Math.max(1, Number(input.rating) || 5)),
    quote: sanitizeText(input.quote, 300),
    review: sanitizeText(input.review, 5000, '감상 기록입니다.'),
    consumedAt: sanitizeText(input.consumedAt, 32, '2026-12'),
    coverImage: sanitizeText(input.coverImage, 500),
    featured: Boolean(input.featured),
    published: Boolean(input.published),
    updatedAt: serverTimestamp(),
  };

  try {
    const existingSnap = await getDoc(doc(db, 'cultureItems', docId));
    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'cultureItems', docId), basePayload);
    } else {
      await setDoc(doc(db, 'cultureItems', docId), {
        ...basePayload,
        authorUid: uid,
        createdAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(
      error,
      input.isNew ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function deleteCultureItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'cultureItems', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `cultureItems/${id}`);
  }
}

export async function saveCareerEntry(
  input: Omit<CareerEntry, 'authorUid' | 'createdAt' | 'updatedAt'> & { isNew?: boolean }
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('관리자 로그인이 필요합니다.');

  const docId = input.isNew ? generateSafeDocId('career') : input.id;
  const path = `careerEntries/${docId}`;

  const basePayload = {
    category: CAREER_CATEGORIES.includes(input.category)
      ? input.category
      : 'project',
    title: sanitizeText(input.title, 160, '이력 제목'),
    organization: sanitizeText(input.organization, 140, '소속 기관'),
    role: sanitizeText(input.role, 120, '역할'),
    period: sanitizeText(input.period, 60, '2026'),
    metric: sanitizeText(input.metric, 80),
    summary: sanitizeText(input.summary, 400, '주요 활동 요약입니다.'),
    details: sanitizeText(input.details, 4000),
    linkUrl: sanitizeText(input.linkUrl, 500),
    coverImage: sanitizeText(input.coverImage, 500),
    sortOrder: Math.min(9999, Math.max(0, Number(input.sortOrder) || 10)),
    published: Boolean(input.published),
    updatedAt: serverTimestamp(),
  };

  try {
    const existingSnap = await getDoc(doc(db, 'careerEntries', docId));
    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'careerEntries', docId), basePayload);
    } else {
      await setDoc(doc(db, 'careerEntries', docId), {
        ...basePayload,
        authorUid: uid,
        createdAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(
      error,
      input.isNew ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function deleteCareerEntry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'careerEntries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `careerEntries/${id}`);
  }
}

export async function saveSiteProfile(profile: SiteProfile): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('관리자 로그인이 필요합니다.');

  const payload = {
    brandName: sanitizeText(profile.brandName, 60, 'Minahtak.com'),
    ownerName: sanitizeText(profile.ownerName, 60, '탁민아 · Minah Tak'),
    headline: sanitizeText(profile.headline, 200, DEFAULT_SITE_PROFILE.headline),
    subheadline: sanitizeText(profile.subheadline, 400, DEFAULT_SITE_PROFILE.subheadline),
    aboutBio: sanitizeText(profile.aboutBio, 2000, DEFAULT_SITE_PROFILE.aboutBio),
    university: sanitizeText(profile.university, 140, DEFAULT_SITE_PROFILE.university),
    location: sanitizeText(profile.location, 100, DEFAULT_SITE_PROFILE.location),
    accentColor: /^#[0-9A-Fa-f]{6}$/.test(profile.accentColor)
      ? profile.accentColor
      : '#2563EB',
    youtubeUrl: sanitizeText(profile.youtubeUrl, 300),
    blogUrl: sanitizeText(profile.blogUrl, 300),
    githubUrl: sanitizeText(profile.githubUrl, 300),
    instagramUrl: sanitizeText(profile.instagramUrl, 300),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    const existingSnap = await getDoc(doc(db, 'siteSettings', 'profile'));
    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'siteSettings', 'profile'), payload);
    } else {
      await setDoc(doc(db, 'siteSettings', 'profile'), payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteSettings/profile');
  }
}
