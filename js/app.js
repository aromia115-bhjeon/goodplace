import {
  DOMESTIC_TOP_10,
  INTERNATIONAL_TOP_10,
  DOMESTIC_SOURCE,
  INTERNATIONAL_SOURCE,
  QUICK_CHIPS
} from "./presets.js";
import { searchTravelDestination, searchWikimediaPhoto, isGoodPhotoUrl } from "./searchService.js";
import { renderTravelBlog } from "./blogRenderer.js";

const searchForm = document.getElementById("searchForm");
const destinationInput = document.getElementById("destinationInput");
const searchSubmitBtn = document.getElementById("searchSubmitBtn");
const searchStatus = document.getElementById("searchStatus");
const statusTitle = document.getElementById("statusTitle");
const statusDetail = document.getElementById("statusDetail");
const searchError = document.getElementById("searchError");

const landingSection = document.getElementById("landingSection");
const blogSection = document.getElementById("blogSection");
const backToLandingBtn = document.getElementById("backToLandingBtn");
const brandHome = document.getElementById("brandHome");

const quickChipsContainer = document.getElementById("quickChips");
const domesticGrid = document.getElementById("domesticGrid");
const internationalGrid = document.getElementById("internationalGrid");
const domesticSourceLink = document.getElementById("domesticSourceLink");
const internationalSourceLink = document.getElementById("internationalSourceLink");

function renderTop10Group(gridEl, items, prefix) {
  gridEl.innerHTML = items
    .map(
      (item, idx) => `
      <button type="button" class="preview-card" data-destination="${item.name}">
        <div class="preview-card-thumb">
          <img id="${prefix}-img-${idx}" alt="${item.name} 여행지 사진" loading="lazy" />
          <span class="preview-card-badge">TOP ${item.rank} · ${item.region}</span>
        </div>
        <div class="preview-card-body">
          <h3>${item.name}</h3>
          <p>${item.tagline}</p>
        </div>
      </button>
    `
    )
    .join("");

  gridEl.addEventListener("click", (e) => {
    const card = e.target.closest("[data-destination]");
    if (!card) return;
    const dest = card.dataset.destination;
    destinationInput.value = dest;
    runDestinationSearch(dest);
  });
}

async function hydratePreviewThumbnails(items, prefix) {
  const titles = items.map((d) => d.wikiTitle).join("|");
  try {
    const res = await fetch(
      `https://ko.wikipedia.org/w/api.php?origin=*&format=json&action=query&redirects=1&titles=${encodeURIComponent(
        titles
      )}&prop=pageimages&pithumbsize=800`
    );
    const data = await res.json();

    const normalizedMap = new Map();
    for (const n of data?.query?.normalized || []) {
      normalizedMap.set(n.from, n.to);
    }
    const redirectMap = new Map();
    for (const rd of data?.query?.redirects || []) {
      redirectMap.set(rd.from, rd.to);
    }
    const pagesByTitle = new Map();
    for (const p of Object.values(data?.query?.pages || {})) {
      pagesByTitle.set(p.title, p);
    }

    await Promise.all(
      items.map(async (item, idx) => {
        let resolvedTitle = normalizedMap.get(item.wikiTitle) || item.wikiTitle;
        resolvedTitle = redirectMap.get(resolvedTitle) || resolvedTitle;
        const match = pagesByTitle.get(resolvedTitle);
        const imgEl = document.getElementById(`${prefix}-img-${idx}`);
        if (!imgEl) return;

        let thumbUrl = match?.thumbnail?.source || null;
        if (!isGoodPhotoUrl(thumbUrl) || item.enQuery) {
          const scenicUrl = await searchWikimediaPhoto(item.enQuery || `${item.name} landmark`);
          if (scenicUrl) thumbUrl = scenicUrl;
        }
        if (thumbUrl) {
          imgEl.src = thumbUrl;
        }
      })
    );
  } catch {
    // 썸네일 조회 실패 시 기본 배경 유지
  }
}

function initLandingUI() {
  // 빠른 추천 칩 렌더링
  quickChipsContainer.innerHTML = QUICK_CHIPS.map(
    (name) => `<button type="button" class="chip-btn" data-destination="${name}">${name}</button>`
  ).join("");

  quickChipsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-destination]");
    if (!btn) return;
    const dest = btn.dataset.destination;
    destinationInput.value = dest;
    runDestinationSearch(dest);
  });

  // 출처 표시 및 국내/국외 TOP 10 렌더링
  domesticSourceLink.textContent = `${DOMESTIC_SOURCE.label} ↗`;
  domesticSourceLink.href = DOMESTIC_SOURCE.url;
  internationalSourceLink.textContent = `${INTERNATIONAL_SOURCE.label} ↗`;
  internationalSourceLink.href = INTERNATIONAL_SOURCE.url;

  renderTop10Group(domesticGrid, DOMESTIC_TOP_10, "domestic");
  renderTop10Group(internationalGrid, INTERNATIONAL_TOP_10, "intl");

  hydratePreviewThumbnails(DOMESTIC_TOP_10, "domestic");
  hydratePreviewThumbnails(INTERNATIONAL_TOP_10, "intl");
}

function setLoading(isLoading, title = "", detail = "") {
  searchSubmitBtn.disabled = isLoading;
  destinationInput.disabled = isLoading;

  if (isLoading) {
    searchError.classList.add("hidden");
    searchStatus.classList.remove("hidden");
    statusTitle.textContent = title;
    statusDetail.textContent = detail;
  } else {
    searchStatus.classList.add("hidden");
  }
}

function showError(message) {
  searchError.textContent = message;
  searchError.classList.remove("hidden");
}

function showLanding() {
  blogSection.classList.add("hidden");
  landingSection.classList.remove("hidden");
  backToLandingBtn.classList.add("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
  destinationInput.focus();
}

function showBlog() {
  landingSection.classList.add("hidden");
  blogSection.classList.remove("hidden");
  backToLandingBtn.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });

  const againBtn = document.getElementById("epilogueSearchAgainBtn");
  againBtn?.addEventListener("click", showLanding);
}

async function runDestinationSearch(destination) {
  const query = destination.trim();
  if (!query) return;

  setLoading(true, "웹 검색을 시작합니다...", `'${query}' 여행지 정보를 불러오는 중입니다.`);

  try {
    const blogData = await searchTravelDestination(query, (stepTitle, stepDetail) => {
      statusTitle.textContent = stepTitle;
      statusDetail.textContent = stepDetail;
    });

    renderTravelBlog(blogSection, blogData);
    setLoading(false);
    showBlog();
  } catch (err) {
    setLoading(false);
    showError(err?.message || "여행 정보를 가져오는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.");
  }
}

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  runDestinationSearch(destinationInput.value);
});

backToLandingBtn.addEventListener("click", showLanding);
brandHome.addEventListener("click", (e) => {
  e.preventDefault();
  showLanding();
});

initLandingUI();
