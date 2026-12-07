"use client";

import { Tag } from "lucide-react";

import { GlassInput } from "@/components/liquid-glass/glass-input";
import { GlassSearch } from "@/components/liquid-glass/glass-search";
import { toast } from "@/components/liquid-glass/glass-toast";
import { Button } from "@/components/ui/button";
import { DeployButton } from "@/components/ui/deploy-button";

export function GlassSandbox() {
  return (
    <section className="mx-auto grid w-full max-w-lg gap-5 p-6">
      <h1 className="font-serif text-4xl">Glass controls</h1>
      <GlassInput
        aria-label="Sample input"
        placeholder="Sample input"
        material="tinted"
        className="w-full bg-card"
      />
      <GlassSearch
        label="Sample search"
        layers={[
          {
            value: "products",
            label: "Products",
            icon: <Tag />,
            items: [{ value: "ring", label: "Ring" }],
          },
        ]}
        onAction={(item) => toast(item.label)}
      />
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => toast("Notification preview")}>Preview notification</Button>
        <DeployButton />
      </div>
    </section>
  );
}
