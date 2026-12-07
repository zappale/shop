"use client";

import { GlassActionButton } from "@/components/liquid-glass/glass-action-button";

export function DeployButton() {
  return (
    <GlassActionButton
      size="lg"
      material="tinted"
      className="self-center bg-primary text-primary-foreground"
      pendingLabel="Deploying…"
      successLabel="Deployed"
      onAction={() => new Promise<void>((resolve) => setTimeout(resolve, 1400))}
    >
      Deploy
    </GlassActionButton>
  );
}
