import { findMakerByName } from "./makers";
import { findPrefectureByCode } from "./prefectures";
import { findCarModelCode } from "./carModels";

export interface CarSensorUrlParams {
  maker?: string | null;
  keyword?: string | null;
  priceMinMan?: number | null;
  priceMaxMan?: number | null;
  prefectureCode?: string | null;
}

const CARSENSOR_SEARCH_BASE = "https://www.carsensor.net/usedcar/search.php";

/**
 * 万円単位の数値をカーセンサー検索パラメータ用の円単位文字列に変換する
 */
function manYenToYenString(manYen: number | null | undefined): string | null {
  if (typeof manYen !== "number" || !Number.isFinite(manYen) || manYen <= 0) {
    return null;
  }
  const roundedMan = Math.round(manYen);
  if (roundedMan <= 0) return null;
  return String(roundedMan * 10000);
}

/**
 * 構造化された検索条件からカーセンサーnetの検索結果URLを生成する。
 *
 * URL仕様メモ:
 * - STID=CS210610 & SKIND=1: 標準中古車検索
 * - CARC: 車種コード（例: SZ_S001）。マスタ一致時はピンポイント指定（他車種混入を防止）
 * - BRDC: メーカーコード（例: SZ）。車種指定なし・メーカー指定ありの場合に使用
 * - KW: フリーワード（マスタ未登録車種の場合のフォールバック）
 * - PMIN / PMAX: 本体価格帯（円単位）
 * - AR: 都道府県コード（カーセンサー独自コード）
 */
export function buildCarSensorSearchUrl(params: CarSensorUrlParams): string {
  const url = new URL(CARSENSOR_SEARCH_BASE);
  url.searchParams.set("STID", "CS210610");
  url.searchParams.set("SKIND", "1");

  const makerInfo = findMakerByName(params.maker);
  const makerLabel = makerInfo ? makerInfo.name : params.maker?.trim() || "";
  const rawKeyword = params.keyword?.trim() || "";

  // 1. 車種コード (CARC) の完全一致ルックアップを試行
  const carc = findCarModelCode(params.maker, rawKeyword);

  if (carc) {
    url.searchParams.set("CARC", carc);
  } else if (!rawKeyword && makerInfo) {
    // 車種指定がなくメーカーのみ指定（全体検索リンク等）の場合は BRDC を使用
    url.searchParams.set("BRDC", makerInfo.code);
  } else {
    // マスタ未登録車種の場合は安全にフリーワード検索へフォールバック
    const freewordParts: string[] = [];
    if (makerLabel && !rawKeyword.includes(makerLabel)) {
      freewordParts.push(makerLabel);
    }
    if (rawKeyword) {
      freewordParts.push(rawKeyword);
    }
    const freeword = freewordParts.join(" ").trim();
    if (freeword) {
      url.searchParams.set("KW", freeword);
    }
  }

  const pmin = manYenToYenString(params.priceMinMan);
  const pmax = manYenToYenString(params.priceMaxMan);

  // 下限が上限を上回る不整合をガード
  if (pmin && (!pmax || Number(pmin) <= Number(pmax))) {
    url.searchParams.set("PMIN", pmin);
  }
  if (pmax) {
    url.searchParams.set("PMAX", pmax);
  }

  const pref = findPrefectureByCode(params.prefectureCode);
  if (pref) {
    url.searchParams.set("AR", pref.code);
  }

  return url.toString();
}
