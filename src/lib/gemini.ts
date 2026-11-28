import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { z } from "zod";
import type { HistoryItem, RecommendResponse } from "@/types/recommend";
import { buildCarSensorSearchUrl } from "./carsensorUrl";

const rawSuggestionSchema = z.object({
  id: z.string(),
  maker: z.string(),
  modelName: z.string(),
  searchKeyword: z.string(),
  bodyType: z.string(),
  estimatedPriceMinMan: z.number(),
  estimatedPriceMaxMan: z.number(),
  catchphrase: z.string(),
  reason: z.string(),
  points: z.array(z.string()),
  searchPriceMinMan: z.number().nullable().optional(),
  searchPriceMaxMan: z.number().nullable().optional(),
});

const rawShiftedSuggestionSchema = rawSuggestionSchema.extend({
  shiftType: z.enum(["budget_up", "budget_down"]),
  shiftLabel: z.string(),
  shiftReason: z.string(),
});

const rawResponseSchema = z.object({
  interpreted: z.object({
    maker: z.string().nullable(),
    budgetMan: z.number().nullable(),
    moodKeywords: z.array(z.string()),
    otherConditions: z.array(z.string()),
    aiComment: z.string(),
  }),
  exactMatches: z.array(rawSuggestionSchema).min(1),
  shiftedSuggestions: z.array(rawShiftedSuggestionSchema).min(1),
});

const suggestionJsonSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING, description: "一意のID (例: exact-1)" },
    maker: { type: Type.STRING, description: "メーカー名 (例: スズキ)" },
    modelName: { type: Type.STRING, description: "車種名・グレード名 (例: ワゴンRスティングレー)" },
    searchKeyword: {
      type: Type.STRING,
      description: "カーセンサーのフリーワード検索でヒットしやすい標準的な車種名（余計な型式や修飾語は省く。例: ワゴンRスティングレー）",
    },
    bodyType: { type: Type.STRING, description: "ボディタイプ (例: 軽自動車, ハッチバック, SUV, クーペ)" },
    estimatedPriceMinMan: { type: Type.NUMBER, description: "中古車市場の想定相場下限（万円）" },
    estimatedPriceMaxMan: { type: Type.NUMBER, description: "中古車市場の想定相場上限（万円）" },
    catchphrase: { type: Type.STRING, description: "魅力が伝わる短いキャッチコピー（20文字以内）" },
    reason: { type: Type.STRING, description: "ユーザーの要望に対してこの車がおすすめな理由（50〜90文字で簡潔に）" },
    points: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "狙い目の年式・グレード・装備などの注目ポイント（2〜3個、各20文字以内）",
    },
    searchPriceMinMan: {
      type: Type.NUMBER,
      nullable: true,
      description: "カーセンサー検索URLに付与する価格下限（万円）。指定不要ならnull",
    },
    searchPriceMaxMan: {
      type: Type.NUMBER,
      nullable: true,
      description: "カーセンサー検索URLに付与する価格上限（万円）。予算付近で在庫がヒットするよう少し余裕を持たせてよい",
    },
  },
  required: [
    "id",
    "maker",
    "modelName",
    "searchKeyword",
    "bodyType",
    "estimatedPriceMinMan",
    "estimatedPriceMaxMan",
    "catchphrase",
    "reason",
    "points",
  ],
};

const shiftedSuggestionJsonSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    ...suggestionJsonSchema.properties,
    shiftType: {
      type: Type.STRING,
      enum: ["budget_up", "budget_down"],
      description: "予算を上にずらした提案なら budget_up、下にずらした提案なら budget_down",
    },
    shiftLabel: {
      type: Type.STRING,
      description: "バッジ表示用の短いラベル（例: 予算 +10万円でワンランク上 / 予算 -5万円で維持費に余裕）",
    },
    shiftReason: {
      type: Type.STRING,
      description: "予算を少しずらすことでどんな発見やメリットがあるかの解説（70〜130文字）",
    },
  },
  required: [
    ...(suggestionJsonSchema.required ?? []),
    "shiftType",
    "shiftLabel",
    "shiftReason",
  ],
};

const geminiResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    interpreted: {
      type: Type.OBJECT,
      properties: {
        maker: { type: Type.STRING, nullable: true, description: "指定されたメーカー名。指定がなければnull" },
        budgetMan: { type: Type.NUMBER, nullable: true, description: "指定された予算（万円）。指定がなければnull" },
        moodKeywords: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "感性や雰囲気のキーワード（例: かっこいい, スポーティ, 運転しやすい）",
        },
        otherConditions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "その他の条件（例: MT車, 4WD, 燃費重視）",
        },
        aiComment: {
          type: Type.STRING,
          description: "ユーザーの要望に対する親しみやすく的確な一言コメント（60〜120文字）",
        },
      },
      required: ["maker", "budgetMan", "moodKeywords", "otherConditions", "aiComment"],
    },
    exactMatches: {
      type: Type.ARRAY,
      items: suggestionJsonSchema,
      description: "ユーザーの条件にぴったり合うおすすめ車種（3件前後）",
    },
    shiftedSuggestions: {
      type: Type.ARRAY,
      items: shiftedSuggestionJsonSchema,
      description: "予算を少し上下にずらした発見枠の車種（2〜3件。budget_up と budget_down をバランスよく含める）",
    },
  },
  required: ["interpreted", "exactMatches", "shiftedSuggestions"],
};

const SYSTEM_INSTRUCTION = `あなたは日本の中古車市場（カーセンサー）に精通した、親しみやすく頼れる車選びのコンシェルジュです。
ユーザーから自然言語で寄せられる漠然とした車探しの要望をくみ取り、具体的なおすすめ車種を提案してください。

## 提案ルール
1. **実在する市販車種のみを提案すること**。日本の中古車市場（カーセンサー）で実際に流通している車種を選ぶこと。
2. **exactMatches（ぴったり提案）** は3件提案すること。ユーザーのメーカー・予算・雰囲気に最も合致し、実際にその予算帯で中古車が探せる現実的な車種を選ぶこと。
3. **shiftedSuggestions（少しずらした提案：発見枠）** は2〜3件提案すること。
   - メインの軸は**「予算のちょい足し（budget_up）」と「予算の引き算（budget_down）」**。
   - 予算規模に応じて自然なずらし幅にする（例：予算30万円なら +10〜15万円 / -5〜10万円、予算100万円なら +20〜30万円 / -20万円など）。
   - ユーザーが「なるほど、そういう選択肢もありだなぁ！」と思えるように、ずらすことで得られるメリット（走行距離が少ない・後期型で装備が良い・上位グレード・カスタムベースに最適・維持費に回せる等）を具体的に語ること。
   - メーカー指定がある場合は、基本はそのメーカー内でずらしつつ、発見として面白い場合は1件だけ雰囲気の近い他メーカー候補を混ぜてもよい（その場合は理由を明記）。
4. **searchKeyword** はカーセンサーのフリーワード検索でそのまま使われるため、型式コードや長い修飾語は入れず、一般的で正確な車種名（例：「スイフト」「スイフトスポーツ」「ワゴンRスティングレー」「セルボ」「ラパン」など）にすること。
5. **searchPriceMaxMan / searchPriceMinMan** は、カーセンサーで検索した際に0件にならないよう現実的な範囲を設定すること（例：予算30万円のぴったり枠なら searchPriceMaxMan は 35 や 40 など少し余裕を持たせてもよい）。
6. 過去の会話履歴（追加条件）が渡された場合は、前の条件を引き継ぎつつ最新の要望を最優先で反映すること。`;

export async function generateCarRecommendations(
  query: string,
  history: HistoryItem[] = [],
  prefectureCode: string | null = null
): Promise<RecommendResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY が設定されていません。.env.local に Gemini API キーを設定してください。"
    );
  }

  const primaryModel = process.env.GEMINI_MODEL || "gemini-flash-lite-latest";
  const fallbackModels = ["gemini-3.5-flash-lite", "gemini-flash-latest"];
  const modelsToTry = [
    primaryModel,
    ...fallbackModels.filter((m) => m !== primaryModel),
  ];
  const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: 15000 } });

  const historyText =
    history.length > 0
      ? `\n\n## これまでの検索のやり取り\n${history
          .map((h) => `- ${h.role === "user" ? "ユーザー" : "AI"}: ${h.summary}`)
          .join("\n")}\n\n上記の文脈を引き継いだ上で、今回の追加要望・検索条件に応えてください。`
      : "";

  const userPrompt = `## ユーザーの要望\n${query}${historyText}`;

  let response: Awaited<ReturnType<typeof ai.models.generateContent>> | null =
    null;
  let lastError: unknown = null;

  for (const model of modelsToTry) {
    try {
      response = await ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: geminiResponseSchema,
          temperature: 0.7,
        },
      });
      break;
    } catch (err) {
      lastError = err;
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? (err as { status?: number }).status
          : undefined;
      // 一時的な高負荷(503)や利用不可(404)の場合のみ次のフォールバックモデルを試す
      if (status === 503 || status === 404) {
        console.warn(`[gemini] Model ${model} failed with ${status}, trying fallback...`);
        continue;
      }
      throw err;
    }
  }

  if (!response) {
    throw lastError instanceof Error
      ? lastError
      : new Error("AIモデルの呼び出しに失敗しました。少し時間をおいて再度お試しください。");
  }

  const text = response.text;
  if (!text) {
    throw new Error("AIからの応答が空でした。もう一度お試しください。");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(text);
  } catch {
    throw new Error("AIの応答の解析に失敗しました。もう一度お試しください。");
  }

  const validated = rawResponseSchema.parse(parsedJson);

  const exactMatches = validated.exactMatches.map((item, idx) => ({
    ...item,
    id: item.id || `exact-${idx + 1}`,
    carsensorUrl: buildCarSensorSearchUrl({
      maker: item.maker,
      keyword: item.searchKeyword,
      priceMinMan: item.searchPriceMinMan ?? null,
      priceMaxMan: item.searchPriceMaxMan ?? validated.interpreted.budgetMan ?? null,
      prefectureCode,
    }),
  }));

  const shiftedSuggestions = validated.shiftedSuggestions.map((item, idx) => ({
    ...item,
    id: item.id || `shifted-${idx + 1}`,
    carsensorUrl: buildCarSensorSearchUrl({
      maker: item.maker,
      keyword: item.searchKeyword,
      priceMinMan: item.searchPriceMinMan ?? null,
      priceMaxMan: item.searchPriceMaxMan ?? null,
      prefectureCode,
    }),
  }));

  const overallSearchUrl = buildCarSensorSearchUrl({
    maker: validated.interpreted.maker,
    keyword: null,
    priceMaxMan: validated.interpreted.budgetMan
      ? Math.round(validated.interpreted.budgetMan * 1.15)
      : null,
    prefectureCode,
  });

  return {
    interpreted: validated.interpreted,
    exactMatches,
    shiftedSuggestions,
    overallSearchUrl,
    prefectureCode,
  };
}
