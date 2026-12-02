"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { contactFormSchema, TIMELINES, type ContactFormValues } from "@/lib/validation";
import { site } from "@/content/data/site";
import { play } from "@/lib/shell/sound";

/*
 * "Let's build it" (round 3, ADR 0015, V3Hello1): pick why you're writing and the form changes
 * to fit. Hiring asks for the company and role; a project asks when it's needed; hi is just a
 * message. Same /api/contact as the Contact popover, same honeypot.
 */

const REASONS = [
  { id: "hiring", label: "Hiring", email: "Work email", msg: "What’s the role about?", ph: "Team, location or remote, what success looks like…", send: "Send to Jerwin" },
  { id: "project", label: "A project", email: "Email", msg: "What are you building?", ph: "The problem, who uses it, anything you already have…", send: "Send project brief" },
  { id: "hi", label: "Just saying hi", email: "Email", msg: "Message", ph: "Say hi, ask anything…", send: "Send message" },
] as const;

type Field = "name" | "email" | "message" | "org" | "role";

export function HelloForm() {
  const [r, setR] = useState(0);
  const reason = REASONS[r];
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({ resolver: zodResolver(contactFormSchema), defaultValues: { reason: "hiring" } });
  const timeline = useWatch({ control, name: "timeline" });

  const pick = (i: number) => {
    setR(i);
    setValue("reason", REASONS[i].id);
    // Fields that no longer show must not travel with the message.
    if (REASONS[i].id !== "hiring") {
      setValue("org", undefined);
      setValue("role", undefined);
    }
    if (REASONS[i].id !== "project") setValue("timeline", undefined);
  };

  async function onSubmit(values: ContactFormValues) {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      play("ui", "success", 0.5);
      toast.success("Sent. I’ll reply from my own email, usually within a day.");
      reset({ reason: reason.id });
    } catch (err) {
      play("ui", "error", 0.4);
      toast.error(err instanceof Error ? err.message : "Something went wrong", {
        description: `You can always email ${site.email}`,
      });
    }
  }

  const field = (name: Field) => ({
    id: `hello-${name}`,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `hello-${name}-err` : undefined,
    ...register(name),
  });
  const err = (name: Field) =>
    errors[name] && (
      <span id={`hello-${name}-err`} className="err">
        {errors[name]?.message}
      </span>
    );

  return (
    <form className="hello-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="seg" role="radiogroup" aria-label="Why are you writing?" style={{ "--on": r } as React.CSSProperties}>
        <span className="seg-pill" aria-hidden="true" />
        {REASONS.map((o, i) => (
          <button key={o.id} type="button" role="radio" aria-checked={i === r} className="seg-opt" onClick={() => pick(i)}>
            {o.label}
          </button>
        ))}
      </div>
      {/* Honeypot: hidden from people, often filled in by bots. */}
      <input className="hp" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" {...register("company")} />
      <div className="hello-grid">
        <label htmlFor="hello-name">
          Your name
          <input autoComplete="name" {...field("name")} />
          {err("name")}
        </label>
        <label htmlFor="hello-email">
          {reason.email}
          <input type="email" autoComplete="email" {...field("email")} />
          {err("email")}
        </label>
        {reason.id === "hiring" && (
          <>
            <label htmlFor="hello-org" className="hello-in">
              Company
              <input autoComplete="organization" {...field("org")} />
            </label>
            <label htmlFor="hello-role" className="hello-in">
              Role
              <input placeholder="The job title" {...field("role")} />
            </label>
          </>
        )}
      </div>
      {reason.id === "project" && (
        <fieldset className="hello-in hello-when">
          <legend>When do you need it?</legend>
          <span className="chips">
            {TIMELINES.map((t) => (
              <button
                key={t}
                type="button"
                className="when-chip"
                aria-pressed={timeline === t}
                onClick={() => setValue("timeline", timeline === t ? undefined : t)}
              >
                {t}
              </button>
            ))}
          </span>
        </fieldset>
      )}
      <label htmlFor="hello-message">
        {reason.msg}
        <textarea rows={4} placeholder={reason.ph} {...field("message")} />
        {err("message")}
      </label>
      {reason.id === "hiring" && <p className="hello-note">References available on request.</p>}
      <div>
        <button type="submit" className="btn btn-dark" disabled={isSubmitting}>
          {isSubmitting ? "Sending…" : reason.send}
        </button>
      </div>
    </form>
  );
}
