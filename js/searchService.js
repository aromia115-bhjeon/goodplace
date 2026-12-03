/**
 * 실시간 웹 검색 서비스 (순수 클라이언트 사이드 CORS API 활용)
 * - Wikipedia (ko / en) API: 여행지 정보, GeoSearch 주변 명소, Pageviews 인기도
 * - Wikimedia Commons API: 실제 여행지/명소 사진 검색
 * - OpenStreetMap Nominatim: 좌표 보조 검색
 */

const EXCLUDE_TITLE_PATTERNS = [
  /목록$/,
  /행정\s?구역/,
  /선거구/,
  /^(분류|틀|위키백과|파일):/,
  /(특별자치도|광역시|특별시)$/,
  /(흑우|흑돼지)$/,
  /(세계\s?대전|전쟁|전투|사변|혁명|조약)$/,
  /(초등학교|중학교|고등학교|대학교|대학원)$/,
  /(경찰서|소방서|우체국|세무서|법원|교도소|보건소|병원)$/,
  /(나들목|분기점|휴게소|터널|대교|교차로)$/,
  /^(대한민국|일본|프랑스|미국|이탈리아|태국)의/,
  /(시|군|구|읍|면|동|리)의\s/,
  /\d{4}년/
];

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const TOURIST_KEYWORDS = [
  "관광", "명소", "유네스코", "세계유산", "공원", "해변", "해수욕장",
  "박물관", "미술관", "궁전", "궁", "사찰", "신사", "성당", "타워",
  "전망", "시장", "마을", "폭포", "산", "섬", "호수", "광장", "랜드마크",
  "박람회", "다리", "거리", "박물", "유적", "국립공원", "수목원",
  "tourist", "landmark", "museum", "park", "palace", "temple", "beach", "tower", "square"
];

function buildApiUrl(base, params) {
  const url = new URL(base);
  url.searchParams.set("origin", "*");
  url.searchParams.set("format", "json");
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, String(v));
  }
  return url.toString();
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

function sumPageviews(pageviewsObj) {
  if (!pageviewsObj || typeof pageviewsObj !== "object") return 0;
  return Object.values(pageviewsObj).reduce((acc, val) => acc + (Number(val) || 0), 0);
}

function isLikelyAdminOrStation(title, destinationName) {
  const clean = title.trim();
  if (clean === destinationName.trim()) return true;
  if (EXCLUDE_TITLE_PATTERNS.some((re) => re.test(clean))) return true;
  // 단순 지하철역이나 일반 동/구 단위 제외 (단, 유명 관광지 키워드가 없으면)
  if (/(역|동|구|군|시)$/.test(clean) && clean.length <= 6) {
    return true;
  }
  return false;
}

export function isGoodPhotoUrl(url) {
  if (!url) return false;
  const lower = url.toLowerCase();
  if (
    lower.includes(".svg") ||
    lower.includes("locator") ||
    lower.includes("map") ||
    lower.includes("bathymetry") ||
    lower.includes("flag_of") ||
    lower.includes("coat_of_arms") ||
    lower.includes("emblem")
  ) {
    return false;
  }
  return true;
}

function getDestinationStem(destination) {
  return destination.trim().replace(/(특별자치도|광역시|특별시|도|시|군)$/, "");
}

function scoreCandidate(page, destInfo, rawQuery, isGeoMatch = false) {
  const title = page.title || "";
  const extract = page.extract || "";
  if (!extract || extract.length < 25) return -1;
  if (page.pageprops?.disambiguation !== undefined) return -1;
  if (isLikelyAdminOrStation(title, destInfo.title)) return -1;

  // 지명/장소만 허용: 좌표가 없는 일반 개념·역사·사건 문서는 제외
  const coord = page.coordinates?.[0];
  if (!coord) return -1;

  // 목적지 중심 좌표에서 80km 이상 떨어진 곳은 제외
  if (destInfo.lat !== null && destInfo.lon !== null) {
    const dist = haversineKm(destInfo.lat, destInfo.lon, coord.lat, coord.lon);
    if (dist > 80) return -1;
  }

  const views = sumPageviews(page.pageviews);
  let score = Math.log10(views + 10) * 18;

  if (isGeoMatch) score += 35;

  // 여행지 이름(어근)이 설명에 직접 포함되면 해당 지역 명소일 확률이 높음
  const stem = getDestinationStem(destInfo.title) || getDestinationStem(rawQuery);
  if (stem && (extract.includes(stem) || title.includes(stem))) {
    score += 22;
  }

  if (isGoodPhotoUrl(page.thumbnail?.source)) score += 28;
  if (extract.length > 100) score += 10;

  const combined = `${title} ${extract}`.toLowerCase();
  for (const kw of TOURIST_KEYWORDS) {
    if (combined.includes(kw)) {
      score += 7;
    }
  }

  return score;
}

/**
 * Wikimedia Commons에서 키워드에 맞는 실제 사진 URL을 검색합니다.
 */
export async function searchWikimediaPhoto(query) {
  try {
    const url = buildApiUrl("https://commons.wikimedia.org/w/api.php", {
      action: "query",
      generator: "search",
      gsrnamespace: 6,
      gsrsearch: `${query} filetype:bitmap`,
      gsrlimit: 6,
      prop: "imageinfo",
      iiprop: "url|mime",
      iiurlwidth: 1000
    });

    const data = await fetchJson(url);
    const pages = Object.values(data?.query?.pages || {});
    for (const p of pages) {
      const info = p.imageinfo?.[0];
      if (!info) continue;
      const mime = info.mime || "";
      const candidateUrl = info.thumburl || info.url;
      if (
        (mime === "image/jpeg" || mime === "image/png" || mime === "image/webp") &&
        isGoodPhotoUrl(candidateUrl)
      ) {
        return candidateUrl;
      }
    }
  } catch {
    // 사진 검색 실패 시 null 반환 (호출측에서 대체 이미지 처리)
  }
  return null;
}

function isValidPlacePage(page) {
  if (!page || page.missing !== undefined) return false;
  if (page.pageprops?.disambiguation !== undefined) return false;
  if (/(세계\s?대전|전쟁|전투|사변)$/.test(page.title || "")) return false;
  return Boolean(page.coordinates?.length);
}

async function fetchDestinationSummary(destination) {
  const placeTitleCandidates = [
    `${destination}광역시`,
    `${destination}특별시`,
    `${destination}특별자치시`,
    `${destination}특별자치도`,
    `${destination}시`,
    `${destination}군`,
    `${destination}도`,
    destination
  ].join("|");

  const exactPlaceUrl = buildApiUrl("https://ko.wikipedia.org/w/api.php", {
    action: "query",
    redirects: 1,
    titles: placeTitleCandidates,
    prop: "coordinates|pageimages|extracts|info|pageprops",
    inprop: "url",
    pithumbsize: 1400,
    exintro: 1,
    explaintext: 1
  });

  const searchPlaceUrl = buildApiUrl("https://ko.wikipedia.org/w/api.php", {
    action: "query",
    generator: "search",
    gsrsearch: `${destination} 지명 OR 도시 OR 지역`,
    gsrlimit: 6,
    prop: "coordinates|pageimages|extracts|info|pageprops",
    inprop: "url",
    pithumbsize: 1400,
    exintro: 1,
    explaintext: 1
  });

  const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=3&accept-language=ko&q=${encodeURIComponent(destination)}`;

  const [exactRes, searchRes, nomRes] = await Promise.allSettled([
    fetchJson(exactPlaceUrl),
    fetchJson(searchPlaceUrl),
    fetchJson(nomUrl)
  ]);

  const exactPages = exactRes.status === "fulfilled"
    ? Object.values(exactRes.value?.query?.pages || {}).filter(isValidPlacePage)
    : [];
  const searchPages = searchRes.status === "fulfilled"
    ? Object.values(searchRes.value?.query?.pages || {}).filter(isValidPlacePage)
    : [];
  const nomData = nomRes.status === "fulfilled" ? nomRes.value : [];

  let mainPage =
    exactPages.find((p) => p.title.startsWith(destination)) ||
    exactPages[0] ||
    searchPages.find((p) => p.title.replace(/\s+/g, "").includes(destination.replace(/\s+/g, ""))) ||
    searchPages[0] ||
    null;

  let lat = mainPage?.coordinates?.[0]?.lat ?? null;
  let lon = mainPage?.coordinates?.[0]?.lon ?? null;

  if ((lat === null || lon === null) && nomData?.[0]) {
    lat = parseFloat(nomData[0].lat);
    lon = parseFloat(nomData[0].lon);
  }

  if (lat === null || lon === null) {
    throw new Error(`'${destination}'에 해당하는 지명(여행지)을 찾을 수 없습니다. 도시나 지역 이름으로 입력해 주세요.`);
  }

  let heroImage = isGoodPhotoUrl(mainPage?.thumbnail?.source) ? mainPage.thumbnail.source : null;
  if (!heroImage) {
    heroImage = await searchWikimediaPhoto(`${mainPage?.title || destination} landmark`);
  }

  return {
    title: mainPage?.title || nomData?.[0]?.name || destination,
    extract: mainPage?.extract || `${destination}은(는) 다채로운 매력과 이야기가 살아 숨 쉬는 여행지입니다.`,
    url: mainPage?.fullurl || `https://ko.wikipedia.org/wiki/${encodeURIComponent(mainPage?.title || destination)}`,
    lat,
    lon,
    heroImage
  };
}

async function fetchWikipediaCandidates(lang, params) {
  const url = buildApiUrl(`https://${lang}.wikipedia.org/w/api.php`, {
    action: "query",
    prop: "coordinates|pageimages|extracts|pageviews|info|pageprops",
    inprop: "url",
    pithumbsize: 1000,
    exintro: 1,
    explaintext: 1,
    pvipdays: 30,
    ...params
  });

  const data = await fetchJson(url);
  return Object.values(data?.query?.pages || {});
}

/**
 * 여행지를 입력받아 기본 정보 + 대중적 인기 명소 5곳 + 사진을 반환합니다.
 */
export async function searchTravelDestination(destination, onProgress) {
  const cleanQuery = destination.trim();
  if (!cleanQuery) {
    throw new Error("여행 장소를 입력해 주세요.");
  }

  onProgress?.("여행지 정보 탐색 중", `'${cleanQuery}'의 위치와 대표 풍경을 찾고 있습니다.`);
  const destInfo = await fetchDestinationSummary(cleanQuery);

  onProgress?.("가볼만한 명소 검색 중", "대중적으로 사랑받는 인기 명소들을 모으고 있습니다.");
  const placeSearchTerm = destInfo.title;
  const tasks = [
    fetchWikipediaCandidates("ko", {
      generator: "search",
      gsrsearch: `${placeSearchTerm} 명소 OR 관광 OR 공원 OR 해수욕장 OR 박물관 OR 사찰`,
      gsrlimit: 20
    }),
    fetchWikipediaCandidates("ko", {
      generator: "search",
      gsrsearch: `${placeSearchTerm} 가볼만한곳 OR 랜드마크`,
      gsrlimit: 12
    })
  ];

  if (destInfo.lat !== null && destInfo.lon !== null) {
    tasks.push(
      fetchWikipediaCandidates("ko", {
        generator: "geosearch",
        ggscoord: `${destInfo.lat}|${destInfo.lon}`,
        ggsradius: 10000,
        ggslimit: 35
      }).then((pages) => pages.map((p) => ({ ...p, _isGeo: true })))
    );
  }

  const results = await Promise.allSettled(tasks);
  let allPages = results
    .filter((r) => r.status === "fulfilled")
    .flatMap((r) => r.value);

  // 한국어 후보가 적으면 영어 위키백과 GeoSearch 보조
  const uniqueKo = new Map();
  for (const p of allPages) {
    const prev = uniqueKo.get(p.title);
    if (!prev || p._isGeo) {
      uniqueKo.set(p.title, p);
    }
  }

  if (uniqueKo.size < 8 && destInfo.lat !== null && destInfo.lon !== null) {
    try {
      const enPages = await fetchWikipediaCandidates("en", {
        generator: "geosearch",
        ggscoord: `${destInfo.lat}|${destInfo.lon}`,
        ggsradius: 10000,
        ggslimit: 25
      });
      for (const p of enPages) {
        if (!uniqueKo.has(p.title)) uniqueKo.set(p.title, { ...p, _isGeo: true });
      }
    } catch {
      // ignore
    }
  }

  // 인기도 기반 점수 산정 및 상위 5곳 선정 (지명·좌표 검증 포함)
  const scored = Array.from(uniqueKo.values())
    .map((page) => ({
      page,
      score: scoreCandidate(page, destInfo, cleanQuery, Boolean(page._isGeo))
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  if (scored.length === 0) {
    throw new Error(`'${cleanQuery}'에 대한 충분한 여행 명소 정보를 찾지 못했습니다. 도시나 지역 이름으로 다시 검색해 보세요.`);
  }

  onProgress?.("여행 사진 매칭 중", "선정된 5곳의 명소에 어울리는 실제 사진을 가져오고 있습니다.");

  const spots = await Promise.all(
    scored.map(async ({ page }) => {
      let photo = isGoodPhotoUrl(page.thumbnail?.source) ? page.thumbnail.source : null;
      if (!photo) {
        photo = await searchWikimediaPhoto(`${page.title} ${cleanQuery}`);
      }
      if (!photo) {
        photo = await searchWikimediaPhoto(page.title);
      }

      return {
        title: page.title,
        extract: page.extract,
        url: page.fullurl || `https://ko.wikipedia.org/wiki/${encodeURIComponent(page.title)}`,
        image: photo || destInfo.heroImage || null,
        views: sumPageviews(page.pageviews)
      };
    })
  );

  return {
    query: cleanQuery,
    destination: destInfo,
    spots
  };
}
