<p align="center">
  <img width="100%" src="./assets/header.svg" alt="Hi, I'm Dong Hyun. Full-stack web · UI/UX · AI orchestration &amp; verification" />
</p>

서비스를 기획부터 배포·운영까지 끝까지 만드는 풀스택 개발자 이동현입니다.
UI/UX 디자인에서 출발해 화면이 어떻게 쓰이는지를 먼저 생각하고, AI 코딩 도구로 만든 결과는 테스트와 CI로 검증한 뒤 내보냅니다.

- 🧭 **끝까지 만들고 운영합니다** — 운영 중인 웹 서비스(Molip, 이어)와 App Store·Google Play에 출시한 앱(TREX)
- 🧱 **프론트엔드에서 DB·인프라까지** — React·TypeScript, PostgreSQL, Rust·FastAPI 서버, Docker·CI
- 🤖 **AI 조율과 검증** — 직군별 AI 에이전트를 GitHub 이벤트로 묶고, CI·리뷰·승인 게이트로 AI가 쓴 코드가 검증 없이 머지되지 않게 설계했습니다
- 🎨 **UI/UX가 강점** — Figma로 구조도와 목업을 먼저 설계하고, 접근성(`prefers-reduced-motion`, IME 입력 처리)까지 챙깁니다

<br />

#### Featured Projects

<table>
<tr>
<td width="50%" valign="top">

### [Molip · 몰입](https://www.molip.app/)

목표를 적으면 단계와 할 일로 나눈 로드맵을 만들고, 할 일·집중 타이머·기록을 한곳에서 관리하는 웹 서비스입니다. **1인 개발, 운영 중.**

- 테이블 19개 모두 RLS, PR마다 DB 업그레이드 리허설·pgTAP·E2E 품질 게이트
- ChatGPT GPT Action·MCP 연동용 OAuth 브로커 직접 구현
- LLM 계획 생성 평가 208/210 통과(보류 세트 24/24)

<sub>React 19 · TypeScript · Supabase(PostgreSQL·RLS·Edge Functions·Realtime) · pgTAP · Vercel · Claude API · 4개 언어</sub>

[**Visit site ↗**](https://www.molip.app/) · [Code](https://github.com/LeeDongHyun00/Molip)

</td>
<td width="50%" valign="top">

### [이어 · Wordrelay](https://wordrelay.onrender.com/)

가입 없이 6자리 코드로 입장하는 실시간 끝말잇기 게임입니다. 판정은 서버가 하고, 약 80만 표제어 사전을 씁니다. **1인 개발, 배포 중.**

- 방마다 Tokio 액터를 두어 이벤트를 순서대로 처리하고, 마감 시간은 서버의 단조 시계로 판정
- 로그인 없이 새로고침·재접속해도 같은 자리로 복귀
- 단위 테스트 24개·WebSocket 프로토콜 테스트 7개·Playwright E2E 6개를 CI에서 검증

<sub>Rust · Axum · Tokio · WebSocket · TypeScript · Vite · Playwright · Docker · GitHub Actions</sub>

[**Play now ↗**](https://wordrelay.onrender.com/) · [Code](https://github.com/LeeDongHyun00/wordrelay)

</td>
</tr>
<tr>
<td width="50%" valign="top">

### [그날어때](https://github.com/LeeDongHyun00/geunal-eottae)

종단간 암호화 그룹 캘린더 앱입니다. **직군별 AI 에이전트 8개가 GitHub 이벤트로 맞물려 일하는 구조를 설계하고, 최종 검증을 맡았습니다.**

- 디자인 결정이 iOS에 53분, Android에 2시간 25분 만에 반영
- 서버·코어 변경은 실제 스택 종단 테스트, 모든 PR은 CI·리뷰 게이트 통과 후 머지(3.5주, PR 199개)
- 네이버 클라우드에 알파 서버 배포, 카카오·Apple 로그인과 위젯을 iPhone 실기기에서 검증

<sub>AI 오케스트레이션(Claude Code · Codex) · Spring Boot(Kotlin) · PostgreSQL · Elixir/Phoenix · Rust(MLS) · Naver Cloud · GitHub Actions</sub>

[**Project docs ↗**](https://github.com/LeeDongHyun00/geunal-eottae/blob/main/docs/kickoff.md) · [Code](https://github.com/LeeDongHyun00/geunal-eottae)

</td>
<td width="50%" valign="top">

### [lawlawlaw](https://github.com/LeeDongHyun00/lawlawlaw)

형사법 질문에 법령·판례 근거를 찾아 출처와 함께 답하는 RAG 챗봇입니다. 근거가 부족하면 답하지 않고 이유를 알려 줍니다. **1인 학습 프로젝트.**

- AI 서버(RunPod)의 LLM을 FastAPI·Next.js 서버와 연결하고, LoRA 학습까지 실습
- 생성 전후 이중 검증(EvidenceGate)으로 다른 쟁점에 대한 오답 차단
- 평가셋 138문항과 릴리스 게이트, 백엔드 테스트 363개

<sub>Python · FastAPI · BM25 · Qwen3.5 · LoRA · Next.js · Prisma · PostgreSQL</sub>

[Code](https://github.com/LeeDongHyun00/lawlawlaw)

</td>
</tr>
<tr>
<td colspan="2" valign="top">

### [TREX](https://apps.apple.com/kr/app/trex/id6828356293) · 팀 프로젝트

카메라로 운동 자세를 판정하고 횟수를 세는 AI 피트니스 앱입니다. **App Store·Google Play 출시.** Figma UI/UX 설계와 온디바이스 자세 분석 엔진(Kotlin)을 맡았고, 같은 엔진을 Kotlin Multiplatform으로 컴파일해 iOS에서도 돌렸습니다. AIHub 데이터로 후보 규칙 141개를 검증해 59개만 출시했습니다. 서버는 팀원이 만들었습니다.

<sub>Figma · Kotlin · Jetpack Compose · MediaPipe · Kotlin Multiplatform · Compose Multiplatform</sub>

[**App Store ↗**](https://apps.apple.com/kr/app/trex/id6828356293) · [**Google Play ↗**](https://play.google.com/store/apps/details?id=com.Triceratops.Trex)

</td>
</tr>
</table>

<br />

#### Also built

- 🖥️ **[CAwiki](https://leedonghyun00.github.io/CAwiki/)** — 컴퓨터 부품과 작동 과정을 3D로 살펴보는 웹. [렌더링 개선 기록](https://github.com/LeeDongHyun00/CAwiki/blob/main/docs/rendering-audit.md) <sub>JavaScript · Three.js</sub>
- 🛠️ **[k-superpower](https://github.com/LeeDongHyun00/k-superpower)** — 작업 검증과 세션 인계를 개선한 Codex 스킬·플러그인 <sub>Python</sub>

<br />

#### Tech

<sub>
<b>Frontend</b> React · TypeScript · Next.js · Vite · HTML/CSS<br/>
<b>Backend</b> Spring Boot(Kotlin) · Rust(Axum) · FastAPI · Supabase Edge Functions<br/>
<b>Data</b> PostgreSQL · Flyway · Prisma · Redis/Valkey<br/>
<b>Infra</b> Docker · GitHub Actions · Caddy · Naver Cloud · Vercel · Render<br/>
<b>Mobile</b> Android(Jetpack Compose) · SwiftUI · Kotlin Multiplatform
</sub>

<br />
<br />

#### Behind the code

- [그날어때 — AI 에이전트 8개를 조율하는 머지 게이트 설계](https://github.com/LeeDongHyun00/geunal-eottae/blob/main/CLAUDE.md)
- [Molip — LLM 계획 생성의 비용·개인정보 제한 설계](https://github.com/LeeDongHyun00/Molip/blob/main/docs/PLAN_GENERATION.md)
- [이어 — 응답 없는 참가자를 6초 안에 내보내도록 고친 커밋](https://github.com/LeeDongHyun00/wordrelay/commit/1c5377a9050ec16dd145619c30cd64827db6a1bc)
- [CAwiki — 첫 로딩과 렌더링을 개선한 과정](https://github.com/LeeDongHyun00/CAwiki/blob/main/docs/rendering-audit.md)
