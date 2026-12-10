// Roundel's privacy policy, copied from the (private) Roundel repo's docs/store/privacy-policy.md so the
// Microsoft Store has a public address for it. Keep the two in step. No contact email on purpose.
export const roundelPrivacy = {
  title: "Roundel privacy policy",
  updated: "2026-12-10",
  intro:
    "Roundel is a Windows app that replaces Alt+Tab with a wheel of your open apps. This page says what it reads, what it keeps, and what it never does.",
  sections: [
    {
      heading: "What Roundel does not collect",
      bullets: [
        { lead: "Roundel does not collect personal information.", text: "The developer receives no data from your computer." },
        { lead: "No internet.", text: "Roundel contains no network code. It never sends anything anywhere." },
        {
          lead: "No keystroke recording.",
          text: "Windows hands every key press to Roundel, as it does to any Alt+Tab replacement. Roundel looks only for Alt, Tab, Shift, Q, E, W and Esc, only acts on them during the Alt+Tab gesture, and stores or logs nothing.",
        },
        { lead: "No screen capture, clipboard, accounts, advertising or analytics.", text: "" },
      ],
    },
    {
      heading: "What Roundel reads",
      text: "While the wheel is open, Roundel reads the titles, icons and file paths of your open windows so it can draw them. This stays in memory and is gone when the wheel closes.",
    },
    {
      heading: "What Roundel saves on your computer",
      text: "When you pin or unpin an app, Roundel saves the file paths of your pinned apps to pins.json in %AppData%\\WeaponWheel on your own computer. That file never leaves your computer. Delete the folder to remove it.",
    },
    {
      heading: "Microsoft Store",
      text: "If you buy Roundel through the Microsoft Store, Microsoft processes your purchase under its own privacy statement. The developer does not receive your payment details.",
    },
    {
      heading: "Changes and questions",
      text: "If this policy changes, the date above changes with it. For questions, use the support contact on Roundel's page in the Microsoft Store.",
    },
  ] as { heading: string; text?: string; bullets?: { lead: string; text: string }[] }[],
};
