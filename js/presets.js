/**
 * 대한민국 여행자 기준 국내 · 국외 인기 여행지 각각 상위 10선
 */

export const DOMESTIC_SOURCE = {
  label: "출처: 한국관광공사 한국관광 데이터랩 · 문화체육관광부 국민여행조사 종합 (2024~2025)",
  url: "https://datalab.visitkorea.or.kr/"
};

export const INTERNATIONAL_SOURCE = {
  label: "출처: 한국관광공사 출입국 통계 · 글로벌 여행 플랫폼(스카이스캐너·하나투어) 한국인 해외여행 동향 종합 (2024~2025)",
  url: "https://kto.visitkorea.or.kr/"
};

export const DOMESTIC_TOP_10 = [
  {
    rank: 1,
    name: "제주도",
    wikiTitle: "제주특별자치도",
    region: "제주",
    tagline: "에메랄드빛 바다와 오름, 돌담길이 어우러진 부동의 1위 휴양지"
  },
  {
    rank: 2,
    name: "부산",
    wikiTitle: "부산광역시",
    region: "영남권",
    tagline: "해운대·광안리의 야경과 미식·카페 문화가 어우러진 해양 도시"
  },
  {
    rank: 3,
    name: "강릉",
    wikiTitle: "강릉시",
    region: "강원권",
    tagline: "푸른 동해 바다와 안목해변 커피거리, 감성 해변 산책"
  },
  {
    rank: 4,
    name: "서울",
    wikiTitle: "서울특별시",
    region: "수도권",
    tagline: "고궁의 멋과 성수·홍대 등 트렌디한 로컬 문화가 공존하는 수도"
  },
  {
    rank: 5,
    name: "경주",
    wikiTitle: "경주시",
    region: "영남권",
    tagline: "천년 신라의 유적과 황리단길의 젊은 감성이 만나는 역사 도시"
  },
  {
    rank: 6,
    name: "대전",
    wikiTitle: "대전광역시",
    region: "충청권",
    tagline: "미식 성지로 떠오른 빵의 도시와 대청호 도심 힐링 명소"
  },
  {
    rank: 7,
    name: "여수",
    wikiTitle: "여수시",
    region: "호남권",
    tagline: "낭만적인 여수 밤바다와 해상케이블카, 남해안 해산물 미식"
  },
  {
    rank: 8,
    name: "전주",
    wikiTitle: "전주시",
    region: "호남권",
    tagline: "전주한옥마을의 정취와 풍성한 한식 미식을 즐기는 전통 여행지"
  },
  {
    rank: 9,
    name: "대구",
    wikiTitle: "대구광역시",
    region: "영남권",
    tagline: "팔공산 국립공원과 감각적인 도심 문화·골목 미식 투어"
  },
  {
    rank: 10,
    name: "청주",
    wikiTitle: "청주시",
    region: "충청권",
    tagline: "청남대와 초정행궁 등 중부권 대표 역사·자연 휴식처"
  }
];

export const INTERNATIONAL_TOP_10 = [
  {
    rank: 1,
    name: "도쿄",
    wikiTitle: "도쿄도",
    region: "일본 (1위)",
    tagline: "압도적 선호도 1위 일본의 수도, 화려한 도심과 골목 미식"
  },
  {
    rank: 2,
    name: "다낭",
    wikiTitle: "다낭",
    region: "베트남 (2위)",
    tagline: "가족·자유여행 모두 사랑하는 미케 비치와 바나힐 휴양지"
  },
  {
    rank: 3,
    name: "상하이",
    wikiTitle: "상하이시",
    region: "중국 (3위)",
    tagline: "무비자 정책으로 급부상한 와이탄 야경과 미식·쇼핑 여행"
  },
  {
    rank: 4,
    name: "하와이",
    wikiTitle: "하와이주",
    enQuery: "Waikiki Beach Hawaii",
    region: "미국 (4위)",
    tagline: "와이키키 해변과 천혜의 자연이 빛나는 대표 장거리 휴양지"
  },
  {
    rank: 5,
    name: "방콕",
    wikiTitle: "방콕",
    region: "태국 (5위)",
    tagline: "황금빛 사원과 야시장, 세계적인 미식이 가득한 도시"
  },
  {
    rank: 6,
    name: "타이베이",
    wikiTitle: "타이베이시",
    region: "대만 (6위)",
    tagline: "지우펀의 붉은 등불과 야시장, 편리한 단거리 미식 여행"
  },
  {
    rank: 7,
    name: "세부",
    wikiTitle: "세부",
    enQuery: "Cebu Island Philippines beach",
    region: "필리핀 (7위)",
    tagline: "에메랄드빛 바다 속 스노클링과 가성비 좋은 리조트 휴양"
  },
  {
    rank: 8,
    name: "발리",
    wikiTitle: "발리섬",
    region: "인도네시아 (8위)",
    tagline: "서핑과 요가, 프라이빗 풀빌라가 어우러진 웰니스 천국"
  },
  {
    rank: 9,
    name: "코타키나발루",
    wikiTitle: "코타키나발루",
    enQuery: "Kota Kinabalu sunset mosque",
    region: "말레이시아 (9위)",
    tagline: "세계 3대 선셋과 반딧불이 투어로 사랑받는 가족 휴양지"
  },
  {
    rank: 10,
    name: "싱가포르",
    wikiTitle: "싱가포르",
    enQuery: "Marina Bay Sands Singapore",
    region: "싱가포르 (10위)",
    tagline: "가든스 바이 더 베이와 안전하고 쾌적한 프리미엄 도시 여행"
  }
];

export const QUICK_CHIPS = [
  "제주도",
  "부산",
  "강릉",
  "경주",
  "도쿄",
  "다낭",
  "상하이",
  "방콕",
  "타이베이",
  "싱가포르"
];
