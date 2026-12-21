import type { Metadata } from "next";
import { WorkspaceRolePreview } from "@/components/workspace/WorkspaceRolePreview";

export const metadata: Metadata = {
  title: "Research Team · Survey Builder · Clarifield",
  description: "Commission & verify ground-truth field data across global corridors.",
};

export default function OrganizationWorkspacePage() {
  return <WorkspaceRolePreview activeRole="organization" />;
}
