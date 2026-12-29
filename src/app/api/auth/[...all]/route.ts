import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/auth/auth";

const handlers = toNextJsHandler(auth.handler);

function withStandardRetryAfter(response: Response): Response {
  const retryAfter = response.headers.get("x-retry-after");

  if (response.status !== 429 || !retryAfter) return response;

  const headers = new Headers(response.headers);
  headers.set("retry-after", retryAfter);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function GET(request: Request) {
  return withStandardRetryAfter(await handlers.GET(request));
}

export async function POST(request: Request) {
  return withStandardRetryAfter(await handlers.POST(request));
}
