import { youtubeVideoId } from "@/lib/studio";

export const runtime = "nodejs";
export const maxDuration = 120;
const MAX_BYTES = 20 * 1024 * 1024;
const fail = (error: string, status: number) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (request.headers.get("origin") && request.headers.get("origin") !== new URL(request.url).origin) return fail("Open this tool on the Aureyx site.", 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail("Send a YouTube video link.", 415);
  const reader = request.body?.getReader();
  if (!reader) return fail("Send a YouTube video link.", 400);
  let body = "", size = 0;
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 4096) { await reader.cancel(); return fail("The link is too long.", 413); }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
  } catch { return fail("The request couldn’t be read.", 400); }
  let id: string | null = null;
  try { const payload = JSON.parse(body); id = typeof payload.url === "string" ? youtubeVideoId(payload.url) : null; } catch { /* Invalid JSON. */ }
  if (!id) return fail("Paste a valid YouTube video link.", 400);
  const service = process.env.STUDIO_MEDIA_SERVICE_URL;
  const token = process.env.STUDIO_MEDIA_SERVICE_TOKEN;
  if (!service || !token || token.length < 32) return fail("YouTube downloads aren’t connected yet. The owner needs to connect the conversion service.", 503);
  try {
    const endpoint = new URL("/convert", service);
    if (endpoint.username || endpoint.password || (endpoint.protocol !== "https:" && process.env.NODE_ENV !== "development")) return fail("The download service needs a secure connection.", 503);
    const response = await fetch(endpoint, {
      method: "POST", headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ id }), redirect: "error", cache: "no-store",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(110_000)]),
    });
    if (response.status === 429) return fail("The converter is busy. Please try again in a little while.", 429);
    if (!response.ok || !response.body || !response.headers.get("content-type")?.startsWith("audio/mpeg")) return fail("This video couldn’t be downloaded. It may be unavailable, too long, or blocked by YouTube.", 502);
    const length = Number(response.headers.get("content-length"));
    if (!Number.isSafeInteger(length) || length <= 0 || length > MAX_BYTES) { await response.body.cancel(); return fail("The converted file exceeds the download limit.", 502); }
    const source = response.body.getReader();
    let received = 0;
    const stream = new ReadableStream({
      async pull(controller) {
        try {
          const { done, value } = await source.read();
          if (done) { if (received !== length) throw new Error("Incomplete download"); controller.close(); return; }
          received += value.byteLength;
          if (received > length || received > MAX_BYTES) throw new Error("Download limit exceeded");
          controller.enqueue(value);
        } catch (cause) { await source.cancel(); controller.error(cause); }
      },
      cancel() { return source.cancel(); },
    });
    return new Response(stream, { headers: { "Content-Type": "audio/mpeg", "Content-Length": String(length), "Content-Disposition": `attachment; filename="youtube-${id}.mp3"`, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch { return fail("The converter is unavailable or took too long. Please try again later.", 502); }
}
