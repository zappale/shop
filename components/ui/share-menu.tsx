"use client";

import { Menu } from "@base-ui/react/menu";
import { Share2 } from "lucide-react";

import { toast } from "@/components/liquid-glass/glass-toast";

import { Button } from "./button";

export function ShareMenu({ title }: { title: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href);
      toast("Link copied");
    } catch {
      toast.error("Copy the link from your address bar.");
    }
  }
  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title, url: location.href });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        toast.error("Couldn't share this link");
    }
  }
  return (
    <Menu.Root>
      <Menu.Trigger render={<Button variant="ghost" size="icon" aria-label="Share" />}>
        <Share2 />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={6} className="z-70">
          <Menu.Popup className="grid min-w-36 gap-1 rounded-xl border bg-card p-1 shadow-md">
            <Menu.Item
              className="cursor-pointer rounded-lg px-3 py-2 text-sm outline-none data-highlighted:bg-accent"
              onClick={copy}
            >
              Copy link
            </Menu.Item>
            <Menu.Item
              className="cursor-pointer rounded-lg px-3 py-2 text-sm outline-none data-highlighted:bg-accent"
              onClick={share}
            >
              Share…
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
