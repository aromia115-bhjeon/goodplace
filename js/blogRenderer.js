/**
 * 수집된 5곳의 인기 명소 데이터를 마치 직접 여행을 다녀온 듯한
 * 1인칭 여행 블로그 포스트 HTML로 렌더링합니다.
 */

const STOP_MOODS = [
  {
    timeLabel: "09:30 AM · 오전의 산책",
    opener: (name) => `여행의 첫 발걸음을 ${name}에서 시작했습니다. 맑은 아침 공기 속에서 마주한 풍경은 이곳에 도착했다는 실감을 단번에 안겨줍니다.`,
    tip: "햇살이 부드러운 오전 시간대에 방문하면 한결 여유롭게 사진을 남길 수 있습니다."
  },
  {
    timeLabel: "12:00 PM · 한낮의 발견",
    opener: (name) => `점심 무렵 찾아간 곳은 ${name}입니다. 많은 여행자들이 왜 이곳을 필수 코스로 꼽는지, 입구에 들어서자마자 고개가 끄덕여졌습니다.`,
    tip: "주변 로컬 식당이나 카페와 함께 동선을 묶으면 알찬 한낮 일정을 보낼 수 있습니다."
  },
  {
    timeLabel: "15:00 PM · 오후의 하이라이트",
    opener: (name) => `오후의 햇살이 가장 깊어질 때 ${name}에 닿았습니다. 발길 닿는 곳마다 감탄이 터져 나오는, 이번 여행에서 가장 빛났던 순간 중 하나입니다.`,
    tip: "공간이 넓고 볼거리가 풍부하니 편안한 신발을 신고 천천히 둘러보는 것을 추천합니다."
  },
  {
    timeLabel: "17:30 PM · 노을 질 무렵",
    opener: (name) => `해가 기울기 시작하는 늦은 오후, ${name}의 분위기는 한층 더 서정적으로 물듭니다. 잠시 멈춰 서서 바람과 빛의 변화를 온전히 느껴보았습니다.`,
    tip: "일몰 전후 골든아워에 맞춰 방문하면 가장 드라마틱한 풍경을 감상할 수 있습니다."
  },
  {
    timeLabel: "20:00 PM · 밤의 여운",
    opener: (name) => `하루의 여정을 마무리하며 찾은 마지막 장소는 ${name}입니다. 낮과는 또 다른 온도와 불빛이 하루의 피로를 기분 좋은 여운으로 바꿔주었습니다.`,
    tip: "야경이나 저녁 분위기를 즐기며 여행의 마지막 페이지를 천천히 정리해 보세요."
  }
];

const FALLBACK_SVG =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#264653"/>
          <stop offset="100%" stop-color="#d95d39"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g)"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="28" opacity="0.85">Goodplace Travel Photo</text>
    </svg>`
  );

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function summarizeExtract(text, maxLength = 230) {
  if (!text) return "";
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLength) return cleaned;
  const cut = cleaned.slice(0, maxLength);
  const lastPeriod = Math.max(cut.lastIndexOf("."), cut.lastIndexOf("다."));
  if (lastPeriod > 90) {
    return cut.slice(0, lastPeriod + 1);
  }
  return `${cut.trim()}...`;
}

export function renderTravelBlog(container, data) {
  const { query, destination, spots } = data;
  const today = new Date().toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  const heroImgSrc = destination.heroImage || spots[0]?.image || FALLBACK_SVG;
  const destSummary = summarizeExtract(destination.extract, 280);

  const tocLinksHtml = spots
    .map(
      (spot, idx) =>
        `<a class="toc-link" href="#stop-${idx + 1}">0${idx + 1}. ${escapeHtml(spot.title)}</a>`
    )
    .join("");

  const stopsHtml = spots
    .map((spot, idx) => {
      const mood = STOP_MOODS[idx % STOP_MOODS.length];
      const imgSrc = spot.image || heroImgSrc || FALLBACK_SVG;
      const factText = summarizeExtract(spot.extract, 240);

      return `
        <section class="stop-card" id="stop-${idx + 1}">
          <div class="stop-media">
            <img
              src="${escapeHtml(imgSrc)}"
              alt="${escapeHtml(spot.title)} 풍경 사진"
              loading="lazy"
              onerror="this.onerror=null;this.src='${FALLBACK_SVG}';"
            />
            <span class="stop-number-badge">STOP 0${idx + 1}</span>
          </div>
          <div class="stop-content">
            <span class="stop-time">${mood.timeLabel}</span>
            <h3 class="stop-title">${escapeHtml(spot.title)}</h3>
            <p class="stop-story">${escapeHtml(mood.opener(spot.title))}</p>
            <p class="stop-fact">${escapeHtml(factText)}</p>
            <div class="stop-tip">
              <strong>Traveler's Note:</strong> ${escapeHtml(mood.tip)}
            </div>
            <a class="stop-source-link" href="${escapeHtml(spot.url)}" target="_blank" rel="noopener noreferrer">
              장소 정보 더 알아보기 →
            </a>
          </div>
        </section>
      `;
    })
    .join("");

  container.innerHTML = `
    <header class="blog-hero">
      <img
        class="blog-hero-bg"
        src="${escapeHtml(heroImgSrc)}"
        alt="${escapeHtml(query)} 대표 여행 사진"
        onerror="this.onerror=null;this.src='${FALLBACK_SVG}';"
      />
      <div class="blog-hero-overlay"></div>
      <div class="container blog-hero-content">
        <span class="blog-kicker">GOODPLACE TRAVELOGUE · TOP ${spots.length}</span>
        <h1 class="blog-title">${escapeHtml(query)}, 발길 닿는 대로 걸었던 다섯 곳의 기록</h1>
        <p class="blog-subtitle">
          대중이 가장 사랑하는 ${escapeHtml(destination.title)}의 인기 명소 ${spots.length}곳을 따라 떠난 하루 여행기
        </p>
        <div class="blog-meta">
          <span>📅 ${escapeHtml(today)} 발행</span>
          <span>📍 추천 코스 ${spots.length}곳</span>
          <span>📷 실시간 웹 검색 큐레이션</span>
        </div>
      </div>
    </header>

    <nav class="blog-toc" aria-label="여행 코스 목차">
      <div class="container toc-inner">
        <span class="toc-label">오늘의 루트:</span>
        ${tocLinksHtml}
      </div>
    </nav>

    <div class="container blog-body">
      <section class="blog-prologue">
        <h2>프롤로그 · ${escapeHtml(query)}(으)로 떠나는 설렘</h2>
        <p>
          오랫동안 마음속에 담아두었던 <strong>${escapeHtml(query)}</strong> 여행을 드디어 글로 꺼내어 봅니다.
          처음 도착한 순간부터 마지막 밤의 불빛을 마주할 때까지, 여행자들이 가장 많이 찾고 사랑하는
          다섯 곳의 명소를 차근차근 걸어보았습니다.
        </p>
        <p>${escapeHtml(destSummary)}</p>
      </section>

      <div class="stops-list">
        ${stopsHtml}
      </div>

      <section class="blog-epilogue">
        <h2>여행을 마치며</h2>
        <p>
          ${escapeHtml(query)}의 다섯 곳을 따라 걸으며 마주한 풍경과 바람은 오래도록 기억에 남을 것 같습니다.
          다음 여행지에서는 또 어떤 이야기가 기다리고 있을까요?
        </p>
        <button type="button" class="btn-primary" id="epilogueSearchAgainBtn">
          새로운 여행지 떠나기
        </button>
      </section>
    </div>
  `;
}
