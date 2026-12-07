"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Link } from "@/components/ui/link";

export function SizeGuide() {
  return (
    <Dialog>
      <DialogTrigger render={<Button type="button" variant="link" className="px-2" />}>
        Size guide
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Fit &amp; sizing</DialogTitle>
        <DialogDescription>
          For rings, check the listed size or diameter in millimeters. For necklaces and bracelets,
          check the listed length.
        </DialogDescription>
        <p className="text-sm">
          Need help with fit?{" "}
          <Link href="/pages/contact" className="underline">
            Contact us
          </Link>{" "}
          with the piece name and your usual size.
        </p>
      </DialogContent>
    </Dialog>
  );
}
