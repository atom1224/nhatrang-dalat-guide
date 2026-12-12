# 나트랑·달랏 가족여행 포켓 가이드

"지금 뭐 하면 되지?"에 답하는 가족용 여행 수첩. 빌드 없는 정적 사이트(ES 모듈)이고, GitHub Pages로 배포해요.

- 주소: https://atom1224.github.io/nhatrang-dalat-guide/
- 여행 내용: `data/trip.js`(일정·순간·장소·회화), `data/safety.js`(비상·규정). 화면 코드(`js/`)는 이것을 그리기만 해요.
- 개인정보: `data/private.enc.json`(PBKDF2-SHA256 25만 회 → AES-GCM). 원본과 비밀번호는 커밋하지 않는 `private/`에만 있어요.
- 시험: 주소 뒤에 `?now=2026-12-14T10:00:00+07:00`을 붙이면 그 시각으로 보여요.

## 확정서를 받으면 (개인정보 다시 봉인)
1. `private/private.json`의 빈 칸(null)을 채워요(예약번호, e-ticket, 호텔, 가이드 등).
2. `node tools/seal.mjs`로 `data/private.enc.json`을 다시 만들고, `python tools/stamp-sw.py`로 캐시 버전을 올려요. 서류함의 가족 e-ticket은 `node tools/seal.mjs private/eticket.json data/eticket.enc.json`으로 따로 봉인해요(원본 이미지는 `private/`에만).
3. 커밋하고 푸시하면 가족 폰에 "새 내용이 있어요" 알림이 떠요.

## 로컬에서 보기
`python -m http.server` 후 브라우저에서 열어요. 파일을 고친 뒤에는 `python tools/stamp-sw.py`를 실행해요.

## 크레딧
사진은 Wikimedia Commons(저작자·라이선스는 `assets/photos/credits.json`과 사이트의 크레딧 화면). 아이콘 Lucide(ISC), 글꼴 Pretendard(OFL), 날씨 Open-Meteo, 환율 open.er-api.com.
