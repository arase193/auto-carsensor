import { NextResponse } from "next/server";
import { z } from "zod";
import { generateCarRecommendations } from "@/lib/gemini";

const requestSchema = z.object({
  query: z
    .string()
    .trim()
    .min(2, "検索したい車のイメージをもう少し入力してください。")
    .max(500, "入力は500文字以内でお願いします。"),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        summary: z.string().max(300),
      })
    )
    .max(10)
    .optional(),
  prefectureCode: z.string().max(4).nullable().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message || "入力内容が正しくありません。";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const result = await generateCarRecommendations(
      parsed.data.query,
      parsed.data.history ?? [],
      parsed.data.prefectureCode ?? null
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("[/api/recommend] Error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "提案の生成中にエラーが発生しました。時間をおいて再度お試しください。";

    const status = message.includes("GEMINI_API_KEY") ? 500 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
