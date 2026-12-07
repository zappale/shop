"use client";

import { useEffect } from "react";

import { setGlassTempo } from "@/components/liquid-glass/engine";
import { GlassToaster } from "@/components/liquid-glass/glass-toast";

export function GlassNotifications() {
  useEffect(() => {
    setGlassTempo("quick");
  }, []);
  return <GlassToaster title="Notifications" gather={false} />;
}
