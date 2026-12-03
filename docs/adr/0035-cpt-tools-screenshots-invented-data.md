# 0035. CPT Tools screenshots come from a copy with invented data

Date: 2026-12-03. Status: active. Amends 0034 (cost note) and the rule "CPT Tools is the employer's: no screenshots".

## Decision
The CPT Tools case study shows two screenshots (home, Hold Tracker). They are taken from a throwaway
local copy of the app (`git archive` of the repo, fresh local D1) filled with invented people and cases,
never from production or the demo site, whose data holds real colleagues' names. A test pins the two files.

## Why
Jerwin allowed screenshots, and a case study with no picture is the weakest of the three. Real names must
never appear on a public page.

## Cost
Two extra images (~120 KB). Retaking them means rebuilding the throwaway copy.
