export interface Prefecture {
  code: string; // カーセンサーの AR パラメータ値
  name: string;
  region: string;
}

export const PREFECTURES: Prefecture[] = [
  // 北海道
  { code: "4", name: "北海道", region: "北海道" },
  // 東北
  { code: "20", name: "青森県", region: "東北" },
  { code: "21", name: "岩手県", region: "東北" },
  { code: "22", name: "宮城県", region: "東北" },
  { code: "23", name: "秋田県", region: "東北" },
  { code: "24", name: "山形県", region: "東北" },
  { code: "25", name: "福島県", region: "東北" },
  // 関東
  { code: "30", name: "茨城県", region: "関東" },
  { code: "31", name: "栃木県", region: "関東" },
  { code: "32", name: "群馬県", region: "関東" },
  { code: "33", name: "埼玉県", region: "関東" },
  { code: "34", name: "千葉県", region: "関東" },
  { code: "35", name: "東京都", region: "関東" },
  { code: "36", name: "神奈川県", region: "関東" },
  // 北陸・甲信越
  { code: "40", name: "新潟県", region: "北陸・甲信越" },
  { code: "41", name: "富山県", region: "北陸・甲信越" },
  { code: "42", name: "石川県", region: "北陸・甲信越" },
  { code: "43", name: "福井県", region: "北陸・甲信越" },
  { code: "44", name: "山梨県", region: "北陸・甲信越" },
  { code: "45", name: "長野県", region: "北陸・甲信越" },
  // 東海
  { code: "46", name: "岐阜県", region: "東海" },
  { code: "47", name: "静岡県", region: "東海" },
  { code: "48", name: "愛知県", region: "東海" },
  { code: "50", name: "三重県", region: "東海" },
  // 関西
  { code: "51", name: "滋賀県", region: "関西" },
  { code: "52", name: "京都府", region: "関西" },
  { code: "53", name: "大阪府", region: "関西" },
  { code: "54", name: "兵庫県", region: "関西" },
  { code: "55", name: "奈良県", region: "関西" },
  { code: "56", name: "和歌山県", region: "関西" },
  // 中国
  { code: "60", name: "鳥取県", region: "中国" },
  { code: "61", name: "島根県", region: "中国" },
  { code: "62", name: "岡山県", region: "中国" },
  { code: "63", name: "広島県", region: "中国" },
  { code: "64", name: "山口県", region: "中国" },
  // 四国
  { code: "70", name: "徳島県", region: "四国" },
  { code: "71", name: "香川県", region: "四国" },
  { code: "72", name: "愛媛県", region: "四国" },
  { code: "73", name: "高知県", region: "四国" },
  // 九州・沖縄
  { code: "80", name: "福岡県", region: "九州・沖縄" },
  { code: "81", name: "佐賀県", region: "九州・沖縄" },
  { code: "82", name: "長崎県", region: "九州・沖縄" },
  { code: "83", name: "熊本県", region: "九州・沖縄" },
  { code: "84", name: "大分県", region: "九州・沖縄" },
  { code: "85", name: "宮崎県", region: "九州・沖縄" },
  { code: "86", name: "鹿児島県", region: "九州・沖縄" },
  { code: "87", name: "沖縄県", region: "九州・沖縄" },
];

export const PREFECTURE_REGIONS = Array.from(
  new Set(PREFECTURES.map((p) => p.region))
);

export function findPrefectureByCode(
  code: string | null | undefined
): Prefecture | null {
  if (!code) return null;
  return PREFECTURES.find((p) => p.code === code) ?? null;
}
