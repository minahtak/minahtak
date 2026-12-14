// Longitude, Latitude [lon, lat] lookup for automatic World Map pin placement
const COORD_TABLE: Record<string, [number, number]> = {
  // Middle East
  israel: [35.2137, 31.7683],
  '이스라엘': [35.2137, 31.7683],
  jerusalem: [35.2137, 31.7683],
  '예루살렘': [35.2137, 31.7683],
  telaviv: [34.7818, 32.0853],
  '텔아비브': [34.7818, 32.0853],
  jordan: [35.9106, 31.9454],
  '요르단': [35.9106, 31.9454],
  egypt: [31.2357, 30.0444],
  '이집트': [31.2357, 30.0444],
  turkey: [28.9784, 41.0082],
  turkiye: [28.9784, 41.0082],
  '터키': [28.9784, 41.0082],
  '튀르키예': [28.9784, 41.0082],
  uae: [55.2708, 25.2048],
  dubai: [55.2708, 25.2048],
  '두바이': [55.2708, 25.2048],
  '아랍에미리트': [55.2708, 25.2048],
  morocco: [-7.9811, 31.6295],
  '모로코': [-7.9811, 31.6295],

  // Europe
  portugal: [-9.1393, 38.7223],
  '포르투갈': [-9.1393, 38.7223],
  lisbon: [-9.1393, 38.7223],
  '리스본': [-9.1393, 38.7223],
  spain: [-3.7038, 40.4168],
  '스페인': [-3.7038, 40.4168],
  france: [2.3522, 48.8566],
  '프랑스': [2.3522, 48.8566],
  uk: [-0.1276, 51.5072],
  england: [-0.1276, 51.5072],
  '영국': [-0.1276, 51.5072],
  italy: [12.4964, 41.9028],
  '이탈리아': [12.4964, 41.9028],
  germany: [13.405, 52.52],
  '독일': [13.405, 52.52],
  switzerland: [8.5417, 47.3769],
  '스위스': [8.5417, 47.3769],
  austria: [16.3738, 48.2082],
  '오스트리아': [16.3738, 48.2082],
  czech: [14.4378, 50.0755],
  czechia: [14.4378, 50.0755],
  '체코': [14.4378, 50.0755],
  hungary: [19.0402, 47.4979],
  '헝가리': [19.0402, 47.4979],
  poland: [21.0122, 52.2297],
  '폴란드': [21.0122, 52.2297],
  greece: [23.7275, 37.9838],
  '그리스': [23.7275, 37.9838],
  netherlands: [4.9041, 52.3676],
  '네덜란드': [4.9041, 52.3676],
  belgium: [4.3517, 50.8503],
  '벨기에': [4.3517, 50.8503],
  denmark: [12.5683, 55.6761],
  '덴마크': [12.5683, 55.6761],
  sweden: [18.0686, 59.3293],
  '스웨덴': [18.0686, 59.3293],
  norway: [10.7522, 59.9139],
  '노르웨이': [10.7522, 59.9139],
  iceland: [-21.9426, 64.1466],
  '아이슬란드': [-21.9426, 64.1466],
  croatia: [15.9819, 45.815],
  '크로아티아': [15.9819, 45.815],

  // Asia
  korea: [126.978, 37.5665],
  'south korea': [126.978, 37.5665],
  '한국': [126.978, 37.5665],
  '대한민국': [126.978, 37.5665],
  japan: [135.7681, 35.0116],
  '일본': [135.7681, 35.0116],
  tokyo: [139.6917, 35.6895],
  '도쿄': [139.6917, 35.6895],
  kyoto: [135.7681, 35.0116],
  '교토': [135.7681, 35.0116],
  taiwan: [121.5654, 25.033],
  '대만': [121.5654, 25.033],
  china: [116.4074, 39.9042],
  '중국': [116.4074, 39.9042],
  hongkong: [114.1694, 22.3193],
  '홍콩': [114.1694, 22.3193],
  thailand: [100.5018, 13.7563],
  '태국': [100.5018, 13.7563],
  vietnam: [105.8342, 21.0278],
  '베트남': [105.8342, 21.0278],
  singapore: [103.8198, 1.3521],
  '싱가포르': [103.8198, 1.3521],
  indonesia: [115.1889, -8.4095],
  bali: [115.1889, -8.4095],
  '인도네시아': [115.1889, -8.4095],
  philippines: [120.9842, 14.5995],
  '필리핀': [120.9842, 14.5995],
  malaysia: [101.6869, 3.139],
  '말레이시아': [101.6869, 3.139],
  india: [77.209, 28.6139],
  '인도': [77.209, 28.6139],
  mongolia: [106.9057, 47.8864],
  '몽골': [106.9057, 47.8864],

  // Americas & Oceania
  usa: [-74.006, 40.7128],
  'united states': [-74.006, 40.7128],
  '미국': [-74.006, 40.7128],
  canada: [-79.3832, 43.6532],
  '캐나다': [-79.3832, 43.6532],
  mexico: [-99.1332, 19.4326],
  '멕시코': [-99.1332, 19.4326],
  brazil: [-43.1729, -22.9068],
  '브라질': [-43.1729, -22.9068],
  peru: [-77.0428, -12.0464],
  '페루': [-77.0428, -12.0464],
  australia: [151.2093, -33.8688],
  '호주': [151.2093, -33.8688],
  'new zealand': [174.7633, -36.8485],
  '뉴질랜드': [174.7633, -36.8485],
};

// Maps English/Korean country names to ISO 3166-1 numeric codes used in world-atlas
export const COUNTRY_ISO_NUMERIC: Record<string, string> = {
  israel: '376',
  '이스라엘': '376',
  portugal: '620',
  '포르투갈': '620',
  japan: '392',
  '일본': '392',
  korea: '410',
  'south korea': '410',
  '한국': '410',
  '대한민국': '410',
  spain: '724',
  '스페인': '724',
  france: '250',
  '프랑스': '250',
  uk: '826',
  '영국': '826',
  italy: '380',
  '이탈리아': '380',
  germany: '276',
  '독일': '276',
  switzerland: '756',
  '스위스': '756',
  austria: '040',
  '오스트리아': '040',
  czech: '203',
  czechia: '203',
  '체코': '203',
  greece: '300',
  '그리스': '300',
  turkey: '792',
  turkiye: '792',
  '튀르키예': '792',
  '터키': '792',
  jordan: '400',
  '요르단': '400',
  egypt: '818',
  '이집트': '818',
  thailand: '764',
  '태국': '764',
  vietnam: '704',
  '베트남': '704',
  taiwan: '158',
  '대만': '158',
  usa: '840',
  '미국': '840',
  canada: '124',
  '캐나다': '124',
  australia: '036',
  '호주': '036',
};

const CONTINENT_FALLBACK: Record<string, [number, number]> = {
  'Middle East': [38.0, 30.0],
  Europe: [10.0, 48.5],
  Asia: [115.0, 30.0],
  Americas: [-80.0, 25.0],
  Oceania: [145.0, -28.0],
  Africa: [20.0, 5.0],
};

export function resolveCountryCoordinates(
  country: string,
  countryKo: string,
  city: string,
  continent: string
): [number, number] {
  const keys = [city, countryKo, country]
    .map((s) => (s || '').trim().toLowerCase())
    .filter(Boolean);

  for (const k of keys) {
    if (COORD_TABLE[k]) return COORD_TABLE[k];
    for (const [entryKey, coords] of Object.entries(COORD_TABLE)) {
      if (k.includes(entryKey) || entryKey.includes(k)) {
        return coords;
      }
    }
  }

  return CONTINENT_FALLBACK[continent] ?? [15.0, 25.0];
}

export function resolveCountryIsoId(country: string, countryKo: string): string | null {
  const keys = [countryKo, country]
    .map((s) => (s || '').trim().toLowerCase())
    .filter(Boolean);

  for (const k of keys) {
    if (COUNTRY_ISO_NUMERIC[k]) return COUNTRY_ISO_NUMERIC[k];
  }
  return null;
}
