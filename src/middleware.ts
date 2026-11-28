import { NextResponse, type NextRequest } from "next/server";

/**
 * テスト公開用の任意 Basic 認証ミドルウェア。
 * 環境変数 BASIC_AUTH_PASSWORD が設定されている場合のみ有効になる。
 * （ローカル開発など未設定時は認証なしでそのまま利用可能）
 */
export function middleware(request: NextRequest) {
  const password = process.env.BASIC_AUTH_PASSWORD;
  if (!password) {
    return NextResponse.next();
  }

  const expectedUser = process.env.BASIC_AUTH_USER || "test";
  const authHeader = request.headers.get("authorization");

  if (authHeader?.startsWith("Basic ")) {
    const encoded = authHeader.slice(6).trim();
    try {
      const decoded = atob(encoded);
      const separatorIdx = decoded.indexOf(":");
      if (separatorIdx !== -1) {
        const user = decoded.slice(0, separatorIdx);
        const pass = decoded.slice(separatorIdx + 1);
        if (user === expectedUser && pass === password) {
          return NextResponse.next();
        }
      }
    } catch {
      // 不正なBase64は認証失敗扱い
    }
  }

  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="AI CarSensor Test"',
    },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
