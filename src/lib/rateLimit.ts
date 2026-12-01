export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  retryAfterSec: number;
}

interface Bucket {
  count: number;
  resetAt: number;
}

// 同一プロセス内で共有するインメモリバケット
const buckets = new Map<string, Bucket>();

const DEFAULT_LIMIT = 3;
const DEFAULT_WINDOW_MINUTES = 1440; // 24時間（1日）
const MAX_BUCKETS = 5000;

function getLimitConfig() {
  const limit = Number(process.env.RATE_LIMIT_MAX || DEFAULT_LIMIT);
  const windowMinutes = Number(
    process.env.RATE_LIMIT_WINDOW_MIN || DEFAULT_WINDOW_MINUTES
  );
  return {
    limit: Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : DEFAULT_LIMIT,
    windowMs:
      (Number.isFinite(windowMinutes) && windowMinutes > 0
        ? windowMinutes
        : DEFAULT_WINDOW_MINUTES) *
      60 *
      1000,
  };
}

/**
 * IP単位の固定ウィンドウ・レート制限をチェックする
 */
export function checkRateLimit(identifier: string): RateLimitResult {
  const { limit, windowMs } = getLimitConfig();
  const now = Date.now();

  // メモリ肥大化防止のため、バケットが多すぎる場合は期限切れを掃除
  if (buckets.size > MAX_BUCKETS) {
    for (const [key, b] of buckets.entries()) {
      if (b.resetAt <= now) buckets.delete(key);
    }
  }

  const existing = buckets.get(identifier);
  if (!existing || existing.resetAt <= now) {
    buckets.set(identifier, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      limit,
      retryAfterSec: 0,
    };
  }

  if (existing.count >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return {
      allowed: false,
      remaining: 0,
      limit,
      retryAfterSec,
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    limit,
    retryAfterSec: 0,
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}
