import type { Metadata } from "next";
import { WorkspaceRolePreview } from "@/components/workspace/WorkspaceRolePreview";

export const metadata: Metadata = {
  title: "Reviewer · Quality Review Desk · Clarifield",
  description: "Audit & certify anonymized field evidence remotely.",
};

export default function VerifierWorkspacePage() {
  return <WorkspaceRolePreview activeRole="verifier" />;
}
