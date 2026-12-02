"use client";

import { useState } from "react";
import { site } from "@/content/data/site";
import { play } from "@/lib/shell/sound";

type State = "idle" | "sending" | "sent";

/** The drawn tick that replaces the form once a message is away. */
function Sent() {
  return (
    <div className="contact-sent">
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6" pathLength={1} />
        <path
          d="m7.5 12.5 3 3 6-6.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
        />
      </svg>
      Message sent
    </div>
  );
}

/**
 * The contact form, as a popover anchored to the sidebar's Contact button so it
 * opens beside the thing you pressed instead of over the page.
 *
 * Uses the native popover API: Escape and click-outside are the browser's job, and
 * the open/close animation is CSS (`@starting-style` plus `allow-discrete`).
 */
export function ContactPopover() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setState("sending");
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${data.get("first")} ${data.get("last")}`.trim(),
          email: data.get("email"),
          message: data.get("message"),
          company: data.get("company"), // honeypot
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Could not send that. Try email instead.");
      setState("sent");
      play("ui", "success", 0.5);
      form.reset();
    } catch (err) {
      setState("idle");
      play("ui", "error", 0.4);
      setError(err instanceof Error ? err.message : "Could not send that. Try email instead.");
    }
  }

  return (
    <form
      id="contact"
      popover="auto"
      className="pop"
      data-anchored="sidebar"
      aria-labelledby="contact-title"
      onSubmit={send}
    >
      <div className="pop-panel">
        <h2 id="contact-title" className="pop-title">
          Contact
        </h2>
        <div className="contact-names">
          <label>
            First name
            <input required maxLength={49} autoComplete="given-name" name="first" />
          </label>
          <label>
            Last name
            <input required maxLength={49} autoComplete="family-name" name="last" />
          </label>
        </div>
        <label>
          Email
          <input type="email" required maxLength={200} autoComplete="email" name="email" />
        </label>
        <label>
          Message
          <textarea name="message" required minLength={10} maxLength={2000} rows={4} />
        </label>
        {/* Honeypot: hidden from people, irresistible to bots. */}
        <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
        {error && <p className="contact-error">{error}</p>}
        <div className="contact-foot">
          <p className="contact-note">
            Goes straight to my inbox. Or write to{" "}
            <a className="underline" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            .
          </p>
          <button type="submit" className="sidebar-cta contact-send" disabled={state === "sending"}>
            {state === "sending" ? "Sending…" : "Send"}
          </button>
        </div>
        {state === "sent" && <Sent />}
      </div>
    </form>
  );
}
