"use client";

import { useState } from "react";

import { toast } from "@/components/liquid-glass/glass-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { shopConfig } from "@/lib/config";

export function ContactForm() {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  return (
    <form
      name="contact"
      action="/__forms.html"
      method="post"
      noValidate
      className="mt-8 grid gap-x-5 gap-y-5 border-t border-border pt-8 sm:grid-cols-2"
      onInput={(event) => {
        const control = event.target;
        if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement) {
          setFields((previous) => ({ ...previous, [control.name]: "" }));
        }
      }}
      onSubmit={async (event) => {
        event.preventDefault();
        if (sending) return;
        const form = event.currentTarget;
        const invalid: Record<string, string> = {};
        let first: HTMLElement | undefined;
        for (const control of form.elements) {
          if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement))
            continue;
          if (!control.required) continue;
          if (!control.value.trim()) invalid[control.name] = "This field is required";
          else if (!control.validity.valid) invalid[control.name] = "Enter a valid email address";
          if (invalid[control.name]) first ??= control;
        }
        setFields(invalid);
        if (first) {
          first.focus();
          return;
        }
        const values = new FormData(form);
        const body = new URLSearchParams();
        values.forEach((v, k) => body.set(k, String(v)));
        setSending(true);
        setError("");
        try {
          const response = await fetch(form.action, { method: "POST", body });
          if (!response.ok) throw new Error();
          form.reset();
          toast.success("Message sent");
        } catch {
          setError(`Couldn't send your message. Try again or email ${shopConfig.support.email}.`);
        } finally {
          setSending(false);
        }
      }}
    >
      <input type="hidden" name="form-name" value="contact" />
      <input hidden name="bot-field" tabIndex={-1} autoComplete="off" />
      {(["name", "email", "message"] as const).map((name) => (
        <div
          key={name}
          className={name === "message" ? "grid min-w-0 gap-2 sm:col-span-2" : "grid min-w-0 gap-2"}
        >
          <label htmlFor={`contact-${name}`} className="text-sm font-medium">
            {{ name: "Name", email: "Email", message: "Message" }[name]}
          </label>
          {name === "message" ? (
            <Textarea
              id="contact-message"
              name="message"
              rows={6}
              required
              aria-invalid={Boolean(fields.message)}
              aria-describedby={fields.message ? "contact-message-error" : undefined}
              className="min-h-32 rounded-xl p-3 text-base"
            />
          ) : (
            <Input
              id={`contact-${name}`}
              name={name}
              autoComplete={name}
              type={name === "email" ? "email" : "text"}
              required
              className="h-12 rounded-xl bg-card px-3"
              aria-invalid={Boolean(fields[name])}
              aria-describedby={fields[name] ? `contact-${name}-error` : undefined}
            />
          )}
          {fields[name] && (
            <p id={`contact-${name}-error`} className="text-sm text-destructive">
              {fields[name]}
            </p>
          )}
        </div>
      ))}
      {error && (
        <p role="alert" className="text-destructive sm:col-span-2">
          {error}
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        disabled={sending}
        className="sm:col-span-2 sm:justify-self-start"
      >
        {sending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
