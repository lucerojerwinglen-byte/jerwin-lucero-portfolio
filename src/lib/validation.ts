import { z } from "zod";

/** Why someone writes: the smart form's three tabs. */
export const REASONS = ["hiring", "project", "hi"] as const;
/** "When do you need it?" for a project. */
export const TIMELINES = ["ASAP", "1–3 months", "Just exploring"] as const;

export const contactFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Enter a valid email"),
  message: z.string().trim().min(10, "Message should be at least 10 characters").max(2000),
  // Round 3 (ADR 0015): "Let's build it" asks why you're writing, and the fields follow.
  // All optional, so the Contact popover and /services forms keep working unchanged.
  reason: z.enum(REASONS).optional(),
  org: z.string().trim().max(120).optional(),
  role: z.string().trim().max(120).optional(),
  timeline: z.enum(TIMELINES).optional(),
  // Honeypot: real users never fill this in; bots often do.
  company: z.string().max(0).optional().or(z.literal("")),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
