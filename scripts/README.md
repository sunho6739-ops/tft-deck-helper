# 데이터 갱신 메모

- `data/data19.js` : 롤체지지(LoLCHESS.GG)에서 브라우저로 모은 세트 19 원본 상수 (기물 U, 특성 BP, 아이템 I, 덱 D, 증강 AUG/AUGI, 통계 STATS, 유물 ART, 상징 EMBL/EMBTIP, 이미지 경로 RC, 증강 AX)
- `data/hand.js` : 직접 쓴 부분 (덱 팁 TIPS, 상징·유물 통계 ISTAT, 덱 확정 증강 AUGFIX, 증강 메모 ANOTE)
- `data/patches.js` : 패치 탭 내용
- `scripts/migrate19.js` : 세트 18 index.html → 세트 19로 한 번 바꾼 스크립트 (기록용)
- `scripts/collect-stats.js` : 브라우저(롤체지지 페이지)에 붙여 넣어 하루치 통계 JSON을 만드는 코드
- `scripts/update.js` : `node scripts/update.js data/stats-날짜.json` 으로 덱 통계·상징/유물 통계·날짜를 index.html에 반영 (STATS가 null이면 덱 통계는 그대로)
- `scripts/sync-decks.js` : 공략 덱이 바뀐 날 (`node scripts/sync-decks.js data/decks-날짜.raw.json data/decks-날짜.meta.json`)
- `data/unlock.js` : 해금 챔피언 조건 (index.html의 UNLOCK)
- `scripts/add-decks.js` : 새 공략 덱 추가 (`node scripts/add-decks.js data/decks-날짜.json`, 덱마다 tip·aug 포함)
- `scripts/check-refs.browser.js` + `scripts/site-sig.js` + `scripts/site-desc.js` : 매 업데이트마다 기물·아이템·상징·유물·증강·해금·특성 목록과 설명이 바뀌었는지 비교
- `scripts/check.js` : 헤드리스 점검 (`node scripts/check.js`, playwright 필요)

수집 방법: 롤체지지 /meta, /decks 페이지의 `__NEXT_DATA__` (championRefs, traitsRefs, itemRefs, getGuideDecks, augmentRefs, meta-statistics)와
/builder/guide/<key> 페이지(lv5~lv10 보드, 공략 본문)를 브라우저에서 읽어 위 형식으로 만든다.
상징·유물 통계는 tft.dakgg.io /api/v1/meta-deck-items (tierId=1, queueId=1100).

### 12/16 추가
- `scripts/apply-refs.js data/refs-날짜.json` : 바뀐 증강·유물·상징 설명을 index.html / data19.js / hand.js에 반영 (`new`: 신규 증강 [파일, 등급], `rename`: 이름 변경)
- `scripts/guide-decks.browser.js` : 새 공략 덱 키(8자)를 넣고 브라우저에서 실행 → sync-decks.js용 raw 덱. c/t(캐리/탱커)는 추측이라 확인 후 사용. 증강 별칭(예: 파묻힌 보물 → 파묻힌 보물 III)은 AX 이름으로 맞춘다.
- `scripts/collect-stats.js` : 같은 통계 덱이 여러 공략 덱에 붙으면 가장 잘 맞는 덱 하나만 남긴다(who).
- collect-stats: 새 소규모 패치 첫날처럼 표본이 적으면 /decks?hl=ko&patch=1902&revision=0, dak.gg API에 &patch=1902&revision=0 을 붙여 이전 리비전 통계를 받을 수 있다.
- 12/24: 롤체지지 /decks 쿼리 이름이 meta-statistics → deck-list로 바뀌었고 matches 필드가 없어졌다. 판수는 plays/pickRate의 중앙값으로 계산한다.
- 12/29: dak.gg 아이템 통계는 dt=3(최근 3일)이 기본. &dt=0 이면 현재 패치 리비전 전체(19.2b 약 21만 판). 덱 통계는 dt=3만 지원. 힘의 성배/란두인의 예언/지크의 전령은 12/23쯤부터 dak.gg 집계에서 빠짐.
- 12/31: 통계 연결 규칙 보강 — 통계 덱 메인 캐리(deckChampionKey)가 공략 덱의 아이템 보유 챔피언이면 +0.2, 아니면 Jaccard 0.9 이상일 때만 연결.
