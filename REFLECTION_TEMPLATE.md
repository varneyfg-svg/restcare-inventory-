# Reflection — template

Your rubric asks for a reflection that (a) engages honestly with a real correction or limitation, and (b) names the two Claude tools you used and why. Write this in your own words — your instructor wants YOUR experience, and things genuinely went differently for you than for anyone else. Use these prompts:

## 1. A real correction or limitation (pick one that actually happened to you)
Be specific and honest. Candidates from this build that you can verify yourself:
- Did anything fail on your first deploy attempt (a missing environment variable, a wrong key pasted, cron returning 401 Unauthorized until the CRON_SECRET matched)? Describe exactly what the error said and what fixed it.
- A real design limitation you can test: Claude returns its reorder draft as JSON, and if it ever wraps the JSON in extra text the app rejects it and shows an error instead of guessing. That is a deliberate tradeoff — safe but occasionally requires pressing the button again.
- A real scheduling limitation: Vercel crons run on UTC, so the "Sunday 8 PM" job actually fires at 8 PM Central only during daylight saving time and 7 PM in winter.
- A real scope limitation you chose: the medication module stayed on paper (per your 5A Step 6) because it touches resident health data and state mandatory-reporting rules.

Structure: what I expected → what actually happened → what I changed or accepted, and why.

## 2. The two Claude tools and why
Name the two you actually used, for example:
- **Claude (claude.ai chat)** — used during design and build: turning the 5A process map into working code, the database schema, and the deployment steps. Why: fastest way for a beginner to go from a paper process to a working full-stack app while still understanding each piece.
- **Claude API (the Messages endpoint)** — used *inside* the app for the one genuinely agentic step from the 5A design (Step 5): weighing count trends, caregiver notes, and urgency to draft the prioritized reorder list. Why: that decision is a judgment call that fixed threshold rules can't make — thresholds catch "low," but only judgment catches "burning twice as fast as usual" or "caregiver wrote 'new resident uses more'."

(If your class counts different tools — e.g., Claude Code — name what you really used.)

## 3. One honest sentence on what you'd do next
E.g., add the medication module carefully, add real caregiver logins, or send the Sunday alert as an email/text instead of an in-app alert.
