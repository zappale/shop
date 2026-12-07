"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { Button } from "./button";

type StepControl = Pick<
  ComponentProps<typeof Button>,
  "disabled" | "onClick" | "type" | "name" | "value"
>;

export function QuantityStepper({
  decrease,
  increase,
  children,
  lineName,
}: {
  decrease: StepControl;
  increase: StepControl;
  children: ReactNode;
  lineName?: string;
}) {
  const suffix = lineName ? `: ${lineName}` : "";
  return (
    <div
      aria-label="Item quantity"
      role="group"
      className={
        lineName
          ? "grid h-11 grid-cols-[2.75rem_2rem_2.75rem] items-center rounded-full bg-card ring-1 ring-border ring-inset lg:h-8 lg:grid-cols-[2rem_1.5rem_2rem]"
          : "grid h-12 w-32 shrink-0 grid-cols-[3rem_2rem_3rem] items-center rounded-full bg-card ring-1 ring-border ring-inset"
      }
    >
      <Button
        {...decrease}
        variant="ghost"
        size="icon-sm"
        className="size-full"
        aria-label={`Decrease quantity${suffix}`}
      >
        <MinusIcon />
      </Button>
      {children}
      <Button
        {...increase}
        variant="ghost"
        size="icon-sm"
        className="size-full"
        aria-label={`Increase quantity${suffix}`}
      >
        <PlusIcon />
      </Button>
    </div>
  );
}
