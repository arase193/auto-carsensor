import rawCarModels from "./carModels.json";
import { findMakerByName } from "./makers";

type CarModelsByMaker = Record<string, Record<string, string>>;

const carModelsByMaker = rawCarModels as CarModelsByMaker;

/**
 * 表記揺れを吸収するための正規化
 * - 全角英数・記号を半角化 (NFKC)
 * - 小文字化
 * - 空白・中黒・ハイフン類を除去
 */
function normalizeModelName(name: string): string {
  return name
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・\-ー―‐_]/g, "");
}

// 正規化済みマップを初回モジュール読み込み時に構築
const normalizedByMaker = new Map<string, Map<string, string>>();
const normalizedGlobal = new Map<string, string>();

for (const [makerCode, models] of Object.entries(carModelsByMaker)) {
  const makerMap = new Map<string, string>();
  for (const [modelName, carc] of Object.entries(models)) {
    const norm = normalizeModelName(modelName);
    if (!norm) continue;
    if (!makerMap.has(norm)) {
      makerMap.set(norm, carc);
    }
    if (!normalizedGlobal.has(norm)) {
      normalizedGlobal.set(norm, carc);
    }
  }
  normalizedByMaker.set(makerCode, makerMap);
}

/**
 * メーカー名と車種名からカーセンサーの車種コード (CARC、例: "SZ_S001") を検索する。
 * 誤爆（例: アルト → アルトラパン）を防ぐため、正規化後の完全一致のみ返す。
 */
export function findCarModelCode(
  maker: string | null | undefined,
  modelName: string | null | undefined
): string | null {
  if (!modelName) return null;
  const trimmed = modelName.trim();
  if (!trimmed) return null;

  const makerInfo = findMakerByName(maker);
  const makerLabel = makerInfo ? makerInfo.name : maker?.trim() || "";

  // 候補: 入力そのまま と 先頭のメーカー名を取り除いたもの
  const candidates = [trimmed];
  if (makerLabel && trimmed.startsWith(makerLabel)) {
    const stripped = trimmed.slice(makerLabel.length).trim();
    if (stripped) candidates.push(stripped);
  }

  for (const candidate of candidates) {
    const norm = normalizeModelName(candidate);
    if (!norm) continue;

    // 1. メーカー指定がある場合はそのメーカー内で完全一致を検索
    if (makerInfo) {
      const makerMap = normalizedByMaker.get(makerInfo.code);
      const found = makerMap?.get(norm);
      if (found) return found;
    }

    // 2. 全メーカー横断で完全一致を検索
    const globalFound = normalizedGlobal.get(norm);
    if (globalFound) return globalFound;
  }

  return null;
}
