// 식당·음식 안내. 사진은 위키미디어 공용(자유 이용 허락)에서 받아 하나씩 열어 보고 골랐어요. 모두 "예시 사진"이에요.
// src: 'conf' = 확정서에 적힌 메뉴, 'usual' = 보통 이래요(확정서에 없음).
// warn: cilantro(고수·향채) chili(매운 고추) seafood(해산물·갑각류) peanut(땅콩) rare(덜 익힌 고기) ice(얼음)
// 값은 기존 자료에 있는 것만 적어요. 재료는 확실한 것만, 아니면 "집마다 달라요".

// 사진 출처(파일 → 제목·작가·허락)
export const FOOD_PHOTOS = {
 "pho": {
  "file": "pho.jpg",
  "title": "Tô phở bò tái ở Q1 (phở 24) ng27th4n2024 (1).jpg",
  "author": "Phương Huy",
  "license": "CC0",
  "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
  "source": "https://commons.wikimedia.org/wiki/File:T%C3%B4_ph%E1%BB%9F_b%C3%B2_t%C3%A1i_%E1%BB%9F_Q1_(ph%E1%BB%9F_24)_ng27th4n2024_(1).jpg"
 },
 "pho2": {
  "file": "pho2.jpg",
  "title": "Tô phở bò tái chín, ng14th7n2019 (1).jpg",
  "author": "Phương Huy",
  "license": "CC0",
  "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
  "source": "https://commons.wikimedia.org/wiki/File:T%C3%B4_ph%E1%BB%9F_b%C3%B2_t%C3%A1i_ch%C3%ADn,_ng14th7n2019_(1).jpg"
 },
 "pho-herbs": {
  "file": "pho-herbs.jpg",
  "title": "Pho 79 rau thom.jpg",
  "author": "RightCowLeftCoast",
  "license": "CC BY 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Pho_79_rau_thom.jpg"
 },
 "quay": {
  "file": "quay.jpg",
  "title": "Youtiao.jpg",
  "author": "Popo le Chien",
  "license": "CC0",
  "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
  "source": "https://commons.wikimedia.org/wiki/File:Youtiao.jpg"
 },
 "banhxeo": {
  "file": "banhxeo.jpg",
  "title": "Bánh xèo with pork sausage and shrimp served with various garnishes.jpg",
  "author": "Ser Amantio di Nicolao",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:B%C3%A1nh_x%C3%A8o_with_pork_sausage_and_shrimp_served_with_various_garnishes.jpg"
 },
 "banhxeo2": {
  "file": "banhxeo2.jpg",
  "title": "Bánh xèo nhân Mực, Nha Trang.jpg",
  "author": "ASM~viwiki",
  "license": "CC BY-SA 3.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
  "source": "https://commons.wikimedia.org/wiki/File:B%C3%A1nh_x%C3%A8o_nh%C3%A2n_M%E1%BB%B1c,_Nha_Trang.jpg"
 },
 "nuoccham": {
  "file": "nuoccham.jpg",
  "title": "Nước mắm ớt 20201127.jpg",
  "author": "Phương Huy",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:N%C6%B0%E1%BB%9Bc_m%E1%BA%AFm_%E1%BB%9Bt_20201127.jpg"
 },
 "btn": {
  "file": "btn.jpg",
  "title": "Banh trang nuong dalat.jpg",
  "author": "Blueconcorde",
  "license": "CC0",
  "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
  "source": "https://commons.wikimedia.org/wiki/File:Banh_trang_nuong_dalat.jpg"
 },
 "btn2": {
  "file": "btn2.jpg",
  "title": "Bánh tráng nướng TP. Hồ Chí Minh - street food in Ho Chi Minh City, Vietnam.jpg",
  "author": "Light Write",
  "license": "CC BY-SA 2.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
  "source": "https://commons.wikimedia.org/wiki/File:B%C3%A1nh_tr%C3%A1ng_n%C6%B0%E1%BB%9Bng_TP._H%E1%BB%93_Ch%C3%AD_Minh_-_street_food_in_Ho_Chi_Minh_City,_Vietnam.jpg"
 },
 "jeyuk": {
  "file": "jeyuk.jpg",
  "title": "Jeyuk-bokkeum 1.jpg",
  "author": "Charles Haynes",
  "license": "CC BY-SA 2.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
  "source": "https://commons.wikimedia.org/wiki/File:Jeyuk-bokkeum_1.jpg"
 },
 "nakji": {
  "file": "nakji.jpg",
  "title": "Nakji-bokkeum.jpg",
  "author": "박家상민",
  "license": "CC BY 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Nakji-bokkeum.jpg"
 },
 "tomchien": {
  "file": "tomchien.jpg",
  "title": "Deep fried prawns with shells, garlic sauce, ground black pepper.jpg",
  "author": "T.Tseng",
  "license": "CC BY 2.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
  "source": "https://commons.wikimedia.org/wiki/File:Deep_fried_prawns_with_shells,_garlic_sauce,_ground_black_pepper.jpg"
 },
 "tombo": {
  "file": "tombo.jpg",
  "title": "Grilled Garlic butter prawns with spicy prawn heads.jpg",
  "author": "Dixitkedar",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Grilled_Garlic_butter_prawns_with_spicy_prawn_heads.jpg"
 },
 "chagio": {
  "file": "chagio.jpg",
  "title": "Chả giò SG (nem rán giòn) ở quán bún riêu Bà Ti ng26th7n2023 (1).jpg",
  "author": "Phương Huy",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Ch%E1%BA%A3_gi%C3%B2_SG_(nem_r%C3%A1n_gi%C3%B2n)_%E1%BB%9F_qu%C3%A1n_b%C3%BAn_ri%C3%AAu_B%C3%A0_Ti_ng26th7n2023_(1).jpg"
 },
 "raumuong": {
  "file": "raumuong.jpg",
  "title": "Nghêu hấp sn 2012 (3).JPG",
  "author": "Phương Huy",
  "license": "Public domain",
  "licenseUrl": "",
  "source": "https://commons.wikimedia.org/wiki/File:Ngh%C3%AAu_h%E1%BA%A5p_sn_2012_(3).JPG"
 },
 "raumuong2": {
  "file": "raumuong2.jpg",
  "title": "Rau muống xào tỏi, tháng 4 năm 2018.jpg",
  "author": "Phương Huy",
  "license": "Public domain",
  "licenseUrl": "",
  "source": "https://commons.wikimedia.org/wiki/File:Rau_mu%E1%BB%91ng_x%C3%A0o_t%E1%BB%8Fi,_th%C3%A1ng_4_n%C4%83m_2018.jpg"
 },
 "sodiep": {
  "file": "sodiep.jpg",
  "title": "Sò điệp nướng với đậu phộng (1).jpg",
  "author": "Phương Huy",
  "license": "Public domain",
  "licenseUrl": "",
  "source": "https://commons.wikimedia.org/wiki/File:S%C3%B2_%C4%91i%E1%BB%87p_n%C6%B0%E1%BB%9Bng_v%E1%BB%9Bi_%C4%91%E1%BA%ADu_ph%E1%BB%99ng_(1).jpg"
 },
 "comchien": {
  "file": "comchien.jpg",
  "title": "Seafood Fried Rice.jpg",
  "author": "ProjectManhattan",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Seafood_Fried_Rice.jpg"
 },
 "caphe": {
  "file": "caphe.jpg",
  "title": "Cà phê sữa đá.jpg",
  "author": "하나두리",
  "license": "CC BY 2.0 kr",
  "licenseUrl": "https://creativecommons.org/licenses/by/2.0/kr/deed.en",
  "source": "https://commons.wikimedia.org/wiki/File:C%C3%A0_ph%C3%AA_s%E1%BB%AFa_%C4%91%C3%A1.jpg"
 },
 "caphe2": {
  "file": "caphe2.jpg",
  "title": "Cà phê sữa đá preparation.jpg",
  "author": "하나두리",
  "license": "CC BY 2.0 kr",
  "licenseUrl": "https://creativecommons.org/licenses/by/2.0/kr/deed.en",
  "source": "https://commons.wikimedia.org/wiki/File:C%C3%A0_ph%C3%AA_s%E1%BB%AFa_%C4%91%C3%A1_preparation.jpg"
 },
 "banhcan": {
  "file": "banhcan.jpg",
  "title": "Bánh căn in phan rang, vietnam.jpg",
  "author": "Saigon Time",
  "license": "CC0",
  "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
  "source": "https://commons.wikimedia.org/wiki/File:B%C3%A1nh_c%C4%83n_in_phan_rang,_vietnam.jpg"
 },
 "dau": {
  "file": "dau.jpg",
  "title": "Dâu tây trồng tại Đà Lạt (Việt Nam).jpg",
  "author": "Goodmorninghpvn",
  "license": "Public domain",
  "licenseUrl": "",
  "source": "https://commons.wikimedia.org/wiki/File:D%C3%A2u_t%C3%A2y_tr%E1%BB%93ng_t%E1%BA%A1i_%C4%90%C3%A0_L%E1%BA%A1t_(Vi%E1%BB%87t_Nam).jpg"
 },
 "kalguksu": {
  "file": "kalguksu.jpg",
  "title": "Korean.noodle-Kalguksu-01.jpg",
  "author": "jslander",
  "license": "CC BY 2.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
  "source": "https://commons.wikimedia.org/wiki/File:Korean.noodle-Kalguksu-01.jpg"
 }
};

export const WARN = {
  cilantro: { t: '고수·향채', d: '고수(ngò, rau mùi)나 향이 센 잎채소가 같이 나오거나 위에 얹혀요.', say: ['cilantro'] },
  chili: { t: '매운 고추', d: '생고추나 고추 소스가 따로 나와요. 아주 매울 수 있어요.', say: ['nospicy'] },
  seafood: { t: '해산물·갑각류', d: '새우·게·조개가 들어가요. 알레르기가 있으면 먼저 말해요.', say: ['allergy', 'hasshrimp'] },
  peanut: { t: '땅콩', d: '땅콩을 빻아 얹거나 소스에 넣어요.', say: ['nopeanut', 'haspeanut'] },
  rare: { t: '덜 익힌 고기', d: '얇은 생고기를 뜨거운 국물로 살짝 익혀 먹어요.', say: ['bochin'] },
  ice: { t: '얼음', d: '음료에 얼음이 들어가요. 걱정되면 얼음을 빼 달라고 해요.', say: ['noice'] },
};

// 새로 만든 "이렇게 말해요" 문장(되번역 확인, mp3 있음)
export const FOOD_SAY = [
  { id: 'phochin', vi: 'Cho tôi phở bò chín', pr: '쪼 또이 퍼 보 찐', ko: '익힌 소고기 쌀국수 주세요' },
  { id: 'bochin', vi: 'Cho tôi thịt bò chín kỹ', pr: '쪼 또이 팃 보 찐 끼', ko: '소고기를 완전히 익혀 주세요' },
  { id: 'morerau', vi: 'Cho tôi thêm rau nữa', pr: '쪼 또이 템 자우 느아', ko: '채소 더 주세요' },
  { id: 'morepaper', vi: 'Cho tôi thêm bánh tráng', pr: '쪼 또이 템 바잉 짱', ko: '라이스페이퍼 더 주세요' },
  { id: 'howeat', vi: 'Món này ăn thế nào?', pr: '먼 나이 안 테 나오?', ko: '이건 어떻게 먹어요?' },
  { id: 'whatin', vi: 'Trong món này có gì?', pr: '쫑 먼 나이 꼬 지?', ko: '이 음식에 뭐가 들어가요?' },
  { id: 'haspeanut', vi: 'Món này có đậu phộng không?', pr: '먼 나이 꼬 더우 퐁 콩?', ko: '이거 땅콩 들어가요?' },
  { id: 'hasshrimp', vi: 'Món này có tôm không?', pr: '먼 나이 꼬 똠 콩?', ko: '이거 새우 들어가요?' },
  { id: 'hottea', vi: 'Cho tôi trà nóng', pr: '쪼 또이 짜 넝', ko: '따뜻한 차 주세요' },
  { id: 'beer', vi: 'Cho tôi một chai bia', pr: '쪼 또이 못 짜이 비아', ko: '맥주 한 병 주세요' },
  { id: 'morequay', vi: 'Cho tôi thêm quẩy', pr: '쪼 또이 템 꿔이', ko: '꿔이(튀김빵) 더 주세요' },
  { id: 'scissors', vi: 'Cho tôi xin cái kéo', pr: '쪼 또이 씬 까이 께오', ko: '가위 좀 주세요' },
  { id: 'moresauce', vi: 'Cho tôi thêm nước chấm', pr: '쪼 또이 템 느억 짬', ko: '찍어 먹는 소스 더 주세요' },
];

// 음식 하나하나
export const DISHES = {
  // ---------- 우리 식사 ----------
  buffet: { ko: '호텔 아침 뷔페', vi: 'Buffet sáng', pr: '부페 쌍', src: 'usual', photos: [],
    what: '호텔 식당에서 먹는 아침 뷔페예요. 무엇이 나오는지는 호텔마다 달라요.',
    chips: ['집마다 달라요'], spice: 0, warn: [],
    eat: ['방 번호를 물어보면 말해요(메모지에 적어 두었어요).', '한 바퀴 둘러보고 먹을 것을 골라요.', '국수 코너가 있으면 요리사에게 말해 바로 끓여 받아요.'],
    tip: '커피는 아주 진하고 달 수 있어요. 따뜻한 물이나 차를 달라고 해도 돼요.', say: ['warmwater', 'hottea', 'cilantro'] },
  pho: { ko: '쌀국수 (퍼 보)', vi: 'Phở bò', pr: '퍼 보', src: 'conf', photos: ['pho', 'pho-herbs', 'pho2'],
    what: '소뼈를 오래 끓인 맑은 국물에 납작한 쌀국수와 소고기를 넣은 국수예요. 숙주·허브·라임·고추를 내 입맛대로 넣어 먹어요.',
    chips: ['쌀국수 면', '소고기', '소고기 국물', '파·양파', '숙주', '허브(바질 등)', '라임', '고추'], spice: 0, warn: ['rare', 'cilantro', 'chili'],
    kinds: [['tái', '따이', '얇은 생고기를 얹어 국물로 익혀요(분홍빛)'], ['chín', '찐', '푹 익힌 고기'], ['tái chín', '따이 찐', '둘 다']],
    eat: ['먼저 국물 맛을 봐요.', '숙주와 허브를 손으로 뜯어 넣고, 라임을 짜요. 고추는 조금씩.', '젓가락으로 면을, 숟가락으로 국물을 같이 떠 먹어요.'],
    tip: '덜 익은 고기가 꺼려지면 "익힌 고기"로 달라고 해요(아래 버튼). 생고기는 국물 속에 바로 넣어 두면 익어요.',
    say: ['phochin', 'cilantro', 'morerau', 'nospicy'] },
  quay: { ko: '꿔이 (튀김빵)', vi: 'Quẩy', pr: '꿔이', src: 'usual', photos: ['quay'],
    what: '밀가루 반죽을 길게 튀긴 빵이에요. 쌀국수 집 식탁에 놓여 있는 경우가 많아요.',
    chips: ['밀가루', '기름에 튀김'], spice: 0, warn: [],
    eat: ['한 입 크기로 뜯어요.', '쌀국수 국물에 적셔요.', '눅눅해지기 전에 먹어요.'],
    tip: '식탁에 놓인 것은 먹은 만큼 따로 계산하는 집도 있어요. 먹기 전에 물어봐도 돼요.', say: ['howmuch', 'morequay'] },
  banhxeo: { ko: '반쎄오 (베트남 부침개)', vi: 'Bánh xèo', pr: '바잉 쎄오', src: 'conf', photos: ['banhxeo', 'banhxeo2', 'nuoccham'],
    what: '쌀가루 반죽에 강황을 넣어 노랗고 바삭하게 부친 부침개예요. 그대로 먹지 않고 채소에 싸서 소스에 찍어 먹어요.',
    chips: ['쌀가루 반죽', '강황', '숙주', '새우·돼지고기(집마다 달라요)', '상추·허브', '느억짬 소스'], spice: 0, warn: ['seafood', 'cilantro', 'chili'],
    eat: ['상추(또는 라이스페이퍼)를 손바닥에 펴요.', '부침개를 한 조각 떼어 올리고 허브를 얹어요.', '돌돌 말아서 느억짬(생선소스에 라임·설탕·고추)에 찍어 먹어요.'],
    tip: '손으로 싸 먹어요. 물티슈를 챙기세요. 크면 가위를 달라고 해서 잘라요.', say: ['howeat', 'morepaper', 'moresauce', 'scissors'] },
  jeyuk: { ko: '제육볶음', vi: '한식', pr: '', src: 'conf', kr: true, photos: ['jeyuk'],
    what: '돼지고기를 고추장 양념에 채소와 볶은 한국 음식이에요. 한식당 저녁이에요.',
    chips: ['돼지고기', '고추장 양념', '양파 등 채소'], spice: 2, warn: ['chili'],
    eat: ['밥과 같이 먹어요.', '맵다면 물보다 밥을 같이 먹어요.', '반찬은 더 달라고 해도 돼요.'], say: [] },
  nakji: { ko: '낙지볶음', vi: '한식', pr: '', src: 'conf', kr: true, photos: ['nakji'],
    what: '낙지를 고추 양념에 채소와 볶은 한국 음식이에요. 한식당 점심이에요.',
    chips: ['낙지', '고추 양념', '채소'], spice: 2, warn: ['chili', 'seafood'],
    eat: ['밥 위에 얹어 먹어요.', '낙지는 질길 수 있어 작게 잘라 먹어요.', '오후에 버스를 오래 타요. 너무 맵게는 먹지 마세요.'], say: [] },
  kalguksu: { ko: '칼국수', vi: '한식', pr: '', src: 'conf', kr: true, photos: ['kalguksu'],
    what: '밀가루 반죽을 칼로 썰어 만든 국수를 따뜻한 국물에 끓인 한국 음식이에요. 출발 전 청주에서 먹어요(각자 부담).',
    chips: ['밀가루 면', '국물(집마다 달라요)'], spice: 0, warn: [], eat: [], say: [] },
  btn: { ko: '반짱느엉 (구운 라이스페이퍼)', vi: 'Bánh tráng nướng', pr: '바잉 짱 느엉', src: 'conf', photos: ['btn', 'btn2'],
    what: '얇은 라이스페이퍼를 숯불에 굽고 달걀과 파기름을 펴 바른 달랏 간식이에요. "베트남 피자"라고도 불러요.',
    chips: ['라이스페이퍼', '달걀(메추리알)', '파기름', '건새우', '고르는 토핑: 육포·소시지·치즈'], spice: 1, warn: ['seafood', 'chili'],
    eat: ['노점 앞에서 토핑을 골라요(패키지에 포함).', '숯불에 1~2분 구워 반으로 접어 줘요.', '뜨거우니 조금 식혀서, 접힌 채로 들고 먹어요.'],
    tip: '맵지 않게 하려면 "콩 까이"라고 말해요. 더 사 먹을 때는 노점 앞에서 값을 먼저 물어요(보통 1만 5천~2만 5천 동).',
    say: ['nospicy', 'howmuch', 'hasshrimp'] },
  tomchien: { ko: '갈릭 새우튀김', vi: 'Tôm chiên tỏi', pr: '똠 찌엔 또이', src: 'conf', photos: ['tomchien'],
    what: '새우를 바삭하게 튀겨 마늘을 듬뿍 얹은 요리예요.',
    chips: ['새우', '마늘', '튀김'], spice: 0, warn: ['seafood'],
    eat: ['껍질째 나오면 머리와 껍질을 손으로 벗겨요.', '마늘 튀김을 같이 얹어 먹어요.', '손 닦을 물티슈를 옆에 둬요.'],
    say: ['allergy', 'napkin'] },
  tombo: { ko: '갈릭 버터 소스 프라운', vi: 'Tôm sốt bơ tỏi', pr: '똠 쏫 버 또이', src: 'conf', photos: ['tombo'],
    what: '큰 새우(프라운)를 버터와 마늘 소스에 익힌 요리예요.',
    chips: ['큰 새우', '버터', '마늘'], spice: 0, warn: ['seafood'],
    eat: ['껍질을 벗겨요.', '소스를 듬뿍 묻혀 먹어요.', '남은 소스는 볶음밥에 얹어 먹어도 맛있어요.'],
    say: ['allergy', 'napkin'] },
  chagio: { ko: '씨푸드 스프링롤', vi: 'Chả giò hải sản', pr: '짜 져 하이 산', src: 'conf', photos: ['chagio'],
    what: '해산물 소를 넣어 돌돌 말아 바삭하게 튀긴 춘권이에요.',
    chips: ['튀긴 춘권 피', '해산물 소(집마다 달라요)', '상추', '찍어 먹는 소스'], spice: 0, warn: ['seafood', 'chili'],
    eat: ['상추가 나오면 춘권을 싸요.', '소스에 찍어요.', '속이 아주 뜨거워요. 반 갈라 식혀 먹어요.'],
    say: ['allergy', 'moresauce'] },
  raumuong: { ko: '모닝글로리와 조개', vi: 'Rau muống · Nghêu', pr: '자우 무옹 · 응에우', src: 'conf', photos: ['raumuong', 'raumuong2'],
    what: '모닝글로리는 공심채(rau muống)예요. 물가에서 자라는 채소로, 줄기 속이 비어 있어 아삭해요. 보통 마늘과 볶아요. 조개(nghêu)와 함께 나와요.',
    chips: ['공심채', '마늘', '조개'], spice: 0, warn: ['seafood'],
    eat: ['공심채는 젓가락으로 집어 밥이나 다른 요리와 같이 먹어요.', '조개는 껍데기를 잡고 살만 떼어 먹어요.', '입이 벌어지지 않은 조개는 먹지 마세요.'],
    say: ['allergy'] },
  sodiep: { ko: '땅콩 가리비구이', vi: 'Sò điệp nướng mỡ hành', pr: '써 디엡 느엉 머 하잉', src: 'conf', photos: ['sodiep'],
    what: '가리비를 껍데기째 굽고 파기름과 빻은 땅콩을 얹은 요리예요.',
    chips: ['가리비', '파기름', '빻은 땅콩'], spice: 0, warn: ['peanut', 'seafood'],
    eat: ['껍데기를 손으로 잡아요(뜨거워요).', '숟가락으로 살을 떠요.', '땅콩과 파기름을 같이 떠 먹어요.'],
    tip: '땅콩 알레르기가 있으면 땅콩 없이 달라고 미리 말해요.', say: ['nopeanut', 'haspeanut'] },
  chao: { ko: '조개죽', vi: 'Cháo nghêu', pr: '짜오 응에우', src: 'conf', photos: [],
    what: '쌀을 오래 끓인 죽에 조개를 넣은 음식이에요. 부드러운 음식이에요.',
    chips: ['쌀죽', '조개', '양념은 집마다 달라요'], spice: 0, warn: ['seafood'],
    eat: ['뜨거우니 가장자리부터 떠요.', '후추·파를 기호대로 넣어요.', '조개 껍데기가 있으면 조심해요.'],
    say: ['allergy'] },
  comchien: { ko: '해산물 볶음밥', vi: 'Cơm chiên hải sản', pr: '껌 찌엔 하이 산', src: 'conf', photos: ['comchien'],
    what: '밥에 새우 같은 해산물과 달걀을 넣어 볶은 볶음밥이에요.',
    chips: ['밥', '해산물', '달걀', '파'], spice: 0, warn: ['seafood'],
    eat: ['코스 끝 무렵에 나와요.', '덜어 먹을 그릇을 받아요.', '남은 소스를 얹어 먹어도 돼요.'],
    say: ['allergy', 'spoon'] },

  // ---------- 거리·야시장 (따로 사 먹는 것) ----------
  banhcan: { ko: '반깐 (작은 쌀전)', vi: 'Bánh căn', pr: '바잉 깐', src: 'usual', photos: ['banhcan'],
    what: '흙틀에 구운 작은 쌀전이에요. 느억맘이나 미트볼 소스(xíu mại)에 찍어 먹어요.',
    chips: ['쌀가루 반죽', '달걀 등 토핑(집마다 달라요)', '찍어 먹는 소스'], spice: 0, warn: ['chili'],
    eat: ['노점 앞에서 값을 먼저 물어요.', '소스 그릇에 한 개씩 담가요.', '파·고추는 조금씩.'], say: ['howmuch', 'nospicy'] },

  // ---------- 마실 것·과일 ----------
  caphe: { ko: '카페쓰어다 (연유 아이스커피)', vi: 'Cà phê sữa đá', pr: '까페 쓰어 다', src: 'usual', photos: ['caphe', 'caphe2'],
    what: '진하게 내린 커피에 연유와 얼음을 넣어요. 아주 진하고 달아요. 블랙은 "까페 덴 다"(cà phê đen đá).',
    chips: ['커피', '연유', '얼음'], spice: 0, warn: ['ice'],
    eat: ['필터에서 커피가 다 떨어질 때까지 기다려요.', '연유와 잘 저어요.', '얼음 컵에 부어 마셔요.'],
    tip: '진한 커피라 밤에 마시면 잠이 안 올 수 있어요.', say: ['lesssweet', 'noice'] },
  bia: { ko: '맥주', vi: 'Bia', pr: '비아', src: 'usual', photos: [],
    what: '야시장에서 반짱느엉과 함께 맥주 또는 커피 1잔이 나와요(패키지 포함). 베트남에서는 맥주에 얼음을 넣어 마시기도 해요.',
    chips: ['맥주', '얼음(넣는 집도 있어요)'], spice: 0, warn: ['ice'],
    eat: ['얼음이 싫으면 빼 달라고 해요.', '더 마시면 따로 계산해요. 값을 먼저 물어요.', '추운 밤엔 커피가 나을 수 있어요.'], say: ['beer', 'noice', 'howmuch'] },
  suadau: { ko: '뜨거운 두유', vi: 'Sữa đậu nành', pr: '쓰어 더우 나잉', src: 'usual', photos: [],
    what: '달랏의 추운 밤에 많이 마시는 따뜻한 두유예요. 빵을 곁들이기도 해요.',
    chips: ['콩', '설탕(집마다 달라요)'], spice: 0, warn: [],
    eat: ['값을 먼저 물어요.', '뜨거우니 천천히 마셔요.', '덜 달게 해 달라고 할 수 있어요.'], say: ['howmuch', 'lesssweet'] },
  dau: { ko: '달랏 딸기', vi: 'Dâu tây', pr: '저우 떠이', src: 'usual', photos: ['dau'],
    what: '서늘한 달랏에서 기르는 딸기예요. 시장에서 많이 팔아요.',
    chips: ['딸기'], spice: 0, warn: [],
    eat: ['값을 먼저 물어요.', '무른 과일이라 단단히 싸 달라고 해요.', '깨끗한 생수로 씻어 먹어요.'], say: ['howmuch', 'bag'] },
};

// 식사마다: 장소 id → 무엇이 나오나
export const MEALS = {
  breakfast: { title: '호텔 아침', when: '매일 아침', incl: true, note: '확정서엔 "호텔 조식"만 적혀 있어요. 아래는 보통 이래요.', dishes: ['buffet'] },
  pho: { title: '점심 · 퍼 틴 · 쌀국수', incl: true, line: '확정서에 "퍼 틴 · 쌀국수"로 적혀 있어요. 고기 익힘(따이·찐)을 고를 수 있어요.', dishes: ['pho', 'quay'] },
  'dinner-nt': { title: '저녁 · 엇히엠 · SNS 맛집 현지식', incl: true,
    line: '확정서엔 "엇히엠 · SNS 맛집 현지식"만 적혀 있어요. 나트랑에 베트남 가정식 식당 Ớt Hiểm(엇히엠)이 있지만, 이 집이 맞는지와 무엇이 나오는지는 확인하지 못했어요. 식당은 가이드가 알려 줘요.',
    dishes: [], reader: true },
  banhxeo: { title: '점심 · 푸동 하우스 · 반쎄오', incl: true, line: '확정서에 "반쎄오"로 적혀 있어요. 싸 먹는 법이 핵심이에요.', dishes: ['banhxeo'] },
  jeyuk: { title: '저녁 · 코레아나 · 제육볶음', incl: true, line: '한식 저녁이에요.', dishes: ['jeyuk'] },
  market: { title: '달랏 야시장', incl: true, line: '반짱느엉과 맥주 또는 커피 1잔이 나와요. 그 밖의 것은 따로 사 먹어요.', dishes: ['btn', 'bia', 'caphe'], extra: ['banhcan', 'suadau', 'dau'] },
  nakji: { title: '점심 · 맘스키친 · 낙지볶음', incl: true, line: '한식 점심이에요.', dishes: ['nakji'] },
  moc: { title: 'MOC · 씨푸드 석식', incl: true, line: '확정서에 적힌 7가지가 4인 1테이블로 나와요. 음료는 따로 계산해요.', dishes: ['tomchien', 'tombo', 'chagio', 'raumuong', 'sodiep', 'chao', 'comchien'] },
  kalguksu: { title: '저녁 · 서이령칼국수 (청주)', incl: false, line: '출발 전 저녁이에요. 각자 부담이에요.', dishes: ['kalguksu'] },
};

// 음식 도감 묶음
export const SECTIONS = [
  { k: 'ours', t: '우리 식사', d: '일정에 들어 있는 음식이에요.', ids: ['buffet', 'pho', 'quay', 'banhxeo', 'btn', 'tomchien', 'tombo', 'chagio', 'raumuong', 'sodiep', 'chao', 'comchien', 'jeyuk', 'nakji'] },
  { k: 'street', t: '거리·야시장', d: '따로 사 먹는 것이에요. 값을 먼저 물어요.', ids: ['banhcan'] },
  { k: 'drink', t: '마실 것·과일', d: '', ids: ['caphe', 'bia', 'suadau', 'dau'] },
];
