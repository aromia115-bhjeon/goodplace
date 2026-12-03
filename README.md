# Goodplace — 여행지 추천 웹 블로그

순수 **HTML, CSS, JavaScript**만으로 구현된 대중 친화적 여행지 추천 & 실시간 여행 블로그 생성 웹 애플리케이션입니다.

## 주요 기능

1. **랜딩 페이지 여행지 검색**: 원하는 여행지(예: `제주도`, `교토`, `파리`, `강릉`, `방콕`, `로마`)를 입력하면 실시간 웹 검색을 수행합니다.
2. **인기 명소 5곳 자동 큐레이션**: Wikipedia GeoSearch, 텍스트 검색, 조회수(Pageviews) 데이터를 결합해 대중적으로 인기가 높은 5곳의 명소를 선정합니다.
3. **1인칭 여행기 블로그 생성**: 선정된 5곳을 마치 직접 여행을 다녀온 것처럼 스토리텔링이 담긴 여행 블로그 페이지로 구성해 화면에 출력합니다.
4. **실시간 여행 사진 검색**: Wikimedia Commons 및 Wikipedia Image API를 통해 입력된 여행지와 각 명소에 맞는 실제 사진을 가져와 배치합니다.
5. **로컬/정적 환경 즉시 실행**: 별도의 빌드 도구나 백엔드 서버 없이 브라우저에서 바로 실행할 수 있습니다.

## 폴더 구조

```text
Goodplace/
├── index.html                          # 메인 랜딩 & 블로그 뷰 페이지
├── css/
│   └── style.css                       # 에디토리얼 여행 매거진 스타일시트
├── js/
│   ├── app.js                          # UI 상태 관리, 검색 트리거, 인터랙션
│   ├── searchService.js                # 실시간 웹 검색 및 사진 검색 (Wikipedia / Commons / Nominatim)
│   ├── blogRenderer.js                 # 5곳 명소 기반 1인칭 여행 블로그 HTML 생성기
│   └── presets.js                      # 추천 인기 여행지 빠른 선택 목록
├── .agents/
│   └── skills/
│       ├── travel-destination-research/
│       │   └── SKILL.md                # 여행지 웹 검색 및 Top 5 명소 선정 스킬
│       ├── travel-blog-writer/
│       │   └── SKILL.md                # 1인칭 감성 여행 블로그 작성 스킬
│       └── web-design-curator/
│           └── SKILL.md                # 에디토리얼 웹 디자인 및 UX 가이드 스킬
├── AGENTS.md                           # 프로젝트 규칙 및 코딩 가이드라인
└── README.md                           # 프로젝트 소개 및 실행 가이드
```

## 실행 방법

### 방법 1: 로컬 정적 서버 실행 (권장)
```powershell
python -m http.server 8080
```
브라우저에서 `http://localhost:8080` 접속

### 방법 2: 직접 파일 열기
`index.html` 파일을 브라우저로 드래그하거나 더블 클릭하여 실행할 수 있습니다.
