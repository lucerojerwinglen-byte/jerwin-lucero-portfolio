"use client";

import { useState } from "react";
import { MessageSquareText } from "lucide-react";
import { site } from "@/content/data/site";

const BUDGETS = ["Not sure yet", "Let's talk it through", "I have a range in mind (in the message)"];
const TIMELINES = ["As soon as possible", "Within a month", "In 1 to 3 months", "Flexible"];

/**
 * The project inquiry form (the reference's Services page). It goes through the same
 * /api/contact as every other form here, so budget, timeline and organisation are folded
 * into the message: the endpoint's schema stays one shape, and its 2,000-character cap
 * still holds (the message box allows 1,700; the details add at most ~230).
 */
export function Inquiry() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    const details = [
      d.get("org") && `Organisation: ${d.get("org")}`,
      d.get("budget") && `Budget: ${d.get("budget")}`,
      d.get("timeline") && `Timeline: ${d.get("timeline")}`,
    ].filter(Boolean);
    setState("sending");
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: d.get("name"),
          email: d.get("email"),
          message: [String(d.get("message")), details.length ? `\n— ${details.join("\n— ")}` : ""].join("\n"),
          company: d.get("company"), // honeypot
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Could not send that. Try email instead.");
      setState("sent");
      form.reset();
    } catch (err) {
      setState("idle");
      setError(err instanceof Error ? err.message : "Could not send that. Try email instead.");
    }
  }

  return (
    <form className="inquiry" onSubmit={send} aria-labelledby="inquiry-title">
      <div className="inquiry-panel">
        <div className="inquiry-head">
          <div className="stack-v gap-8">
            <span className="inquiry-kicker">Inquiry</span>
            <h2 className="inquiry-title" id="inquiry-title">
              Tell me what you need
            </h2>
            <p className="inquiry-intro">
              Building something, hiring, or just want to talk shop? I usually reply within a day (UTC+8).
            </p>
          </div>
          <MessageSquareText size={22} aria-hidden="true" />
        </div>
        <div className="inquiry-body">
          <div className="inquiry-grid">
            <label>
              <span>
                Name <i>*</i>
              </span>
              <input name="name" required maxLength={100} autoComplete="name" placeholder="Your name" />
            </label>
            <label>
              <span>
                Email <i>*</i>
              </span>
              <input name="email" type="email" required maxLength={200} autoComplete="email" placeholder="you@example.com" />
            </label>
            <label>
              <span>Organisation</span>
              <input name="org" maxLength={100} autoComplete="organization" placeholder="Optional" />
            </label>
            <label>
              <span>Budget</span>
              <select name="budget" defaultValue="">
                <option value="">Choose one</option>
                {BUDGETS.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Timeline</span>
              <select name="timeline" defaultValue="">
                <option value="">Choose one</option>
                {TIMELINES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            <span>
              What do you need? <i>*</i>
            </span>
            <textarea
              name="message"
              required
              minLength={10}
              maxLength={1700}
              placeholder="What it is, who it's for, and what done looks like."
            />
          </label>
          <p className="inquiry-note">More detail gets you a better first reply.</p>
          {/* Honeypot: hidden from people, irresistible to bots. */}
          <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
          {error && <p className="contact-error">{error}</p>}
          <div className="inquiry-foot">
            <span className="inquiry-email">
              Or email <a href={`mailto:${site.email}`}>{site.email}</a>
            </span>
            <button type="submit" className="btn btn-dark" disabled={state === "sending"}>
              {state === "sending" ? "Sending…" : state === "sent" ? "Sent ✓" : "Send inquiry"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
