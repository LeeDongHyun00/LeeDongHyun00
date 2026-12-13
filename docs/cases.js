window.cases = [
  {
    id: 'molip',
    name: 'Molip',
    subtitle: 'AI 로드맵과 집중 타이머',
    intro: '목표를 적으면 오늘 할 일과 일정을 제안하는 웹 서비스입니다. 계획을 세우고 타이머로 집중 시간을 재고 기록까지 확인하는 흐름을 한곳에 담았습니다.',
    role: '1인 개발 · 기획부터 배포 및 운영까지',
    date: '2026.07 출시 · 운영 중',
    tech: ['React 19', 'TypeScript', 'Supabase', 'PostgreSQL', 'Vercel'],
    sections: [
      {
        title: '휴대폰에서 멈춘 타이머가 PC에서 계속 돌 때',
        body: '타이머 상태에 버전 번호를 붙이고 Supabase Realtime으로 변경 내용을 각 기기에 전달했습니다. 예전 탭에서 뒤늦게 보낸 정지 요청은 서버가 버전을 비교해 HTTP 409로 거절합니다. 다른 기기에서 새로 시작한 타이머를 보호하기 위해서입니다.'
      },
      {
        title: 'AI가 나눈 할 일을 달력에 맞추기',
        body: 'AI에 일정 계산까지 맡기자 하루에 배정한 시간의 합이 맞지 않거나 달력에 없는 날짜가 나왔습니다. AI는 목표를 할 일로 나누고, 코드는 소요 시간을 합산해 실제 날짜에 배치하도록 역할을 나눴습니다.'
      },
      {
        title: '동시 수정과 중복 저장을 따로 처리',
        body: '두 기기에서 같은 할 일을 수정하면 행 잠금과 버전 확인으로 이전 수정이 덮어쓰이지 않게 했습니다. 통신이 끊겨 같은 요청을 다시 보내는 경우에는 변경 내용과 함께 기록한 멱등성 키로 중복 처리를 막았습니다.'
      },
      {
        title: 'AI가 작성한 코드도 배포 전에 검증',
        body: '전체 구조와 데이터 접근 방식을 설계하고 모든 제품 테이블에 행 수준 보안(RLS)을 적용했습니다. AI 코딩 도구와 함께 작성한 변경 사항은 PR마다 빈 데이터베이스에 마이그레이션을 다시 적용하고, 기기 간 타이머 통합 테스트를 통과한 뒤 병합했습니다.'
      }
    ],
    links: [
      { label: '서비스 열기', url: 'https://www.molip.app/' },
      { label: 'GitHub', url: 'https://github.com/LeeDongHyun00/Molip' }
    ]
  },
  {
    id: 'trex',
    name: 'TREX',
    subtitle: '실시간 운동 자세 교정 앱',
    summary: '자체 개발 운동 횟수 및 자세 교정 AI',
    teamSize: 4,
    intro: '휴대폰 카메라로 운동 횟수를 세고 자세를 음성으로 안내하는 앱입니다. 4명이 함께 만든 졸업 작품으로, 2026 캡스톤디자인 스마트 SW 개발 경진대회에서 우수상을 받았습니다.',
    role: '자세 분석 엔진, 앱 UI, 릴리스 배포',
    date: '2026.04 – 2026.11',
    tech: ['Kotlin', 'Compose Multiplatform', 'MediaPipe', 'CameraX', 'Figma'],
    sections: [
      {
        title: '실시간 자세 분석에 드는 CPU 사용량 줄이기',
        body: 'Galaxy Note10 5G에서 2분간 자세를 분석했을 때 앱의 CPU 사용률이 140~173%까지 올랐습니다. 추론 사이에 간격을 두고 GPU를 우선 사용하도록 바꾼 뒤 같은 조건에서 33~43%로 낮췄습니다.'
      },
      {
        title: '어떤 자세를 음성으로 교정할지 결정하기',
        body: 'AI Hub 운동 이미지 166,923장으로 자세 판별 규칙 141개의 기준값을 조정했습니다. 이 가운데 검증을 통과한 51개 규칙만 음성 안내에 사용했습니다. Kotlin으로 구현한 분석 엔진은 Android와 iOS에서 함께 쓸 수 있도록 구성했습니다.'
      },
      {
        title: 'Android에서도 Apple 계정으로 로그인',
        body: '앱에 필요한 서버 작업을 문서로 정리해 백엔드 팀원과 분담했습니다. Android의 Apple 로그인은 웹 인증 방식을 택하고 앱의 로그인 처리와 인증 결과를 받는 서버 콜백까지 직접 구현했습니다.'
      }
    ],
    links: [
      { label: 'App Store', url: 'https://apps.apple.com/kr/app/id6828356293' },
      { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.Triceratops.Trex' },
      { label: '프로젝트 소개', url: 'https://leedonghyun00.github.io/TREX/' }
    ]
  },
  {
    id: 'wordrelay',
    name: 'Wordrelay',
    subtitle: '실시간 끝말잇기 게임',
    intro: '회원가입 없이 6자리 코드나 QR로 모여 2~4명이 함께 끝말잇기를 즐기는 웹 게임 ‘이어’입니다.',
    role: '1인 개발 · 게임 서버, 웹 클라이언트, 배포',
    date: '2026.09',
    tech: ['Rust', 'Axum', 'Tokio', 'WebSocket', 'TypeScript', 'Docker'],
    sections: [
      {
        title: '참가자들이 동시에 답을 보낸다면',
        body: '방마다 Tokio 태스크 하나가 해당 방의 상태를 관리하고 이벤트를 순서대로 처리하도록 설계했습니다. 덕분에 방 안에서는 잠금 없이 차례와 점수를 갱신하고, 여러 방이 함께 쓰는 방 목록만 별도로 읽기·쓰기 잠금으로 보호합니다.'
      },
      {
        title: '한글을 입력하는 도중에 화면이 바뀔 때',
        body: '서버 메시지를 받을 때마다 화면을 다시 그리면서 조합 중인 한글이 깨졌습니다. 글자가 완성될 때까지 화면 갱신을 미루고, 도중에 누른 Enter도 조합이 끝난 뒤 처리해 마지막 글자까지 제출되도록 했습니다.'
      },
      {
        title: '늦게 도착한 정답과 느린 연결 처리',
        body: '서버의 단조 시계로 남은 시간을 재고, 답에 담긴 차례 번호를 확인해 이전 차례의 답을 걸러냈습니다. 참가자별 전송 대기열은 메시지 32개로 제한해 느린 연결 때문에 서버 메모리가 계속 늘어나는 문제를 막았습니다.'
      }
    ],
    links: [
      { label: '게임 열기', url: 'https://wordrelay.onrender.com/' },
      { label: 'GitHub', url: 'https://github.com/LeeDongHyun00/wordrelay' }
    ]
  },
  {
    id: 'cawiki',
    name: 'CAwiki',
    subtitle: '3D 컴퓨터 구조 학습 웹',
    intro: '컴퓨터 부품 23종을 3D로 살펴보고, 16가지 시나리오로 부품 사이의 데이터 흐름을 따라가는 위키입니다. 버스와 PCIe처럼 정지된 그림으로 이해하기 어려운 개념을 직접 탐색할 수 있게 만들었습니다.',
    role: '1인 개발 · 3D 시각화, 웹 구현, 성능 검증',
    date: '2026.08 – 2026.10',
    tech: ['JavaScript', 'Three.js', 'WebAssembly', 'Playwright'],
    sections: [
      {
        title: '위키 목록의 LCP를 7.08초에서 2.06초로 단축',
        body: '목록에 들어갈 때 3D 모델과 관계지도용 코드까지 한꺼번에 받고 있었습니다. 스크립트 42개 중 첫 화면에 필요한 19개만 먼저 불러오도록 바꿨습니다. Slow 4G와 CPU 4배 감속을 적용한 모바일 모의 환경에서 가장 큰 콘텐츠가 표시되기까지 걸리는 시간(LCP)을 5.02초 단축했습니다.'
      },
      {
        title: '재현되지 않던 관계지도 멈춤 현상',
        body: 'Chrome에서 관계지도를 처음 열 때 화면이 멈춘다는 제보를 받았습니다. 제 환경에서는 같은 현상이 나타나지 않아 준비 과정에 오류를 직접 주입해 원인을 좁혔습니다. 8초가 지나도 준비가 끝나지 않으면 이미지로 탐색을 이어갈 수 있게 했습니다.'
      },
      {
        title: '고해상도 화면에서 그리는 픽셀 수 제한',
        body: '4K 화면에서 캔버스가 약 1,866만 픽셀까지 커지는 경우를 확인했습니다. 화면 크기와 픽셀 밀도에 따라 렌더링 해상도를 조절하고 한 번에 그리는 픽셀 수에 상한을 뒀습니다.'
      }
    ],
    links: [
      { label: '위키 열기', url: 'https://leedonghyun00.github.io/CAwiki/' },
      { label: 'GitHub', url: 'https://github.com/LeeDongHyun00/CAwiki' },
      { label: '성능 측정 기록', url: 'https://github.com/LeeDongHyun00/CAwiki/blob/main/docs/rendering-audit.md' }
    ]
  },
  {
    id: 'piggyfactory',
    name: 'PiggyFactory',
    subtitle: '3D 생산 라인 시뮬레이터',
    intro: '돼지 저금통이 사출, 유약 도장, 두께·경도 검사, 포장을 거치는 과정을 3D로 재현했습니다. 제조 데이터 분석 교육에서 4인 팀으로 공장 관제 화면을 만들어 8팀 중 1위를 했습니다.',
    teamSize: 4,
    role: '제조 데이터 분석 및 관제 화면 개발',
    date: '2026.08',
    tech: ['Three.js', 'JavaScript', 'HTML', 'CSS'],
    sections: [
      {
        title: '설비가 멈춘 원인을 한 화면에서 찾기',
        body: '설비 가동이 중단됐을 때의 센서값을 기준으로 주의와 경고를 구분했습니다. 시뮬레이터에서는 정상 사이클과 경고 사이클을 번갈아 실행하면서 온도와 진동 변화가 제품 판정에 미치는 영향을 볼 수 있습니다.'
      },
      {
        title: '제품별로 센서 9종의 측정값 기록',
        body: '현재 센서값만으로는 이미 배출된 제품의 불량 원인을 찾기 어렵습니다. 제품을 판정하는 순간의 센서값 9개를 함께 저장하고, 기준을 벗어난 항목을 생산 이력에 표시했습니다. 이력은 스프레드시트에 붙여 넣어 비교할 수 있습니다.'
      }
    ],
    links: [
      { label: '3D 시뮬레이터 열기', url: 'https://leedonghyun00.github.io/workshop_piggyFactory/' },
      { label: 'GitHub', url: 'https://github.com/LeeDongHyun00/workshop_piggyFactory' }
    ]
  },
  {
    id: 'kwater',
    name: '공사 현장 사진 분석 AI',
    subtitle: '공사 현장 위험 분류 모델',
    summary: '위험요소 포착 및 예방책 제시 AI',
    teamSize: 3,
    intro: '공사 현장 사진에서 위험요소를 찾아 위험도를 분류하고 예방책을 제시하는 모델을 세 명이 함께 개발했습니다.',
    role: '현장 사진 분석 및 위험 분류',
    date: '2026.11 – 2026.12',
    tech: ['Computer Vision', 'LLM'],
    sections: [
      {
        title: '사진에서 찾은 위험 요인을 예방책으로 연결',
        body: '현장 사진에서 위험 수준을 판별하고, 어떤 조치가 필요한지 설명하는 것이 목표였습니다. 이미지 분석 도구와 언어 모델을 연결해 위험도와 예방책을 함께 제시했습니다.'
      },
      {
        title: '사진 200장을 3분 10초에 처리',
        body: '첫 제출 때는 제한 시간인 30분을 넘겨 채점받지 못했습니다. 처리 시간을 일정하게 제한하는 구조로 바꾼 뒤 사진 200장을 3분 10초 만에 분석했습니다.'
      }
    ],
    links: []
  },
  {
    id: 'darktide',
    name: 'Darktide DualSense',
    subtitle: 'PC 게임용 컨트롤러 모드',
    intro: 'PC판 Darktide에서 USB로 연결한 DualSense 컨트롤러의 적응형 트리거를 사용할 수 있게 만든 베타 모드입니다.',
    role: '1인 개발 · 컨트롤러 연동 및 모드 배포',
    date: '2026.12',
    tech: ['Lua', 'DualSense', 'Darktide Mod Framework'],
    sections: [
      {
        title: 'PC에서 콘솔용 트리거 효과 재현',
        body: '게임 파일에 남아 있던 PS5 전용 트리거 코드를 찾아 PC에서도 동작하도록 연결했습니다. 이 코드가 계산한 값을 USB로 컨트롤러에 전달해 원래의 조작감을 살렸습니다.'
      },
      {
        title: '게임 업데이트에 대비한 예외 처리',
        body: '게임 업데이트로 코드가 맞지 않으면 해당 기능만 꺼지고 게임은 계속 실행되도록 만들었습니다. Bluetooth로 연결한 경우에는 안내 문구를 표시하고 트리거 기능을 끕니다.'
      }
    ],
    links: [
      { label: 'GitHub', url: 'https://github.com/LeeDongHyun00/darktide-dualsense' },
      { label: '릴리스 보기', url: 'https://github.com/LeeDongHyun00/darktide-dualsense/releases' }
    ]
  },
  {
    id: 'ksuperpower',
    name: 'k-superpower',
    subtitle: '비개발자를 위한 Codex 플러그인',
    summary: 'superpower 플러그인 기반 에이전트 규칙설계',
    intro: '처음 코딩을 접하는 사람도 평소 쓰는 말로 프로그램 제작을 맡길 수 있도록 오픈 소스 Superpowers에 스킬 5개와 공통 규칙 6개를 추가했습니다.',
    role: '1인 개발 · 에이전트 행동 규칙 설계 및 비교 실험',
    date: '2026.10 – 2026.11',
    tech: ['Codex', 'Markdown', 'Superpowers'],
    sections: [
      {
        title: '“계속”이 어디까지 허용하는지 정하기',
        body: '사용자가 단순히 다음 작업을 요청했는데도 에이전트가 외부에 공개 배포를 시도한 사례가 있었습니다. 합의한 작업 범위를 문서로 남기고, 배포나 원본 삭제처럼 되돌리기 어려운 작업에는 별도의 명시적인 허락이 필요하도록 규칙을 정했습니다.'
      },
      {
        title: '잘못된 전제를 따르는 응답이 줄었는지 검증',
        body: '한국어로 작성한 새로운 시나리오 6개를 사용해 기존 플러그인과 비교했습니다. 가상 사용자의 잘못된 전제를 그대로 따른 응답은 각 12회 중 4회에서 2회로 줄었습니다.'
      }
    ],
    links: [
      { label: '설치 안내', url: 'https://leedonghyun00.github.io/k-superpower/' },
      { label: 'GitHub', url: 'https://github.com/LeeDongHyun00/k-superpower' }
    ]
  }
];
