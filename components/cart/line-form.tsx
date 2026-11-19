"use client";

import { sanitizeQuantity, type CartFormRegister } from "@shopify/hydrogen";
import type { ComponentProps, ReactNode } from "react";

import { useCartForm } from "@/lib/cart/client";

interface CartLineFormProps extends Omit<ComponentProps<"form">, "action" | "children" | "method"> {
  children: (register: CartFormRegister) => ReactNode;
  lineId: string;
  maxQuantity?: number;
  minQuantity?: number;
}

export function CartLineForm({
  children,
  lineId,
  maxQuantity = 99,
  minQuantity = 0,
  ...props
}: CartLineFormProps) {
  const { formProps, register } = useCartForm();

  return (
    <form
      {...formProps({
        beforeSubmit: (event) => {
          const input = event.currentTarget.elements.namedItem("quantity");
          if (!(input instanceof HTMLInputElement)) return;

          const draft = input.value.trim();
          input.value = draft
            ? String(sanitizeQuantity(draft, { max: maxQuantity, min: minQuantity }))
            : input.defaultValue;
          if (
            event.nativeEvent.submitter?.getAttribute("value") === "set" &&
            input.value === input.defaultValue
          ) {
            event.preventDefault();
          }
        },
      })}
      {...props}
    >
      <button {...register("set")} />
      <input type="hidden" {...register("lineId", { value: lineId })} />
      {children(register)}
    </form>
  );
}
