export type Continent =
  | 'Middle East'
  | 'Europe'
  | 'Asia'
  | 'Americas'
  | 'Oceania'
  | 'Africa';

export type CultureType = 'book' | 'movie';

export type CareerCategory =
  | 'education'
  | 'leadership'
  | 'project'
  | 'youtube'
  | 'work';

export type AppSection =
  | 'home'
  | 'travel'
  | 'career'
  | 'culture'
  | 'create'
  | 'admin';

export type CreateCategory = 'travel' | 'career' | 'culture';

export interface TravelLog {
  id: string;
  country: string;
  countryKo: string;
  city: string;
  continent: Continent;
  title: string;
  excerpt: string;
  content: string;
  visitedAt: string;
  moodTag: string;
  coverImage: string;
  galleryImages: string[];
  featured: boolean;
  published: boolean;
  authorUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CultureItem {
  id: string;
  type: CultureType;
  title: string;
  creator: string;
  releaseYear: string;
  genre: string;
  rating: number;
  quote: string;
  review: string;
  consumedAt: string;
  coverImage: string;
  featured: boolean;
  published: boolean;
  authorUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CareerEntry {
  id: string;
  category: CareerCategory;
  title: string;
  organization: string;
  role: string;
  period: string;
  metric: string;
  summary: string;
  details: string;
  linkUrl: string;
  coverImage: string;
  sortOrder: number;
  published: boolean;
  authorUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteProfile {
  brandName: string;
  ownerName: string;
  headline: string;
  subheadline: string;
  aboutBio: string;
  university: string;
  location: string;
  accentColor: string;
  youtubeUrl: string;
  blogUrl: string;
  githubUrl: string;
  instagramUrl: string;
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface AccentPreset {
  id: string;
  name: string;
  hex: string;
  hoverHex: string;
  description: string;
}
