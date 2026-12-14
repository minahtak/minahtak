import { ArrowUpRight, Settings } from 'lucide-react';
import type { AppSection, SiteProfile } from '../types';

interface FooterProps {
  profile: SiteProfile;
  isAdmin: boolean;
  onNavigate: (section: AppSection) => void;
}

export function Footer({ profile, isAdmin, onNavigate }: FooterProps) {
  const links = [
    { label: 'YouTube', url: profile.youtubeUrl },
    { label: 'Blog', url: profile.blogUrl },
    { label: 'GitHub', url: profile.githubUrl },
    { label: 'Instagram', url: profile.instagramUrl },
  ].filter((l) => Boolean(l.url && l.url.trim()));

  return (
    <footer className="border-t-2 border-[#111111] bg-[#FFFDF7] mt-16">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="font-display text-xl text-[#111111]">
            {profile.brandName}
          </p>
          <p className="text-sm text-[#52565E]">
            {profile.ownerName} · {profile.university}
          </p>
          <p className="text-xs text-[#6B6F76]">
            © {new Date().getFullYear()} {profile.brandName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm text-[#3A3D42]">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#111111] hover:underline underline-offset-4 transition-colors"
            >
              <span>{link.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              onNavigate('admin');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-white hover:bg-[#FEF08A] text-[#111111] border-2 border-[#111111] rounded-lg shadow-[2px_2px_0_#111111] cursor-pointer transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>{isAdmin ? '관리자 계정' : '관리자 로그인'}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
