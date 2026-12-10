# FC ATLAS · 공식 베타 배포 채널

제작자: 씨아

FC ATLAS Windows 앱의 설치파일 및 **서명된 업데이트 정보 전용** 저장소입니다.
개발 프로젝트의 원본 소스코드는 별도 비공개 저장소에서 관리합니다.

## 설치 및 업데이트

- [FC ATLAS 베타 지원 홈페이지](https://123paris123.github.io/FC-ATLAS-Updates/)
- [최신 검증 설치파일 다운로드](https://123paris123.github.io/FC-ATLAS-Updates/download.html)

- [베타 릴리스 및 설치파일](https://github.com/123paris123/FC-ATLAS-Updates/releases)에서 최신 BETA 버전의 `FC_ATLAS_Beta_V*_Setup_x64.exe`를 설치하세요.
- 기존 베타 사용자는 프로그램을 실행해 업데이트 안내에 따라 설치할 수 있습니다.
- 프로그램 사용에는 Discord 인증 및 베타 테스터 역할이 필요합니다.
- 이전 R9.4.x 패치 방식은 신규 배포 대상이 아닙니다. 베타 설치파일로 전환하세요.
- GitHub가 제공하는 Source code 압축파일은 이 배포 전용 저장소의 파일입니다. 프로그램의 설치파일이 아닙니다.

## 배포 검증

- `beta/manifest.json`: 최신 서명된 베타 업데이트 정보
- `beta/releases/`: 버전별 서명된 배포 정보
- `beta/release-public.pem`: 공개 검증 키
- `beta/promote.py` 및 배포 워크플로: 서명 및 설치파일 해시 검증

비공개 개발 소스, 개인키, 계정 정보 및 사용자 설정은 신규 배포 자산에 포함하지 않습니다.
게임 운영정책과 베타 테스트 안내를 확인한 뒤 사용하세요.
