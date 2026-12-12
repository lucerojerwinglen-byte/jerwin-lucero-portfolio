// Project sheet case studies (ADR 0007). Homepage-only, so kept out of src/content/data/.
// Reworded in round 5 (ADR 0034): short, plain, three lines. Never fabricate: every sentence restates a fact already
// in that project's entry in src/content/data/projects.ts (description, details, tags, note).

export interface CaseStudy {
  problem: string;
  built: string;
  proved: string;
}

export const caseStudies: Record<string, CaseStudy> = {
  lovewin: {
    problem: "Long-distance couples want to send each other private gifts, without trusting anyone else with them.",
    built:
      "A free app for bouquets, letters, photos, voice notes and songs, with an optional code or unlock time. Everything is locked in your browser before it is sent.",
    proved:
      "The server only ever holds scrambled data, and it checks every lock time itself. Tested on phone and desktop. Listed on App Builders PH.",
  },
  barato: {
    problem: "Which fast-food order fills you up the most for your budget?",
    built: "A price solver for six Philippine chains. It works offline, and it costs $0 a month to run.",
    proved:
      "Prices refresh every week and are checked before they go live. If a check fails, it opens an issue instead of publishing bad data.",
  },
  roundel: {
    problem: "Alt+Tab shows every window in a long row, so finding one app means scanning and tapping.",
    built:
      "A Windows app in C# and .NET 8 that turns Alt+Tab into a wheel: point at an app, let go of Alt. Q / E step through an app\u2019s windows; right-click pins favourites.",
    proved:
      "382 automated tests, a 4 ms quick switch and 0.01% CPU when idle. No internet, no key recording, no admin rights. Free on the Microsoft Store.",
  },
  "team-ops-suite": {
    problem: "A two-region operations team needed cases, attendance, scores, audits and forecasts in one place.",
    built: "Eight connected apps with one login and one database, running in production.",
    proved: "58 written design decisions and automated browser tests. It is my employer’s, so I show how it works, not its data.",
  },
};
