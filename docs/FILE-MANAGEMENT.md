# 파일 관리 기준

## 위치별 역할

| 종류 | 관리 위치 | 기준 |
| --- | --- | --- |
| 앱 실행 | 루트 HTML, `js/`, `css/`, `sw.js`, `manifest.webmanifest` | 파일명·저장 키 변경 시 기존 사용자 데이터와 캐시 검증 |
| 앱 이미지·소리·영상 | `images/`, `audio/`, `video/` | 실제 사용하는 최종본. 새 자료는 기능별 하위 폴더에 추가 |
| 제작·검사 코드 | `scripts/` | 재실행 가능한 도구만 보관 |
| 스티커 배치 원본 | `scripts/sticker_books/` | 생성된 JS보다 이 원본을 먼저 수정 |
| 설명·제작 기록 | `docs/`, `docs/sticker-books/` | 사용법과 변경 이유 기록 |
| 인쇄 제작 | `_local/print-projects/kitchen/`, `_local/print-projects/all-books/` | 원본 이미지에서 인쇄용 JPG 제작. 앱에 배포하지 않음 |
| 예전 이미지 제작물 | `_local/imagegen/` | 이전 PDF·이미지·제작 스크립트 보존 |
| 큰 영상 원본 | `_local/media-originals/` | 앱이 사용하는 `video/`의 최종 영상과 구분하여 보관 |
| 검토 사진 | `_local/review/<기능>/` | 침실·주방·거실·화장실·일과·놀이학교·의사소통별 검토 화면 |
| 앱에 연결하지 않은 참고 사진 | `_local/archive/<날짜>/reference-images/` | 처음 받은 이름과 폴더를 유지 |
| 교체한 앱 사진 | `_local/archive/<날짜>/previous-assets/` | 이전 배경과 스티커 사진. 원래 경로 및 SHA256 기록 |
| 브라우저 검사 결과 | `_local/sticker-book/`, `_local/home-stickers/` 등 | 검사 프로그램이 생성하는 폴더 유지 |
| 도구·음성 제작 재료 | `_local/test-tools/`, `_local/print-tools/`, `_local/speech/` | 제작 스크립트가 참조하므로 임의 이동하지 않음 |
| 파일 현황·정리 이력 | `_local/management/` | 용량, 미등록 파일, 이동 전후 해시 기록 |
| 사용자가 출력할 파일 | 바탕화면 → 종류별 폴더 → `01_인쇄할 최신본` | 완성된 JPG만 사용. 앱용 이미지와 구분 |
| 인쇄 모음집 | 바탕화면 → `스티커북 이미지 모음` → 종류 → `01_인쇄할 최신본` | 기준 인쇄본을 그대로 복사한 열람본. 내용 변경은 기준본에 반영 후 동기화 |
| 인쇄 원본 복사본 | 각 종류 → `03_스티커 원본` | PNG 원본. A4 인쇄 파일과 구분 |
| 이전 인쇄물 | 각 종류 → `90_이전버전 보관` | 삭제하지 않고 날짜별 보관 |
| 폐기한 크기 실험 | `_local/print-projects/all-books/archive/` | 검토에서 제외한 시안. 최신본으로 게시 금지 |
| 인쇄 검토 이미지 | `_local/print-projects/all-books/previews/` | 작업 결과를 확인하는 화면. 인쇄 기준본 아님 |

## 새 자료를 추가할 때

1. 참고 사진과 생성 시안은 `_local/`의 해당 작업 폴더에 둡니다.
2. 앱에서 사용할 최종본만 `images/기능명/`에 넣습니다. 기존 파일을 지우거나 이름을 바꾸기 전에 참조를 확인합니다.
3. 화면 데이터와 오프라인 캐시를 함께 갱신합니다. 스티커는 기존 ID·진도 저장 키를 유지합니다.
4. 아래 점검 명령을 실행합니다. 화면 동작을 바꿨다면 브라우저 검사와 실제 아이패드 확인을 추가합니다.
5. 인쇄본은 앱 자료와 별도로 작업 폴더의 `output/`에 생성합니다. 현재 인쇄본과 크기·비율·배치를 비교한 뒤, 선택한 파일만 기존 최신본을 백업하고 교체합니다. 일반 생성기의 전체 결과를 일괄 게시하지 않습니다.
6. 확정된 최신본을 `manage-prints.py snapshot`으로 등록한 후 `sync --apply`로 모음집에 복사하고 `check`로 일치 여부를 검사합니다. 기존 기준본과 다른 파일을 발견하면 도구가 중단하므로 변경 이유를 먼저 확인합니다.

## 정기 점검 명령

프로젝트 폴더에서 실행합니다. 어디서 실행하더라도 도구는 프로젝트 위치를 기준으로 작동합니다.

```powershell
python scripts/manage-project.py inventory
python scripts/manage-project.py check
python scripts/manage-project.py check --browser
python scripts/manage-prints.py check
```

`inventory`는 `_local/management/파일현황.txt`와 `inventory.json`에 파일 수, 기능별 용량, 오프라인 등록 여부, 누락 파일, 동일한 미디어 묶음을 기록합니다. 오프라인 등록은 서비스워커가 계산한 목록을 확인합니다. 미등록 파일이나 내용이 같은 파일도 다른 화면에서 사용될 수 있습니다.

`check`는 스티커 배치, 오프라인 목록, 이미지 연결과 변경 파일 형식을 검사합니다. `--browser`를 붙이면 기존 앱·스티커북 브라우저 회귀 검사도 실행합니다. 실제 아이패드에서의 터치·소리 확인을 대신하지는 않습니다.

## 인쇄본의 기준과 동기화

기준은 `바탕화면/<종류>/01_인쇄할 최신본`입니다. 옷장·이불장·옷입히기는 종류별 폴더가 따로 없으면 `스티커북 이미지 모음/<종류>/01_인쇄할 최신본`이 기준입니다. 수정 시각이나 파일명의 버전 번호만으로 최신본을 추측하지 않습니다. 인쇄본 JPG를 다시 저장하거나 확대·축소하지 않고 바이트 그대로 복사합니다.

```powershell
# 현재 확정된 기준 인쇄본을 기록 (파일 내용은 바꾸지 않음)
python scripts/manage-prints.py snapshot
# 복사할 내용을 먼저 확인
python scripts/manage-prints.py sync
# 모음집에 반영하고 확인
python scripts/manage-prints.py sync --apply
python scripts/manage-prints.py check
```

목록과 SHA256은 `_local/management/print-registry.json`, 실행 기록과 시점별 기록은 `_local/management/`에 남습니다. 모음집의 기존 파일이 다르면 보관 후 교체합니다. 모음집에만 남아 있는 인쇄물은 자동 삭제하지 않고 확인 대상으로 보고합니다.

`스티커북 이미지 모음/00_인쇄파일_한눈에보기.html`은 모든 종류의 파일을 미리보기와 파일명으로 보여줍니다. 알씨 인쇄 설정은 이전에 잘 맞았던 배경의 설정을 유지하고, 가로·세로는 파일명에 맞춥니다. 폴더 정리 과정에서는 이미지의 픽셀 수·DPI·내용을 바꾸지 않습니다.

거실 꽃 화분·분무기·물뿌리개·소파 쿠션·체중계와 주방 국자·뒤집개·집게는 앱과 인쇄본이 같은 `images/home_books/` 원본을 사용합니다. 화면에서 잡고 놓는 크기는 앱에서, 종이에 출력하는 크기는 인쇄 제작 코드에서 조정합니다.

## 보관과 백업

`_local/`, `output/`, Python 임시 캐시는 Git에 포함하지 않습니다. Git 제외는 백업을 뜻하지 않습니다. 인쇄 제작 코드와 카탈로그가 있는 `_local/print-projects/`, 개인 참고 사진, 바탕화면 최신 인쇄본은 별도로 백업해야 합니다. 이미지 크기나 용량을 줄일 때는 원본 보관 후 화면·인쇄 품질을 확인합니다.

2026-10-23 정리 전 인쇄본 46장과 제작 폴더는 `_local/management/backups/2026-10-23/`에 ZIP으로 보관했습니다. `runtime-before.json`은 실행 관련 729개 파일의 내용, `prints-before.json`은 인쇄 크기·DPI·내용 기록입니다. 이 백업은 같은 PC에 있으므로 외부 저장장치 백업을 대신하지 않습니다.

2026-12-01 정리에서 참고 사진과 이전 배경의 이동 경로는 `_local/archive/2026-12-01/media-moves.json`, 검토 사진은 `review-moves.json`, 예전 일회성 인쇄 정리 도구는 `tool-moves.json`에 기록했습니다. 파일이 필요한 경우 기록의 `destination`에 있는 원본을 `source` 경로로 복사하면 됩니다.

기존 앱 자료는 URL과 캐시에 연결되어 있으므로 한꺼번에 이동하지 않습니다. 파일이 늘어나면 먼저 현황 보고서로 대상을 확인하고 기능별로 나눠 정리합니다.
