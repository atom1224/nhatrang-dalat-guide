// 식당·음식 안내. 사진은 위키미디어 공용(자유 이용 허락)에서 받아 하나씩 열어 보고 골랐어요. 모두 "예시 사진"이에요.
// src: 'conf' = 확정서에 적힌 메뉴, 'usual' = 보통 이래요(확정서에 없음).
// warn(알레르기 al만 빨강): cilantro(고수·향채) chili(매운 고추) seafood(해산물·갑각류) peanut(땅콩) rare(덜 익힌 고기) ice(얼음)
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
  "title": "Bánh xèo with nước mắm.jpg",
  "author": "Vivian D Nguyen",
  "license": "CC BY-SA 2.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
  "source": "https://commons.wikimedia.org/wiki/File:B%C3%A1nh_x%C3%A8o_with_n%C6%B0%E1%BB%9Bc_m%E1%BA%AFm.jpg"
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
  "title": "Rau muống xào tỏi (tháng 9 năm 2018) (4).jpg",
  "author": "Phương Huy",
  "license": "Public domain",
  "licenseUrl": "",
  "source": "https://commons.wikimedia.org/wiki/File:Rau_mu%E1%BB%91ng_x%C3%A0o_t%E1%BB%8Fi_(th%C3%A1ng_9_n%C4%83m_2018)_(4).jpg"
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
 },
 "buncha": {
  "file": "buncha.jpg",
  "title": "Bún chả Thụy Khuê.jpg",
  "author": "Viethavvh",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:B%C3%BAn_ch%E1%BA%A3_Th%E1%BB%A5y_Khu%C3%AA.jpg"
 },
 "buncha2": {
  "file": "buncha2.jpg",
  "title": "Bun-cha-hanoi.jpg",
  "author": "Valentin Orange",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Bun-cha-hanoi.jpg"
 },
 "chao": {
  "file": "chao.jpg",
  "title": "Cháo, Da Nang, Vietnam.jpg",
  "author": "Christopher Crouzet",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Ch%C3%A1o,_Da_Nang,_Vietnam.jpg"
 },
 "bia": {
  "file": "bia.jpg",
  "title": "Bia Saigon Special beer.jpg",
  "author": "Riza Nugraha  from Utrecht, The Netherlands",
  "license": "CC BY 2.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
  "source": "https://commons.wikimedia.org/wiki/File:Bia_Saigon_Special_beer.jpg"
 },
 "suadau": {
  "file": "suadau.jpg",
  "title": "A cup of hot soy milk (3076343897).jpg",
  "author": "Josefine Stenudd from Gothenburg, Sweden",
  "license": "CC BY 2.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
  "source": "https://commons.wikimedia.org/wiki/File:A_cup_of_hot_soy_milk_(3076343897).jpg"
 },
 "buffet": {
  "file": "buffet.jpg",
  "title": "Novotel Nairobi Westlands breakfast buffet.jpg",
  "author": "Sdkb",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Novotel_Nairobi_Westlands_breakfast_buffet.jpg"
 },
 "egg": {
  "file": "egg.jpg",
  "title": "Secret Cliff Resort, Phuket, Thailand- breakfast bar 26 December 2021 02.jpg",
  "author": "Sharon Hahn Darlin",
  "license": "CC BY 2.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
  "source": "https://commons.wikimedia.org/wiki/File:Secret_Cliff_Resort,_Phuket,_Thailand-_breakfast_bar_26_December_2021_02.jpg"
 },
 "bfpho": {
  "file": "bfpho.jpg",
  "title": "Pho and Eggs in Ho Chi Minh city.jpg",
  "author": "Jael from Ho Chi Minh City",
  "license": "CC BY-SA 2.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
  "source": "https://commons.wikimedia.org/wiki/File:Pho_and_Eggs_in_Ho_Chi_Minh_city.jpg"
 },
 "bread": {
  "file": "bread.jpg",
  "title": "Bánh mì Việt ngày 08 tháng 12 năm 2020 (1).jpg",
  "author": "Phương Huy",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:B%C3%A1nh_m%C3%AC_Vi%E1%BB%87t_ng%C3%A0y_08_th%C3%A1ng_12_n%C4%83m_2020_(1).jpg"
 },
 "yogurt": {
  "file": "yogurt.jpg",
  "title": "Yogurt fruit bowl.jpg",
  "author": "Jumbocombo0811",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Yogurt_fruit_bowl.jpg"
 },
 "phin": {
  "file": "phin.jpg",
  "title": "Cà phê sữa nóng ở quán Hoa sim tím tại Bình Tân.jpg",
  "author": "Phương Huy",
  "license": "Public domain",
  "licenseUrl": "",
  "source": "https://commons.wikimedia.org/wiki/File:C%C3%A0_ph%C3%AA_s%E1%BB%AFa_n%C3%B3ng_%E1%BB%9F_qu%C3%A1n_Hoa_sim_t%C3%ADm_t%E1%BA%A1i_B%C3%ACnh_T%C3%A2n.jpg"
 },
 "f-thanhlong": {
  "file": "f-thanhlong.jpg",
  "title": "Dragon Fruit cut by Shyamal.jpg",
  "author": "Shyamal Kumar Chaudhary",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Dragon_Fruit_cut_by_Shyamal.jpg"
 },
 "f-chanhday": {
  "file": "f-chanhday.jpg",
  "title": "Half a passionfruit with spoon.jpg",
  "author": "Victoria Rachitzky from Sao Paulo agora, Brasil",
  "license": "CC BY 2.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
  "source": "https://commons.wikimedia.org/wiki/File:Half_a_passionfruit_with_spoon.jpg"
 },
 "f-xoai": {
  "file": "f-xoai.jpg",
  "title": "Mangos - single and halved.jpg",
  "author": "Ivar Leidus",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Mangos_-_single_and_halved.jpg"
 },
 "f-dudu": {
  "file": "f-dudu.jpg",
  "title": "Halved papayas.jpg",
  "author": "Jburgos",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Halved_papayas.jpg"
 },
 "f-duahau": {
  "file": "f-duahau.jpg",
  "title": "Slices of watermelon.jpg",
  "author": "Funmoring46",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Slices_of_watermelon.jpg"
 },
 "f-nhan": {
  "file": "f-nhan.jpg",
  "title": "Longan Fruit.jpg",
  "author": "Sannidhishetty",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Longan_Fruit.jpg"
 },
 "f-chomchom": {
  "file": "f-chomchom.jpg",
  "title": "Rambutan fruit, half peeled.jpg",
  "author": "Frank Schulenburg",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Rambutan_fruit,_half_peeled.jpg"
 },
 "banhmi": {
  "file": "banhmi.jpg",
  "title": "Bánh mì thịt nguội.jpg",
  "author": "Minh Nguyen",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:B%C3%A1nh_m%C3%AC_th%E1%BB%8Bt_ngu%E1%BB%99i.jpg"
 },
 "nemnuong": {
  "file": "nemnuong.jpg",
  "title": "Mẹt nem nướng Nha Trang.jpg",
  "author": "Letruongan1122",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:M%E1%BA%B9t_nem_n%C6%B0%E1%BB%9Bng_Nha_Trang.jpg"
 },
 "bunchaca": {
  "file": "bunchaca.jpg",
  "title": "Bun cha ca nha trang.jpg",
  "author": "Nguyen Thi Quynh Tram",
  "license": "CC BY 3.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
  "source": "https://commons.wikimedia.org/wiki/File:Bun_cha_ca_nha_trang.jpg"
 },
 "goicuon": {
  "file": "goicuon.jpg",
  "title": "Gỏi cuốn.jpg",
  "author": "Tran Hai Duong",
  "license": "CC0",
  "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
  "source": "https://commons.wikimedia.org/wiki/File:G%E1%BB%8Fi_cu%E1%BB%91n.jpg"
 },
 "bapnuong": {
  "file": "bapnuong.jpg",
  "title": "Bắp nướng kiểu Việt Nam ở Đà Lạt năm 2011.jpg",
  "author": "Phương Huy",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:B%E1%BA%AFp_n%C6%B0%E1%BB%9Bng_ki%E1%BB%83u_Vi%E1%BB%87t_Nam_%E1%BB%9F_%C4%90%C3%A0_L%E1%BA%A1t_n%C4%83m_2011.jpg"
 },
 "nuocmia": {
  "file": "nuocmia.jpg",
  "title": "Sugarcanejuice.jpg",
  "author": "Food Trails",
  "license": "CC BY-SA 2.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
  "source": "https://commons.wikimedia.org/wiki/File:Sugarcanejuice.jpg"
 },
 "sinhto": {
  "file": "sinhto.jpg",
  "title": "Fresh-mango-smoothie 01.jpg",
  "author": "Vivekpat30",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Fresh-mango-smoothie_01.jpg"
 },
 "sodiep-px": {
  "file": "sodiep-px.jpg",
  "title": "Delicious gourmet grilled scallops with seasoning (Pexels 29249450)",
  "author": "Pexels 사진가(사진 페이지가 보안 확인으로 열리지 않아 이름 미확인)",
  "license": "Pexels License",
  "licenseUrl": "https://www.pexels.com/license/",
  "source": "https://www.pexels.com/photo/delicious-gourmet-grilled-scallops-with-seasoning-29249450/"
 }
};

export const WARN = {
  cilantro: { t: '고수·향채', s: '고수가 얹혀 나와요. 빼 달라고 할 수 있어요.', d: '고수(ngò, rau mùi)나 향이 센 잎채소가 같이 나오거나 위에 얹혀요.', say: ['cilantro'] },
  chili: { t: '매운 고추', s: '고추·고추 소스는 따로 나와요. 조금씩 넣어요.', d: '생고추나 고추 소스가 따로 나와요. 아주 매울 수 있어요.', say: ['nospicy'] },
  seafood: { t: '해산물·갑각류', al: true, d: '새우·게·조개가 들어가요. 알레르기가 있으면 먼저 말해요.', say: ['allergy', 'hasshrimp'] },
  peanut: { t: '땅콩', al: true, d: '땅콩을 빻아 얹거나 소스에 넣어요.', say: ['nopeanut', 'haspeanut'] },
  rare: { t: '덜 익힌 고기', s: '고기가 분홍빛일 수 있어요. 더 익혀 달라고 할 수 있어요.', d: '얇은 고기를 살짝만 익혀 내기도 해요. 뜨거운 국물에 담가 두면 더 익어요.', say: ['bochin'] },
  ice: { t: '얼음', s: '얼음이 들어가요. 빼 달라고 할 수 있어요.', d: '음료에 얼음이 들어가요. 걱정되면 얼음을 빼 달라고 해요.', say: ['noice'] },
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
  { id: 'onepho', vi: 'Cho tôi một tô phở', pr: '쪼 또이 못 또 퍼', ko: '쌀국수 한 그릇 주세요' },
  { id: 'omelet', vi: 'Cho tôi một phần trứng tráng (omelet)', pr: '쪼 또이 못 펀 쯩 짱 (오믈렛)', ko: '오믈렛 주세요' },
  { id: 'friedegg', vi: 'Cho tôi trứng ốp la', pr: '쪼 또이 쯩 옵 라', ko: '달걀 프라이 주세요' },
  { id: 'fruithow', vi: 'Quả này ăn thế nào?', pr: '꽈 나이 안 테 나오?', ko: '이 과일은 어떻게 먹어요?' },
];

// 음식 하나하나
export const DISHES = {
  // ---------- 우리 식사 ----------
  buffet: { ko: '호텔 아침 뷔페', vi: 'Buffet sáng', pr: '부페 쌍', src: 'usual', photos: ['buffet', 'bfpho', 'egg'],
    cap: '다른 호텔의 아침 뷔페 예시 사진 · 우리 호텔과 달라요',
    what: '호텔 식당에서 먹는 아침 뷔페예요. 후기로 보면 두 호텔 모두 쌀국수 코너, 달걀 코너, 빵, 열대 과일이 있어요.',
    chips: ['쌀국수 코너', '달걀 요리', '빵·크루아상', '열대 과일', '커피·주스'], spice: 0, warn: [],
    eat: ['방 번호를 물어보면 말해요(메모지에 적어 두었어요).', '한 바퀴 둘러보고 먹을 것을 골라요.', '쌀국수 코너에서 그릇을 받아 요리사에게 말하면 국물을 부어 줘요.'],
    tip: '커피는 아주 진하고 달 수 있어요. 따뜻한 물이나 차를 달라고 해도 돼요.', say: ['warmwater', 'hottea', 'cilantro'] },
  pho: { ko: '쌀국수 (퍼 보)', vi: 'Phở bò', pr: '퍼 보', src: 'conf', photos: ['pho', 'pho-herbs', 'pho2'],
    cap: '일반 쌀국수 예시 사진 · 퍼 틴은 볶은 소고기와 파를 듬뿍 얹어요',
    what: '소뼈를 오래 끓인 국물에 납작한 쌀국수와 소고기를 넣은 국수예요. 퍼 틴은 소고기를 마늘과 센 불에 살짝 볶아 얹고 파를 듬뿍 올려요(퍼 따이 란, phở tái lăn).',
    chips: ['쌀국수 면', '볶은 소고기', '소고기 국물', '파 듬뿍', '숙주·허브(따로)', '라임', '고추'], spice: 0, warn: ['rare', 'cilantro', 'chili'],
    eat: ['먼저 국물 맛을 봐요.', '숙주와 허브를 넣고 싶은 만큼 넣고, 라임을 짜요. 고추는 조금씩.', '젓가락으로 면을, 숟가락으로 국물을 같이 떠 먹어요.'],
    tip: '패키지 식사라 메뉴는 정해져 나와요. 볶은 고기가 덜 익어 보이면 "소고기를 완전히 익혀 주세요"라고 말해요(아래 버튼). 고기를 뜨거운 국물에 담가 두어도 더 익어요.',
    say: ['bochin', 'cilantro', 'morerau', 'nospicy'] },
  chagio2: { ko: '짜조 (튀긴 춘권)', vi: 'Chả giò', pr: '짜 져', src: 'review', photos: ['chagio'],
    what: '다진 고기와 채소를 라이스페이퍼에 말아 바삭하게 튀긴 춘권이에요. 패키지 식사에 자주 곁들여 나와요(퍼 틴 후기 2곳, 엇히엠 여행사 안내문).',
    chips: ['튀긴 춘권 피', '다진 고기·채소(집마다 달라요)', '찍어 먹는 소스'], spice: 0, warn: ['chili'],
    eat: ['소스에 찍어요.', '속이 아주 뜨거워요. 반 갈라 식혀 먹어요.', '쌀국수와 번갈아 먹어요.'],
    say: ['moresauce', 'whatin'] },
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
    what: '모닝글로리는 공심채(rau muống)예요. 줄기 속이 비어 있어 아삭해요. 이 식당에선 맛조개와 함께 마늘에 볶아 나왔다는 후기가 많아요(4곳).',
    chips: ['공심채', '마늘', '조개(맛조개)'], spice: 0, warn: ['seafood'],
    eat: ['공심채와 조갯살을 젓가락으로 같이 집어 먹어요.', '껍데기가 있으면 살만 떼어 먹어요.', '입이 벌어지지 않은 조개는 먹지 마세요.'],
    say: ['allergy'] },
  sodiep: { ko: '땅콩 가리비구이', vi: 'Sò điệp nướng mỡ hành', pr: '써 디엡 느엉 머 하잉', src: 'conf', photos: ['sodiep-px', 'sodiep'],
    cap: '가리비구이 예시 사진 · 이 식당은 파기름에 빻은 땅콩을 얹어 나와요(둘째 사진)',
    what: '가리비를 껍데기째 굽고 파기름과 빻은 땅콩을 얹은 요리예요. 이 식당 후기 3곳에 같은 모습으로 나와요.',
    chips: ['가리비', '파기름', '빻은 땅콩'], spice: 0, warn: ['peanut', 'seafood'],
    eat: ['껍데기를 손으로 잡아요(뜨거워요).', '숟가락으로 살을 떠요.', '땅콩과 파기름을 같이 떠 먹어요.'],
    tip: '땅콩 알레르기가 있으면 땅콩 없이 달라고 미리 말해요.', say: ['nopeanut', 'haspeanut'] },
  chao: { ko: '조개죽', vi: 'Cháo nghêu', pr: '짜오 응에우', src: 'conf', photos: ['chao'],
    cap: '베트남 죽 예시 사진 · 조개가 보이지 않아요. 실제와 다를 수 있어요',
    what: '쌀을 오래 끓인 죽에 조개를 넣은 음식이에요. 부드러운 음식이에요.',
    chips: ['쌀죽', '조개', '양념은 집마다 달라요'], spice: 0, warn: ['seafood'],
    eat: ['뜨거우니 가장자리부터 떠요.', '후추·파를 기호대로 넣어요.', '조개 껍데기가 있으면 조심해요.'],
    say: ['allergy'] },
  comchien: { ko: '해산물 볶음밥', vi: 'Cơm chiên hải sản', pr: '껌 찌엔 하이 산', src: 'conf', photos: ['comchien'],
    what: '밥에 새우 같은 해산물과 달걀을 넣어 볶은 볶음밥이에요.',
    chips: ['밥', '해산물', '달걀', '파'], spice: 0, warn: ['seafood'],
    eat: ['코스 끝 무렵에 나와요.', '덜어 먹을 그릇을 받아요.', '남은 소스를 얹어 먹어도 돼요.'],
    say: ['allergy', 'spoon'] },

  buncha: { ko: '분짜 (숯불 돼지고기와 가는 쌀국수)', vi: 'Bún chả', pr: '분 짜', src: 'review', photos: ['buncha', 'buncha2'],
    what: '숯불에 구운 돼지고기를 새콤달콤한 소스 그릇에 담가 내고, 가는 쌀국수(분)와 상추·허브를 같이 찍어 먹는 하노이 음식이에요.',
    chips: ['가는 쌀국수(분)', '구운 돼지고기', '느억짬 소스(생선소스·라임·설탕)', '상추·허브', '고추·마늘(따로)'], spice: 0, warn: ['cilantro', 'chili'],
    eat: ['국수를 조금 집어 소스 그릇에 담가요.', '고기와 채소를 같이 떠서 먹어요.', '상추에 국수와 고기를 싸서 소스에 찍어 먹어도 돼요.'],
    tip: '소스는 마시는 국물이 아니라 찍어 먹는 소스예요.', say: ['howeat', 'morerau', 'moresauce'] },
  raumuongxao: { ko: '모닝글로리 마늘볶음', vi: 'Rau muống xào tỏi', pr: '자우 무옹 싸오 또이', src: 'review', photos: ['raumuong2'],
    what: '공심채(모닝글로리)를 마늘과 센 불에 볶은 채소 요리예요. 줄기 속이 비어 있어 아삭해요. 베트남 식당 상차림에 자주 나와요.',
    chips: ['공심채', '마늘', '기름·간장 또는 생선소스'], spice: 0, warn: [],
    eat: ['젓가락으로 집어 밥이나 다른 요리와 같이 먹어요.', '줄기가 길면 가위로 잘라 달라고 해요.'], say: ['scissors', 'whatin'] },

  comchien2: { ko: '볶음밥', vi: 'Cơm chiên', pr: '껌 찌엔', src: 'review', photos: ['comchien'],
    cap: '볶음밥 예시 사진(해산물 볶음밥) · 들어가는 재료는 집마다 달라요',
    what: '밥을 달걀·채소·고기 등과 함께 볶은 음식이에요. 베트남 식당 상차림에 자주 나와요.',
    chips: ['밥', '달걀', '채소', '고기나 해산물(집마다 달라요)'], spice: 0, warn: [],
    eat: ['덜어 먹을 그릇에 덜어요.', '다른 요리와 같이 먹어요.'], say: ['whatin', 'hasshrimp'] },

  // ---------- 거리·야시장 (따로 사 먹는 것) ----------
  banhcan: { ko: '반깐 (작은 쌀전)', vi: 'Bánh căn', pr: '바잉 깐', src: 'usual', photos: ['banhcan'],
    what: '흙틀에 구운 작은 쌀전이에요. 느억맘이나 미트볼 소스(xíu mại)에 찍어 먹어요.',
    chips: ['쌀가루 반죽', '달걀 등 토핑(집마다 달라요)', '찍어 먹는 소스'], spice: 0, warn: ['chili'],
    eat: ['노점 앞에서 값을 먼저 물어요.', '소스 그릇에 한 개씩 담가요.', '파·고추는 조금씩.'], say: ['howmuch', 'nospicy'] },

  banhmi: { ko: '반미 (베트남 바게트 샌드위치)', vi: 'Bánh mì', pr: '바잉 미', src: 'usual', photos: ['banhmi'],
    what: '겉이 바삭한 베트남 바게트를 갈라 고기·햄·파테와 채소 절임, 오이, 고수를 넣은 샌드위치예요.',
    chips: ['바게트', '고기·햄·파테(집마다 달라요)', '절인 무·당근', '오이', '고수', '고추 소스'], spice: 1, warn: ['cilantro', 'chili'],
    eat: ['노점 앞에서 값을 먼저 물어요.', '고수나 고추가 싫으면 빼 달라고 해요.', '종이에 싸 준 채로 들고 먹어요.'], say: ['howmuch', 'cilantro', 'nospicy'] },
  nemnuong: { ko: '넴느엉 (숯불 돼지고기 꼬치 쌈)', vi: 'Nem nướng', pr: '넴 느엉', src: 'usual', photos: ['nemnuong'],
    what: '양념한 다진 돼지고기를 꼬치에 끼워 숯불에 구운 것이에요. 나트랑 쪽 음식으로, 라이스페이퍼에 채소와 함께 싸서 걸쭉한 소스에 찍어 먹어요.',
    chips: ['다진 돼지고기', '라이스페이퍼', '상추·허브·오이', '찍어 먹는 소스(땅콩이 들어가는 집이 많아요)'], spice: 0, warn: ['peanut', 'cilantro'],
    eat: ['라이스페이퍼를 펴고 채소와 고기를 올려요.', '돌돌 말아 소스에 찍어요.', '땅콩 알레르기가 있으면 소스를 먼저 물어요.'], say: ['howeat', 'haspeanut', 'howmuch'] },
  bunchaca: { ko: '분짜까 (어묵 쌀국수)', vi: 'Bún chả cá', pr: '분 짜 까', src: 'usual', photos: ['bunchaca'],
    what: '생선살로 만든 어묵(짜까)을 가는 쌀국수에 얹고 맑은 생선 국물을 부은 국수예요. 나트랑에서 많이 먹어요.',
    chips: ['가는 쌀국수(분)', '생선 어묵', '생선 국물', '파·허브', '고추·라임(따로)'], spice: 0, warn: ['seafood', 'cilantro', 'chili'],
    eat: ['국물 맛을 먼저 봐요.', '라임·고추는 조금씩 넣어요.', '젓가락과 숟가락을 같이 써요.'], say: ['howmuch', 'cilantro', 'nospicy'] },
  goicuon: { ko: '고이꾸온 (생 월남쌈)', vi: 'Gỏi cuốn', pr: '고이 꾸온', src: 'usual', photos: ['goicuon'],
    what: '라이스페이퍼에 새우·돼지고기·가는 쌀국수·채소를 말아 튀기지 않고 내는 쌈이에요.',
    chips: ['라이스페이퍼', '새우', '돼지고기', '가는 쌀국수', '상추·허브', '땅콩 소스나 느억맘'], spice: 0, warn: ['seafood', 'peanut', 'cilantro'],
    eat: ['한 개씩 들고 소스에 찍어 먹어요.', '소스에 땅콩이 들어가는지 물어봐요.'], say: ['haspeanut', 'hasshrimp', 'howmuch'] },
  bapnuong: { ko: '구운 옥수수·고구마', vi: 'Bắp nướng · Khoai lang nướng', pr: '밥 느엉 · 코아이 랑 느엉', src: 'usual', photos: ['bapnuong'],
    what: '야시장 숯불에 구운 옥수수와 고구마예요. 옥수수에는 파기름을 발라 주기도 해요.',
    chips: ['옥수수', '고구마', '파기름(옥수수)'], spice: 0, warn: [],
    eat: ['값을 먼저 물어요.', '뜨거우니 종이에 싸서 들어요.'], say: ['howmuch'] },
  // ---------- 마실 것·과일 ----------
  kembo: { ko: '껨버 (아보카도 아이스크림)', vi: 'Kem bơ', pr: '껨 버', src: 'usual', photos: [],
    what: '아보카도를 갈아 컵에 담고 코코넛 아이스크림을 얹은 달랏 디저트예요.',
    chips: ['아보카도', '코코넛 아이스크림', '연유·설탕(집마다 달라요)'], spice: 0, warn: [],
    eat: ['값을 먼저 물어요.', '아이스크림과 아보카도를 섞어 떠먹어요.'], say: ['howmuch', 'lesssweet'] },
  caphedua: { ko: '코코넛 커피', vi: 'Cà phê dừa', pr: '까페 즈어', src: 'usual', photos: [],
    what: '진한 베트남 커피에 코코넛 밀크와 얼음을 갈아 넣은 음료예요. 달아요.',
    chips: ['커피', '코코넛 밀크', '연유', '얼음'], spice: 0, warn: ['ice'],
    eat: ['저어 가며 마셔요.', '진한 커피라 밤에는 조금만 마셔요.'], say: ['lesssweet', 'howmuch'] },
  nuocmia: { ko: '사탕수수 주스', vi: 'Nước mía', pr: '느억 미어', src: 'usual', photos: ['nuocmia'],
    what: '사탕수수 줄기를 기계로 눌러 짜낸 주스예요. 금귤을 같이 짜 넣기도 해요.',
    chips: ['사탕수수', '금귤(넣는 집도 있어요)', '얼음'], spice: 0, warn: ['ice'],
    eat: ['값을 먼저 물어요.', '얼음이 싫으면 빼 달라고 해요.'], say: ['howmuch', 'noice'] },
  sinhto: { ko: '신또 (과일 스무디)', vi: 'Sinh tố', pr: '신 또', src: 'usual', photos: ['sinhto'],
    what: '과일을 연유·얼음과 함께 간 스무디예요. 망고·아보카도·딸기 등에서 골라요.',
    chips: ['과일', '연유', '얼음'], spice: 0, warn: ['ice'],
    eat: ['과일을 손가락으로 가리켜 골라요.', '덜 달게 해 달라고 할 수 있어요.'], say: ['howmuch', 'lesssweet', 'noice'] },

  caphe: { ko: '카페쓰어다 (연유 아이스커피)', vi: 'Cà phê sữa đá', pr: '까페 쓰어 다', src: 'usual', photos: ['caphe', 'caphe2'],
    what: '진하게 내린 커피에 연유와 얼음을 넣어요. 아주 진하고 달아요. 블랙은 "까페 덴 다"(cà phê đen đá).',
    chips: ['커피', '연유', '얼음'], spice: 0, warn: ['ice'],
    eat: ['필터에서 커피가 다 떨어질 때까지 기다려요.', '연유와 잘 저어요.', '얼음 컵에 부어 마셔요.'],
    tip: '진한 커피라 밤에 마시면 잠이 안 올 수 있어요.', say: ['lesssweet', 'noice'] },
  bia: { ko: '맥주', vi: 'Bia', pr: '비아', src: 'usual', photos: ['bia'],
    what: '야시장에서 반짱느엉과 함께 맥주 또는 음료 1잔이 나와요(패키지 포함). 베트남에서는 맥주에 얼음을 넣어 마시기도 해요.',
    chips: ['맥주', '얼음(넣는 집도 있어요)'], spice: 0, warn: ['ice'],
    eat: ['얼음이 싫으면 빼 달라고 해요.', '더 마시면 따로 계산해요. 값을 먼저 물어요.', '맥주가 싫으면 음료로 달라고 해요.'], say: ['beer', 'noice', 'howmuch'] },
  suadau: { ko: '뜨거운 두유', vi: 'Sữa đậu nành', pr: '쓰어 더우 나잉', src: 'usual', photos: ['suadau'],
    what: '달랏의 추운 밤에 많이 마시는 따뜻한 두유예요. 빵을 곁들이기도 해요.',
    chips: ['콩', '설탕(집마다 달라요)'], spice: 0, warn: [],
    eat: ['값을 먼저 물어요.', '뜨거우니 천천히 마셔요.', '덜 달게 해 달라고 할 수 있어요.'], say: ['howmuch', 'lesssweet'] },
  dau: { ko: '달랏 딸기', vi: 'Dâu tây', pr: '저우 떠이', src: 'usual', photos: ['dau'],
    what: '서늘한 달랏에서 기르는 딸기예요. 시장에서 많이 팔아요.',
    chips: ['딸기'], spice: 0, warn: [],
    eat: ['값을 먼저 물어요.', '무른 과일이라 단단히 싸 달라고 해요.', '깨끗한 생수로 씻어 먹어요.'], say: ['howmuch', 'bag'] },
};

// 식사마다: 장소 id → 어떤 식당인지(about) · 근거(ev) · 알아 두면 좋은 것(good) · 무엇이 나오나
// ev: conf = 확정서에 적힌 메뉴, review = 후기 기준(n곳 읽음), usual = 보통 이래요. 출처는 SOURCES.md
export const MEALS = {
  breakfast: { title: '호텔 아침', when: '매일 아침', incl: true, note: '확정서엔 "호텔 조식"만 적혀 있어요.',
    about: '호텔 식당에서 먹는 아침 뷔페예요. 쌀국수 코너, 달걀 코너, 빵, 열대 과일이 있는 상차림이 보통이에요.',
    ev: { k: 'review', n: 7 },
    good: ['쌀국수 코너는 그릇을 받아 요리사에게 말하면 국물을 부어 줘요.', '달걀 코너에서 프라이나 오믈렛을 해 주기도 해요.', '과일과 국수 종류는 날마다 조금씩 달라요.'],
    dishes: ['buffet'] },
  pho: { title: '점심 · 퍼 틴 · 쌀국수', incl: true,
    line: '확정서에 "퍼 틴 · 쌀국수"로 적혀 있어요. 패키지 식사라 메뉴는 정해져 나와요. 덜 익은 고기가 걱정되면 "고기를 완전히 익혀 주세요"라고 말해요.',
    about: '하노이에서 시작한 쌀국수 집의 나트랑 가게예요. 소고기를 센 불에 살짝 볶아 얹고 파를 듬뿍 올린 쌀국수(퍼 따이 란)로 알려져 있어요. 패키지 손님이 많이 와요.',
    ev: { k: 'review', n: 8 },
    good: ['라임과 고추가 먼저 나오고, 마늘 절임·양념장은 식탁 끝에 있었다는 후기가 있어요.', '패키지는 쌀국수에 짜조(튀긴 춘권)가 같이 나왔다는 후기가 2곳이에요.', '숙주와 허브는 원하는 만큼 넣어요. 고수가 싫으면 빼고 넣어요.'],
    dishes: ['pho', 'chagio2', 'quay'] },
  'dinner-nt': { title: '저녁 · 엇히엠 · SNS 맛집 현지식', incl: true,
    line: '확정서엔 "엇히엠 · SNS 맛집 현지식"으로 적혀 있어요. 여행사마다 상차림이 달라요. 아래는 패키지 후기에 자주 나온 음식이에요.',
    about: '나트랑 시내의 베트남 가정식 식당이에요. 패키지 손님이 많이 와요. 여러 요리가 한 상(정식)으로 같이 나와요.',
    ev: { k: 'review', n: 8 },
    good: ['음료는 포함이 아니에요. 마시면 따로 내요(후기 2곳).', '분짜와 반쎄오는 채소나 라이스페이퍼에 싸서 소스에 찍어 먹어요.', '밥과 반찬(두부튀김·갈비찜·국)으로 나왔다는 후기도 있어요.'],
    dishes: ['buncha', 'banhxeo', 'raumuongxao'], extraT: '이것도 나올 수 있어요', extraD: '여행사 안내문과 다른 패키지 후기에 나온 음식이에요.', extra: ['chagio2', 'pho', 'goicuon', 'comchien2'], reader: true },
  banhxeo: { title: '점심 · 푸동 하우스 · 반쎄오', incl: true,
    line: '상품 안내에 "분짜 + 반쎄오 정식"으로 적혀 있어요. 싸 먹는 법이 핵심이에요.',
    about: '정원이 있는 빌라를 식당으로 쓰는 달랏의 베트남 음식점이에요. 패키지 손님이 많이 와요. 분짜와 반쎄오를 같이 내는 정식이 대표예요.',
    ev: { k: 'review', n: 5 },
    good: ['반쎄오와 분짜 모두 상추·허브에 싸서 소스에 찍어 먹어요.', '볶음밥과 모닝글로리 볶음이 같이 나왔다는 후기도 있어요.', '손으로 싸 먹어요. 물티슈를 챙겨요.'],
    dishes: ['banhxeo', 'buncha'] },
  jeyuk: { title: '저녁 · 코레아나 · 제육볶음', incl: true, line: '확정서에 "제육볶음"으로 적혀 있어요. 한식 저녁이에요.',
    about: '달랏의 한식당이에요. 패키지 손님이 많이 와요. 기본 반찬이 깔리고 메인 요리와 국물 요리가 함께 나오는 한식 상차림이에요.',
    ev: { k: 'review', n: 3 },
    good: ['동태탕 같은 따뜻한 국물이 같이 나왔다는 후기가 있어요.', '술은 따로 주문했다는 후기가 있어요.', '반찬은 더 달라고 해도 돼요.'],
    dishes: ['jeyuk'] },
  market: { title: '달랏 야시장', incl: true, line: '반짱느엉과 맥주 또는 음료 1잔이 나와요. 그 밖의 것은 따로 사 먹어요.',
    about: '달랏 시장 앞 거리에 저녁마다 서는 야시장이에요. 오후 5시쯤 노점이 깔리고 저녁 7~10시가 가장 붐벼요.',
    ev: { k: 'conf' },
    good: ['상품 안내에 "반짱느엉 + 맥주 또는 음료 1인 1잔"으로 적혀 있어요.', '더 사 먹을 때는 노점 앞에서 값을 먼저 물어요.', '밤에는 쌀쌀해요. 겉옷을 챙겨요.'],
    dishes: ['btn', 'bia'], extra: ['banhcan', 'suadau', 'dau'] },
  nakji: { title: '점심 · 맘스키친 · 낙지볶음', incl: true, line: '확정서에 "낙지볶음"으로 적혀 있어요. 한식 점심이에요.',
    about: '달랏의 한식당이에요. 단체·패키지 손님이 많이 와요.',
    ev: { k: 'review', n: 4 },
    good: ['낙지볶음은 4명이 한 접시를 나눠 먹었다는 후기가 있어요.', '반찬과 국물 요리가 같이 나오는 한식 상차림이에요.', '오후에 버스를 오래 타요. 너무 맵게는 먹지 마세요.'],
    dishes: ['nakji'] },
  moc: { title: 'MOC · 씨푸드 석식', incl: true, line: '확정서에 적힌 7가지가 4인 1테이블로 나와요. 음료는 따로 계산해요.',
    about: '해산물 식당 "목(MOC)"의 나트랑 가게예요. 다낭 본점이 미쉐린 가이드에 올랐어요. 1층은 에어컨 없는 트인 자리, 2층은 에어컨 자리예요.',
    ev: { k: 'review', n: 5 },
    good: ['땅콩이 기본 안주로 나와요. 땅콩 알레르기가 있으면 먼저 말해요(후기 4곳).', '모닝글로리는 맛조개와 함께 볶아 나왔다는 후기가 많아요.', '새우 껍질을 직원이 까 주었다는 후기도 있어요.'],
    dishes: ['tomchien', 'tombo', 'chagio', 'raumuong', 'sodiep', 'chao', 'comchien'] },
  kalguksu: { title: '저녁 · 서이령칼국수 (청주)', incl: false, line: '출발 전 저녁이에요. 각자 부담이에요.',
    about: '청주의 칼국수 집이에요. 직접 뽑은 면에 닭 국물을 쓴 닭칼국수가 대표예요. 맑은 맛과 얼큰한 맛 중에 골라요.',
    ev: { k: 'review', n: 3 },
    good: ['면을 직접 뽑아 써요. 나오는 데 시간이 걸렸다는 후기도 있어요.', '김치는 직접 덜어 먹는다는 후기가 있어요.', '키오스크로 주문했다는 후기가 있어요.'],
    dishes: ['kalguksu'] },
};

// 음식 도감 묶음
export const SECTIONS = [
  { k: 'ours', t: '우리 식사', d: '일정에 들어 있는 음식이에요.', ids: ['buffet', 'pho', 'chagio2', 'quay', 'banhxeo', 'buncha', 'raumuongxao', 'comchien2', 'btn', 'tomchien', 'tombo', 'chagio', 'raumuong', 'sodiep', 'chao', 'comchien', 'jeyuk', 'nakji'] },
  { k: 'street', t: '거리·야시장', d: '따로 사 먹는 것이에요. 값을 먼저 물어요.', ids: ['banhcan', 'banhmi', 'nemnuong', 'bunchaca', 'goicuon', 'bapnuong'] },
  { k: 'drink', t: '마실 것·과일', d: '', ids: ['caphe', 'caphedua', 'bia', 'suadau', 'nuocmia', 'sinhto', 'kembo', 'dau'] },
];

// 호텔 아침 안내(#/food/buffet): 호텔 이름은 적지 않아요. 후기 기준은 SOURCES.md
export const BREAKFAST = {
  notes: [
    { k: 'nt', t: '나트랑 호텔 아침', ev: { k: 'review', n: 4 },
      d: '높은 층 수영장 옆 식당이에요. 빵·과일·샐러드·달걀·더운 요리가 있고, 쌀국수 코너에서 그 자리에서 말아 줘요. 국수 종류가 날마다 바뀐다는 후기, 생과일 주스나 김밥이 나왔다는 후기도 있어요.' },
    { k: 'dl', t: '달랏 호텔 아침', ev: { k: 'review', n: 3 },
      d: '지하 1층 식당이에요(아침 6시~6시 반쯤부터 10시까지). 쌀국수 코너에서 국물을 부어 주고, 달걀 요리·빵·열대 과일이 나와요. 크루아상과 달랏 우유, 오믈렛을 해 주는 달걀 코너, 닭고기 국수가 있었다는 후기도 있어요.' },
  ],
  stations: [
    { k: 'noodle', t: '쌀국수 코너', vi: 'Phở', photo: 'bfpho',
      d: '그릇을 받아 요리사에게 말하면 면과 고기를 담고 뜨거운 국물을 부어 줘요. 고수·라임·고추·숙주는 옆에서 내가 넣어요.', say: ['onepho', 'cilantro'] },
    { k: 'egg', t: '달걀 코너', vi: 'Trứng', photo: 'egg',
      d: '요리사에게 말하면 그 자리에서 해 줘요. 오믈렛은 넣을 재료(양파·햄·토마토 등)를 손가락으로 가리키면 돼요. 삶은 달걀은 따로 놓여 있기도 해요.', say: ['friedegg', 'omelet'] },
    { k: 'bread', t: '반미·빵', vi: 'Bánh mì', photo: 'bread',
      d: '바게트(반미)·크루아상·식빵이 있어요. 버터나 잼을 발라 먹고, 달걀·햄을 끼워 먹어도 돼요.', say: [] },
    { k: 'yogurt', t: '요거트', vi: 'Sữa chua', photo: 'yogurt',
      d: '작은 컵이나 큰 그릇에 담겨 있어요. 과일을 얹어 먹어요. 달랏은 우유가 유명해요.', say: [] },
    { k: 'coffee', t: '베트남 커피', vi: 'Cà phê', photo: 'phin',
      d: '아주 진하고, 연유를 넣으면 많이 달아요. 연하게 마시려면 뜨거운 물을 더 부어요. 차나 주스도 있어요.', say: ['warmwater', 'lesssweet'] },
  ],
  fruitNote: '어느 과일이 나오는지는 호텔과 날짜마다 달라요. 후기에는 용과·망고·롱안 등이 나왔어요. 처음 보는 과일은 직원에게 물어봐요.',
  fruits: [
    { k: 'thanhlong', ko: '용과', vi: 'Thanh long', pr: '타잉 롱', photo: 'f-thanhlong', taste: '물이 많고 단맛이 은은해요. 까만 씨는 그대로 먹어요.', how: '잘라 나오면 포크로 집거나 숟가락으로 떠먹어요. 분홍 껍질은 먹지 않아요.' },
    { k: 'chanhday', ko: '패션프루트', vi: 'Chanh dây', pr: '짜잉 저이', photo: 'f-chanhday', taste: '새콤하고 향이 진해요. 씨까지 같이 먹어요.', how: '반으로 잘라 숟가락으로 속을 떠먹어요. 주스로도 나와요.' },
    { k: 'xoai', ko: '망고', vi: 'Xoài', pr: '쏘아이', photo: 'f-xoai', taste: '달고 부드러워요.', how: '잘라 나와요. 껍질과 가운데 큰 씨 둘레는 남겨요.' },
    { k: 'dudu', ko: '파파야', vi: 'Đu đủ', pr: '두 두', photo: 'f-dudu', taste: '부드럽고 단맛이 은은해요. 라임을 짜 먹기도 해요.', how: '주황색 살만 먹어요. 껍질은 남겨요.' },
    { k: 'duahau', ko: '수박', vi: 'Dưa hấu', pr: '즈어 허우', photo: 'f-duahau', taste: '한국 수박과 같아요.', how: '조각으로 나와요. 씨는 뱉어요.' },
    { k: 'nhan', ko: '롱안', vi: 'Nhãn', pr: '냔', photo: 'f-nhan', taste: '리치처럼 달고 물이 많아요.', how: '얇은 갈색 껍질을 손으로 까고, 가운데 까만 씨는 뱉어요.' },
    { k: 'chomchom', ko: '람부탄', vi: 'Chôm chôm', pr: '쫌 쫌', photo: 'f-chomchom', taste: '하얀 속살이 달고 물이 많아요.', how: '털 난 빨간 껍질을 손으로 비틀어 벌리고 속살만 먹어요. 씨는 뱉어요.' },
  ],
};
