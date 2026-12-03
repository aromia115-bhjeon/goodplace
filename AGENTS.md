# Goodplace Project Rules (`AGENTS.md`)

이 프로젝트는 순수 HTML, CSS, JavaScript로 구성된 여행지 추천 웹 블로그 **Goodplace**입니다.

## 기술 스택 제약
- **프레임워크 금지**: React, Vue, Next.js, Tailwind CDN, jQuery 등 외부 프레임워크/번들러를 사용하지 않습니다.
- **순수 웹 표준**: Semantic HTML5, Modern CSS3(CSS Variables, Grid, Flexbox), Vanilla ES6+ JavaScript(`type="module"` 또는 스크립트 분리)만 사용합니다.
- **서버리스/클라이언트 사이드**: 백엔드 없이 브라우저에서 CORS가 허용된 공개 웹 API(Wikipedia, Wikimedia Commons, OpenStreetMap Nominatim 등)를 통해 실시간 검색과 사진 조회를 수행합니다.

## 콘텐츠 & UX 원칙
1. **대중성 우선**: 검색된 명소 중 일반 대중이 선호하고 인지도가 높은 5곳을 우선 선정합니다.
2. **여행기 톤앤매너**: 단순 정보 나열이 아니라, 여행자가 직접 발로 걸으며 느낀 현장감 있는 1인칭 블로그 포스트 형태로 작성합니다.
3. **사진 매칭**: 모든 여행지와 5개의 명소 카드에는 해당 장소와 일치하는 실제 사진을 웹 검색으로 가져와 표시하며, 이미지 로딩 실패 시에도 레이아웃이 깨지지 않도록 대체 처리합니다.
4. **반응형 디자인**: 데스크톱과 모바일 환경 모두에서 매거진처럼 쾌적하게 읽을 수 있어야 합니다.
