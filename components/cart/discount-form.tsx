"use client";

import type { CartData } from "@shopify/hydrogen";
import { cn } from "cn";
import { Loader2, X } from "lucide-react";
import { useEffect, useEffectEvent, useId, useState } from "react";

import { toast } from "@/components/liquid-glass/glass-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart, useCartForm } from "@/lib/cart/client";

interface DiscountFormProps {
  cart: CartData;
}

export function DiscountForm({ cart }: DiscountFormProps) {
  const { formProps, register } = useCartForm();
  const discountErrors = useCart((state) => state.errors.discountCodes);
  const pendingDiscountCodes = useCart((state) => state.pending.discountCodes);
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const errorId = useId();
  const isPending = pendingDiscountCodes.size > 0;
  const error =
    localError ??
    Array.from(discountErrors.values()).flatMap((group) => [
      ...group.userErrors,
      ...group.warnings,
    ])[0]?.message ??
    null;
  const settleDiscount = useEffectEvent(() => {
    const applied = cart.discountCodes.find((code) => code.code.toUpperCase() === submitted);
    if (applied?.applicable) toast.success("Discount applied");
    else setLocalError(error ?? "Code not applied");
    setSubmitted(null);
  });
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- Synchronize the submitted code with Hydrogen’s settled discount response.
    if (submitted && !isPending) settleDiscount();
  }, [submitted, isPending]);
  return (
    <div className="grid gap-2.5">
      <form
        {...formProps({
          afterSubmit: (event) => event.currentTarget.reset(),
          beforeSubmit: (event) => {
            const input = event.currentTarget.elements.namedItem("discountCode");
            if (!(input instanceof HTMLInputElement)) return;
            const normalized = input.value.trim().toUpperCase();
            if (!normalized) {
              event.preventDefault();
              setLocalError("Enter a valid discount code");
              return;
            }
            const existing = cart.discountCodes.find(
              (discount) => discount.code.toUpperCase() === normalized,
            );
            if (existing) {
              event.preventDefault();
              setLocalError(existing.applicable ? "Discount already applied" : "Code not applied");
              return;
            }
            setSubmitted(normalized);
            input.value = normalized;
            setLocalError(null);
          },
        })}
        className="flex gap-2.5"
      >
        <div className="min-w-0 flex-1">
          <Input
            type="text"
            {...register("discountCode", { defaultValue: "" })}
            onChange={() => setLocalError(null)}
            placeholder="Discount code"
            aria-describedby={error ? errorId : undefined}
            aria-label="Discount code"
            aria-invalid={error ? true : undefined}
            disabled={isPending}
            autoComplete="off"
            spellCheck={false}
            className="h-12 rounded-full bg-card px-4"
            required
          />
        </div>
        <Button
          size="lg"
          {...register("discount-apply")}
          type="submit"
          disabled={isPending}
          variant="outline"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span className="sr-only">Apply</span>
            </>
          ) : (
            "Apply"
          )}
        </Button>
      </form>

      {error ? (
        <p role="alert" className="text-xs text-destructive" id={errorId}>
          {error}
        </p>
      ) : null}

      {cart.discountCodes.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5" aria-label="Discount">
          {cart.discountCodes.map((discount) => {
            const isCodePending = pendingDiscountCodes.has(discount.code);
            const isInvalid = !discount.applicable && !isCodePending;
            return (
              <li key={discount.code}>
                {/* Hydrogen reads FormData from the native submit event, before a React onClick could populate a shared input. */}
                <form
                  {...formProps({
                    beforeSubmit: () => {
                      setLocalError(null);
                    },
                  })}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs",
                    discount.applicable || isCodePending
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground border border-input",
                  )}
                >
                  <input type="hidden" {...register("discountCode", { value: discount.code })} />
                  <span className={cn(isInvalid && "line-through")}>{discount.code}</span>
                  {isInvalid ? (
                    <span className="text-xs uppercase tracking-wide">Code not applied</span>
                  ) : null}
                  <button
                    {...register("discount-remove")}
                    type="submit"
                    aria-label={`${"Remove discount"}: ${discount.code}`}
                    disabled={isPending}
                    className={cn(
                      "ml-0.5 inline-flex size-4 items-center justify-center rounded-sm cursor-pointer disabled:cursor-not-allowed",
                      discount.applicable || isCodePending
                        ? "hover:bg-primary-foreground/15"
                        : "hover:bg-foreground/10",
                    )}
                  >
                    <X className="size-3" aria-hidden="true" />
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
