import type { Metadata } from "next";
import { WorkspaceRolePreview } from "@/components/workspace/WorkspaceRolePreview";

export const metadata: Metadata = {
  title: "Field Scout · Nearby Studies · Clarifield",
  description: "Capture verified field evidence in your region with instant multi-currency escrow.",
};

export default function CollectorWorkspacePage() {
  return <WorkspaceRolePreview activeRole="collector" />;
}
