import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { MapPin, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import worldData from 'world-atlas/countries-110m.json';
import {
  resolveCountryCoordinates,
  resolveCountryIsoId,
} from '../data/countryCoords';
import type { TravelLog } from '../types';
import { SafeImage } from './SafeImage';

interface WorldPinMapProps {
  logs: TravelLog[];
  onSelectLog: (log: TravelLog) => void;
}

type MapFocus = 'world' | 'middleEast' | 'europe' | 'asia';

const FOCUS_CONFIG: Record<
  MapFocus,
  { label: string; viewBox: string }
> = {
  world: { label: '세계 전체', viewBox: '0 20 960 460' },
  middleEast: { label: '중동 · 지중해', viewBox: '450 110 230 160' },
  europe: { label: '유럽', viewBox: '390 55 240 160' },
  asia: { label: '아시아', viewBox: '590 95 280 200' },
};

function toTimestampMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  if (typeof val === 'object' && val !== null && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return 0;
}

function getLogRecencyScore(log: TravelLog): number {
  const digits = (log.visitedAt || '').replace(/[^\d]/g, '');
  const year = Number(digits.slice(0, 4)) || 0;
  const month = Number(digits.slice(4, 6)) || 0;
  const day = Number(digits.slice(6, 8)) || 0;
  const dateScore = year * 10000 + month * 100 + day;
  const ts = Math.max(toTimestampMs(log.updatedAt), toTimestampMs(log.createdAt));
  return dateScore * 1e13 + ts;
}

function getCountryGroupKey(log: TravelLog): string {
  const iso = resolveCountryIsoId(log.country, log.countryKo);
  if (iso) return `iso:${iso}`;
  const label = (log.countryKo || log.country || log.city || log.id).trim().toLowerCase();
  return `name:${label}`;
}

export function WorldPinMap({ logs, onSelectLog }: WorldPinMapProps) {
  const [focus, setFocus] = useState<MapFocus>('world');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const countriesGeo = useMemo(() => {
    const topo = worldData as unknown as Topology;
    const obj = topo.objects.countries;
    return feature(topo, obj as never) as unknown as {
      features: Array<{ id?: string | number; properties?: { name?: string }; geometry: unknown }>;
    };
  }, []);

  const projection = useMemo(
    () => geoNaturalEarth1().scale(178).translate([480, 260]),
    []
  );

  const pathGenerator = useMemo(() => geoPath(projection), [projection]);

  const visitedIsoSet = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((log) => {
      const iso = resolveCountryIsoId(log.country, log.countryKo);
      if (iso) set.add(iso);
    });
    return set;
  }, [logs]);

  const pins = useMemo(() => {
    const grouped = new Map<string, { latestLog: TravelLog; count: number; score: number }>();

    for (const log of logs) {
      const key = getCountryGroupKey(log);
      const score = getLogRecencyScore(log);
      const existing = grouped.get(key);
      if (!existing) {
        grouped.set(key, { latestLog: log, count: 1, score });
      } else {
        existing.count += 1;
        if (score >= existing.score) {
          existing.latestLog = log;
          existing.score = score;
        }
      }
    }

    return Array.from(grouped.values())
      .sort((a, b) => a.score - b.score)
      .map(({ latestLog, count }) => {
        const coords = resolveCountryCoordinates(
          latestLog.country,
          latestLog.countryKo,
          latestLog.city,
          latestLog.continent
        );
        const projected = projection(coords);
        if (!projected) return null;
        return {
          log: latestLog,
          count,
          x: projected[0],
          y: projected[1],
        };
      })
      .filter((p): p is { log: TravelLog; count: number; x: number; y: number } => p !== null);
  }, [logs, projection]);

  const orderedPins = useMemo(() => {
    if (!hoveredId) return pins;
    return [...pins].sort((a, b) => {
      if (a.log.id === hoveredId) return 1;
      if (b.log.id === hoveredId) return -1;
      return 0;
    });
  }, [pins, hoveredId]);

  const hoveredPin = pins.find((p) => p.log.id === hoveredId) ?? null;

  return (
    <div className="bg-white border-2 border-[#111111] rounded-2xl shadow-[5px_5px_0_#111111] overflow-hidden">
      {/* Map Toolbar */}
      <div className="px-4 sm:px-6 py-3.5 border-b-2 border-[#111111] bg-[#FFFDF7] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#111111]">
          <MapPin className="w-4 h-4 accent-text" />
          <span>지도 위 핀을 누르면 여행 글이 열려요</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(FOCUS_CONFIG) as MapFocus[]).map((key) => {
            const active = focus === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFocus(key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'accent-bg text-white border-[#111111]'
                    : 'bg-white border-[#D6D3CD] text-[#4B5058] hover:border-[#111111] hover:text-[#111111]'
                }`}
              >
                {FOCUS_CONFIG[key].label}
              </button>
            );
          })}
          {focus !== 'world' && (
            <button
              type="button"
              onClick={() => setFocus('world')}
              className="p-1.5 text-[#52565E] hover:text-[#111111] cursor-pointer"
              title="전체 지도로 되돌리기"
              aria-label="전체 지도로 되돌리기"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* SVG Map Canvas */}
      <div className="relative bg-[#F5F9FC] w-full overflow-hidden">
        <svg
          viewBox={FOCUS_CONFIG[focus].viewBox}
          className="w-full h-[260px] sm:h-[380px] lg:h-[440px] select-none transition-all duration-300"
          role="img"
          aria-label="방문한 국가 핀 지도"
        >
          {/* Faint Notebook Grid Pattern */}
          <defs>
            <pattern
              id="diaryGrid"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="0.9" fill="#CBD5E1" opacity="0.65" />
            </pattern>
          </defs>
          <rect width="960" height="500" fill="url(#diaryGrid)" />

          {/* Country Shapes */}
          <g>
            {countriesGeo.features.map((feat, idx) => {
              const idStr = feat.id ? String(feat.id).padStart(3, '0') : '';
              const isVisited = idStr && visitedIsoSet.has(idStr);
              const d = pathGenerator(feat as never) || '';
              if (!d) return null;
              return (
                <path
                  key={`${idStr}-${idx}`}
                  d={d}
                  fill={isVisited ? '#FDE68A' : '#EFECE4'}
                  stroke={isVisited ? '#111111' : '#CFCBC2'}
                  strokeWidth={isVisited ? (focus === 'world' ? 1.1 : 0.7) : (focus === 'world' ? 0.55 : 0.35)}
                />
              );
            })}
          </g>

          {/* Interactive Country Pins (one per country, latest post on top) */}
          <g>
            {orderedPins.map(({ log, x, y }) => {
              const isHovered = hoveredId === log.id;
              const scale = focus === 'world' ? 1 : 0.52;
              return (
                <g
                  key={log.id}
                  transform={`translate(${x}, ${y}) scale(${scale})`}
                  onMouseEnter={() => setHoveredId(log.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onSelectLog(log)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${log.countryKo} ${log.city} 여행 글 읽기`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectLog(log);
                    }
                  }}
                >
                  {/* Pin Shadow */}
                  <ellipse cx="0" cy="2" rx="6" ry="2.5" fill="rgba(17,17,17,0.22)" />

                  {/* Pin Teardrop Marker */}
                  <g
                    transform={isHovered ? 'translate(0, -4) scale(1.16)' : 'translate(0, 0)'}
                    className="transition-transform duration-150"
                  >
                    <path
                      d="M0,0 C-7,-10 -12,-17 -12,-23 A12,12 0 1,1 12,-23 C12,-17 7,-10 0,0 Z"
                      fill="var(--site-accent)"
                      stroke="#111111"
                      strokeWidth="2.2"
                    />
                    <circle cx="0" cy="-23" r="4.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.5" />

                    {/* Country Sticker Label */}
                    <g transform="translate(15, -31)">
                      <rect
                        x="0"
                        y="0"
                        width={Math.max(54, log.countryKo.length * 13 + 18)}
                        height="22"
                        rx="6"
                        fill={isHovered ? '#111111' : '#FFFFFF'}
                        stroke="#111111"
                        strokeWidth="1.8"
                      />
                      <text
                        x="9"
                        y="15"
                        fontSize="11.5"
                        fontWeight="700"
                        fill={isHovered ? '#FFFFFF' : '#111111'}
                        style={{ fontFamily: "'Pretendard Variable', 'Pretendard', sans-serif" }}
                      >
                        {log.countryKo}
                      </text>
                    </g>
                  </g>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Floating Polaroid Preview on Hover (Desktop) */}
        {hoveredPin && (
          <div className="hidden sm:flex items-center gap-3 absolute left-4 bottom-4 bg-white border-2 border-[#111111] rounded-xl p-2.5 shadow-[4px_4px_0_#111111] max-w-xs pointer-events-none">
            <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-[#E4E2DC]">
              <SafeImage
                src={hoveredPin.log.coverImage}
                alt={hoveredPin.log.countryKo}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-mono-tabular text-[#6B6F76]">
                {hoveredPin.log.countryKo} · {hoveredPin.log.city} · {hoveredPin.log.visitedAt}
                {hoveredPin.count > 1 ? ` · 총 ${hoveredPin.count}개` : ''}
              </p>
              <p className="font-diary text-base text-[#111111] line-clamp-2 leading-tight mt-0.5">
                {hoveredPin.log.title}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
