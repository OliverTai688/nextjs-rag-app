import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

// 這個示範的 AI 要通行碼：環境變數 DEMO_PASSCODE。沒設就關著。
const MAX_WRONG = 5;
const WAIT_MS = 15 * 60 * 1000;
const wrong = new Map<string, number[]>();

const sha = (s: string) => createHash("sha256").update(s).digest();

export const demoOpen = (): boolean => !!process.env.DEMO_PASSCODE;

/** 可以用就回 null，不行就回要直接送出的回應 */
export function demoGate(req: Request): NextResponse | null {
  const passcode = process.env.DEMO_PASSCODE;
  if (!passcode) {
    return NextResponse.json({ error: "這個示範的 AI 先關著" }, { status: 401 });
  }

  const source =
    req.headers.get("x-real-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown";
  const now = Date.now();
  const recent = (wrong.get(source) ?? []).filter((t) => now - t < WAIT_MS);
  if (recent.length >= MAX_WRONG) {
    return NextResponse.json({ error: "錯太多次了，15 分鐘後再試" }, { status: 429 });
  }

  // 標頭只能放英數，所以網頁送來的是編碼過的
  let input = req.headers.get("x-demo-passcode") ?? "";
  try {
    input = decodeURIComponent(input);
  } catch {
    // 不是編碼過的字，就照原樣比
  }
  if (!timingSafeEqual(sha(input), sha(passcode))) {
    if (wrong.size > 5000) wrong.clear();
    wrong.set(source, [...recent, now]);
    return NextResponse.json({ error: "通行碼不對" }, { status: 401 });
  }
  wrong.delete(source);
  return null;
}
