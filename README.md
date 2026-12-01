# 재민이 AAC · 아이패드 앱

실행 주소: https://doolychicken.github.io/Jaemin-aac_APP-ipad/

## 관리 위치

| 수정하려는 내용 | 위치 |
| --- | --- |
| 메뉴·화면 이동 | `js/data/app-data.js`, `js/data/study-data.js` |
| 기능 동작 | `js/features/` |
| 공통 동작·오프라인 | `js/core/`, `sw.js` |
| 화면 디자인 | `css/`, `css/features/` |
| 스티커 구성·배치 원본 | `scripts/sticker_books/` |
| 어린이·아빠·엄마 옷장 배치 | `scripts/sticker_books/wardrobes.py` |
| 자동 생성 스티커 데이터 | `js/data/*sticker-data.js`, `js/data/storage-dress-data.js` |
| 사진 | `images/` 아래 기능별 폴더 |
| 녹음 음성 | `audio/speech/` |
| 제작 기록·사진 프롬프트 | `docs/sticker-books/` |
| 검사 도구 | `scripts/test-*.py`, `scripts/audit-*` |
| 테스트 화면·개인 작업 자료 | `_local/` (배포 제외) |

스티커 수정과 배포 전 검증 방법은 [스티커북 관리 안내](docs/sticker-books/README.md),
앱 전체 구조는 [구조 안내](docs/STRUCTURE.md)를 참고하세요.

파일 보관 위치와 추가 절차는 [파일 관리 기준](docs/FILE-MANAGEMENT.md)에 정리했습니다.
`python scripts/manage-project.py inventory`로 용량과 파일 현황을 확인하고,
`python scripts/manage-project.py check`로 기본 연결 검사를 한 번에 실행합니다.
현황은 `_local/management/파일현황.txt`에 기능별 용량과 오프라인 등록 상태로 저장됩니다.

인쇄 파일은 바탕화면 `스티커북 이미지 모음/00_인쇄파일_한눈에보기.html`에서 찾습니다.
각 종류의 `01_인쇄할 최신본`만 출력에 사용하며, 원본과 이전 버전은 별도 폴더로 구분합니다.
`python scripts/manage-prints.py check`는 기준 인쇄본과 모음집의 내용이 같은지 확인합니다.
앱 빌드나 일반 인쇄 생성기를 실행했다고 최신 인쇄본이 자동 교체되지는 않습니다.

실행 중인 사진 URL과 저장 키는 기존 기기의 진도와 오프라인 캐시에 연결되어 있습니다.
파일 정리는 제작 코드와 문서부터 하고, 앱에서 쓰는 URL을 옮길 때는 참조·캐시·기존 진도를 함께 검증합니다.
