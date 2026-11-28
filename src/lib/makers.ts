export interface MakerInfo {
  name: string;
  aliases: string[];
  code: string;
}

/**
 * カーセンサーの主要メーカーコードマスタ
 * URLパス (/usedcar/b{code}/) や検索条件の参照に利用
 */
export const MAKERS: MakerInfo[] = [
  { name: "トヨタ", aliases: ["TOYOTA", "toyota", "とよた"], code: "TO" },
  { name: "日産", aliases: ["ニッサン", "NISSAN", "nissan", "にっさん"], code: "NI" },
  { name: "ホンダ", aliases: ["HONDA", "honda", "ほんだ", "本田"], code: "HO" },
  { name: "スズキ", aliases: ["SUZUKI", "suzuki", "すずき", "鈴木"], code: "SZ" },
  { name: "ダイハツ", aliases: ["DAIHATSU", "daihatsu", "だいはつ"], code: "DA" },
  { name: "マツダ", aliases: ["MAZDA", "mazda", "まつだ"], code: "MA" },
  { name: "スバル", aliases: ["SUBARU", "subaru", "すばる"], code: "SB" },
  { name: "三菱", aliases: ["ミツビシ", "MITSUBISHI", "mitsubishi", "みつびし"], code: "MI" },
  { name: "レクサス", aliases: ["LEXUS", "lexus", "れくさす"], code: "LE" },
  { name: "フォルクスワーゲン", aliases: ["VW", "Volkswagen", "ワーゲン"], code: "VW" },
  { name: "メルセデス・ベンツ", aliases: ["ベンツ", "Mercedes-Benz", "Mercedes"], code: "ME" },
  { name: "BMW", aliases: ["ビーエムダブリュー", "bmw"], code: "BM" },
  { name: "アウディ", aliases: ["Audi", "audi", "あうでぃ"], code: "AD" },
  { name: "ミニ", aliases: ["MINI", "mini"], code: "MN" },
  { name: "ボルボ", aliases: ["VOLVO", "volvo"], code: "VO" },
  { name: "ジープ", aliases: ["Jeep", "jeep"], code: "JE" },
  { name: "プジョー", aliases: ["Peugeot", "peugeot"], code: "PE" },
  { name: "フィアット", aliases: ["FIAT", "fiat"], code: "FI" },
];

export function findMakerByName(input: string | null | undefined): MakerInfo | null {
  if (!input) return null;
  const normalized = input.trim().toLowerCase();
  if (!normalized) return null;

  for (const maker of MAKERS) {
    if (maker.name.toLowerCase() === normalized) return maker;
    if (maker.aliases.some((alias) => alias.toLowerCase() === normalized)) {
      return maker;
    }
  }
  return null;
}
