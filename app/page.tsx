import fs from "node:fs";
import path from "node:path";
import { ClarifieldExperience } from "@/components/landing/ClarifieldExperience";

export default function HomePage() {
  const videosDir = path.join(process.cwd(), "public", "videos");
  const hasSfVideo = fs.existsSync(path.join(videosDir, "sf-researcher.mp4"));
  const hasMekongVideo = fs.existsSync(
    path.join(videosDir, "mekong-collector.mp4")
  );

  return (
    <ClarifieldExperience
      hasSfVideo={hasSfVideo}
      hasMekongVideo={hasMekongVideo}
    />
  );
}
