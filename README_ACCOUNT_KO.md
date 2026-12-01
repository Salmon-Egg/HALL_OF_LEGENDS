# Google 로그인과 계정별 커리어 저장

대상: `cho` 브랜치, <https://hall-of-legends-game.pages.dev>

게임 진행, 선수단, 업적 등 기존 커리어 데이터와 업로드한 구단 로고를 Google 계정별로 저장합니다. Google 비밀번호나 Google 액세스 토큰은 저장하지 않습니다. 서버는 Google이 서명한 ID 토큰을 검증하고, 브라우저에는 HttpOnly 세션 쿠키만 발급합니다.

## 1. Cloudflare D1 생성

Cloudflare 대시보드의 **Storage & databases → D1**에서 `hall-of-legends-saves` 데이터베이스를 만듭니다.

DB 콘솔에서 `migrations/0001_accounts.sql`의 SQL을 실행합니다. 이 스키마는 여러 번 실행해도 기존 데이터를 지우지 않습니다.

Pages 프로젝트 **hall-of-legends-game → Settings → Bindings**에서 D1 데이터베이스를 추가합니다.

| 항목 | 값 |
| --- | --- |
| 변수 이름 | `DB` |
| 데이터베이스 | 위에서 만든 `hall-of-legends-saves` |

## 2. Google OAuth 클라이언트 생성

[Google Cloud Console](https://console.cloud.google.com/auth/clients)에서 프로젝트를 선택하고 Google Auth Platform의 앱 이름·지원 이메일·대상을 설정합니다. OAuth 클라이언트 유형은 **웹 애플리케이션**으로 만듭니다.

승인된 리디렉션 URI에 아래 주소를 정확히 등록합니다.

```text
https://hall-of-legends-game.pages.dev/api/auth/callback
```

권한은 `openid`, `profile`, `email`만 사용합니다. 앱이 테스트 상태라면 테스트 사용자에 로그인할 Google 계정을 추가해야 합니다. 전체 사용자에게 열 때는 동의 화면의 게시 상태도 확인합니다.

## 3. Pages 환경 변수

프로젝트 **Settings → Variables and Secrets**의 Production 환경에 설정합니다.

| 이름 | 값 | 유형 |
| --- | --- | --- |
| `APP_ORIGIN` | `https://hall-of-legends-game.pages.dev` | 텍스트, 끝에 `/` 없음 |
| `GOOGLE_CLIENT_ID` | Google OAuth 클라이언트 ID | 텍스트 |
| `GOOGLE_CLIENT_SECRET` | 해당 클라이언트의 보안 비밀 | **Secret** |

클라이언트 보안 비밀은 HTML·GitHub·채팅에 넣지 않습니다. 환경 변수나 DB 바인딩을 바꾼 뒤에는 다시 배포해야 적용됩니다. 미리보기 배포에는 별도의 DB와 OAuth 설정을 사용하세요.

## 4. Pages 빌드 설정 및 배포

프로젝트 **Settings → Builds & deployments**에서 설정합니다.

| 항목 | 값 |
| --- | --- |
| 배포할 브랜치 | `cho` (이 브랜치를 실제 서비스로 사용할 경우) |
| 프레임워크 | None |
| 빌드 명령 | `npm run build` |
| 빌드 출력 디렉터리 | `dist` |
| 루트 디렉터리 | 저장소 루트 |

이 빌드는 공개할 게임 파일만 `dist`에 복사합니다. `functions/api/[[path]].js`는 Pages가 별도로 서버 함수로 빌드하므로 DB 스키마·서버 코드·개발 설정을 정적 파일로 공개하지 않습니다. 대시보드의 정적 파일 드래그 업로드 대신 **Git 연동 배포** 또는 `npx wrangler pages deploy dist --project-name hall-of-legends-game --branch cho`를 사용해야 Functions가 함께 배포됩니다.

기존 `wrangler.jsonc`는 이전 **Workers 배포용** 설정입니다. 이 Pages 배포에서는 수정하지 않아도 됩니다. `pages_build_output_dir`가 없는 Workers용 파일은 Pages 설정의 기준으로 사용되지 않으므로, Production 바인딩과 환경 변수는 대시보드에서 관리합니다. `wrangler.local.jsonc`는 로컬 개발 전용이며 실제 서비스 배포에는 사용하지 않습니다.

## 저장 동작

- 비로그인 플레이는 기존 브라우저 저장을 그대로 사용합니다.
- 로그인하면 해당 Google 계정의 저장을 불러옵니다. 이어하기 버튼으로 재개합니다.
- 서버 저장이 비어 있을 때 **기기 저장 가져오기**를 선택하면 기존 비로그인 커리어와 업로드 로고를 해당 계정에 복사합니다. 기존 비로그인 저장도 남아 있습니다.
- 진행 상황이 바뀌면 기기에 먼저 저장하고 약 0.8초 후 서버로 전송합니다. 인터넷 연결이 돌아오면 재시도합니다. 전송 대기 상태로 페이지를 닫을 때는 브라우저 확인이 표시됩니다.
- 다른 기기에서 저장이 먼저 바뀌었으면 자동으로 덮어쓰지 않습니다. 다른 기기 저장을 불러오거나, 확인 후 이 기기 저장으로 바꿀 수 있습니다. 다른 기기 저장을 불러올 때 이 기기의 미전송 저장은 JSON 파일로 다운로드합니다. 이 백업은 보관용이며 게임 내 가져오기 기능은 포함하지 않습니다.
- 로그아웃은 전송 중인 저장이 끝난 뒤 처리합니다. 다른 계정으로 로그인하면 별도의 저장 공간을 사용합니다.
- 새 게임 시작으로 기존 커리어를 종료하면 서버 저장에도 삭제 상태와 버전이 남습니다. 오래된 기기가 이전 커리어를 자동 복구하지 못합니다.

클라이언트가 서버에 보내는 한 번의 저장 요청은 최대 1.5MB입니다. 이 크기를 초과하면 기기 저장을 유지하고 화면에 알려줍니다. 커리어 저장은 사용자 본인의 게임 진행용이며 경쟁 순위의 부정행위를 검증하는 서버 시뮬레이션은 포함하지 않습니다.

## 로컬 확인

```sh
npm ci
npm test
npm run db:local
npm run dev
```

`http://localhost:8788`에서 확인합니다. 실제 Google 로그인도 로컬에서 확인하려면 Google 클라이언트에 `http://localhost:8788/api/auth/callback`을 추가하고, Git에서 제외된 `.dev.vars` 파일에 `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`을 설정합니다. 실서비스용 비밀을 예제 파일에 적지 않습니다.

## 배포 후 확인

1. `/api/session`에서 `configured: true`가 표시되는지 확인합니다. 미설정 상태에서는 게임을 계속 게스트로 플레이할 수 있고 Google 로그인 버튼은 비활성화됩니다.
2. Google 계정 A로 로그인하고 커리어를 만든 후 **계정에 저장됨**을 확인합니다.
3. 다른 브라우저에서 A로 로그인해 같은 선수단과 진행 상황이 나타나는지 확인합니다.
4. 로그아웃 후 계정 B로 로그인했을 때 A의 커리어가 나타나지 않는지 확인합니다.
5. 두 브라우저에서 A로 동시에 진행했을 때 저장 충돌 선택 화면이 나타나는지 확인합니다.

참고: [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect), [Pages Functions D1 바인딩](https://developers.cloudflare.com/pages/functions/bindings/#d1-databases), [Pages 설정](https://developers.cloudflare.com/pages/functions/wrangler-configuration/).
