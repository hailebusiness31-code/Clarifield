import { connection } from "next/server";

export interface BrollApiPayload {
  source: "pexels" | "local-bundled-hd";
  scene1VideoUrl: string;
  scene3VideoUrl: string;
  attribution: string;
}

interface PexelsVideoFile {
  file_type: string;
  width: number | null;
  link: string;
}

interface PexelsVideoItem {
  user?: {
    name?: string;
  };
  video_files?: PexelsVideoFile[];
}

interface PexelsVideoSearchResponse {
  videos?: PexelsVideoItem[];
}

export async function GET() {
  await connection();

  const pexelsApiKey = process.env.PEXELS_API_KEY?.trim();

  if (pexelsApiKey) {
    try {
      const searchUrl = new URL("https://api.pexels.com/videos/search");
      searchUrl.searchParams.set(
        "query",
        "aerial mountain valley agriculture river landscape"
      );
      searchUrl.searchParams.set("orientation", "landscape");
      searchUrl.searchParams.set("size", "medium");
      searchUrl.searchParams.set("per_page", "4");

      const response = await fetch(searchUrl.toString(), {
        headers: { Authorization: pexelsApiKey },
        cache: "no-store",
        signal: AbortSignal.timeout(3500),
      });

      if (response.ok) {
        const data = (await response.json()) as PexelsVideoSearchResponse;
        const clips = (data.videos ?? [])
          .map((item) => {
            const best = (item.video_files ?? [])
              .filter(
                (f) =>
                  f.file_type === "video/mp4" &&
                  Boolean(f.link) &&
                  (f.width ?? 1280) >= 960 &&
                  (f.width ?? 1280) <= 1920
              )
              .sort((a, b) => (a.width ?? 1280) - (b.width ?? 1280))[0];
            return best?.link ?? null;
          })
          .filter((url): url is string => Boolean(url));

        if (clips.length >= 1) {
          return Response.json({
            source: "pexels",
            scene1VideoUrl: clips[0],
            scene3VideoUrl: clips[1] ?? "/videos/scene-3.mp4",
            attribution: "Pexels Aerial Field Feed + Bundled Fallback",
          } satisfies BrollApiPayload);
        }
      }
    } catch {
      // Fall through to bundled zero-latency local MP4 assets
    }
  }

  return Response.json({
    source: "local-bundled-hd",
    scene1VideoUrl: "/videos/scene-1.mp4",
    scene3VideoUrl: "/videos/scene-3.mp4",
    attribution: "Bundled CC0 Field Footage (720p H.264 Faststart)",
  } satisfies BrollApiPayload);
}
