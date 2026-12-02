import { connection } from "next/server";

export interface BrollApiPayload {
  source: "pexels" | "curated-open-archive";
  primaryVideoUrl: string;
  backupVideoUrls: string[];
  attribution: string;
  corridorTag: string;
}

interface PexelsVideoFile {
  id: number;
  quality: string;
  file_type: string;
  width: number | null;
  height: number | null;
  link: string;
}

interface PexelsVideoItem {
  id: number;
  url: string;
  user?: {
    name?: string;
  };
  video_files?: PexelsVideoFile[];
}

interface PexelsVideoSearchResponse {
  videos?: PexelsVideoItem[];
}

const CURATED_OPEN_CLIPS: readonly string[] = [
  "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Aerial_view_of_agricultural_fields.webm/Aerial_view_of_agricultural_fields.webm.720p.vp9.webm",
  "https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-green-mountains-and-valleys-41575-large.mp4",
  "https://assets.mixkit.co/videos/preview/mixkit-flying-over-a-green-valley-and-mountains-41576-large.mp4",
];

export async function GET() {
  // Opt into per-request dynamic execution cleanly under Next.js 16 Cache Components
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
      searchUrl.searchParams.set("per_page", "5");

      const response = await fetch(searchUrl.toString(), {
        headers: {
          Authorization: pexelsApiKey,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(4500),
      });

      if (response.ok) {
        const data = (await response.json()) as PexelsVideoSearchResponse;
        const videos = data.videos ?? [];

        for (const item of videos) {
          const mp4Candidate = (item.video_files ?? [])
            .filter(
              (file) =>
                file.file_type === "video/mp4" &&
                Boolean(file.link) &&
                (file.width ?? 1280) >= 960 &&
                (file.width ?? 1280) <= 1920
            )
            .sort((a, b) => (b.width ?? 1280) - (a.width ?? 1280))[0];

          if (mp4Candidate?.link) {
            const payload: BrollApiPayload = {
              source: "pexels",
              primaryVideoUrl: mp4Candidate.link,
              backupVideoUrls: [...CURATED_OPEN_CLIPS],
              attribution: item.user?.name
                ? `Pexels Field Footage · ${item.user.name}`
                : "Pexels Verified Aerial Archive",
              corridorTag: "LIVE SATELLITE & AERIAL B-ROLL FEED",
            };
            return Response.json(payload);
          }
        }
      }
    } catch {
      // Gracefully fall through to curated open archive + procedural canvas
    }
  }

  const fallbackPayload: BrollApiPayload = {
    source: "curated-open-archive",
    primaryVideoUrl: CURATED_OPEN_CLIPS[0],
    backupVideoUrls: CURATED_OPEN_CLIPS.slice(1),
    attribution: "Clarifield Open Earth Archive + Procedural Telemetry Engine",
    corridorTag: "HYBRID ARCHIVE + PROCEDURAL TOPOGRAPHY",
  };

  return Response.json(fallbackPayload);
}
