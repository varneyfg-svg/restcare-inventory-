# Rest Care Inventory

Weekly supply inventory app for Rest Care Home Services (Assignment 5B, built from the 5A design).

**What it does:** Caregivers submit weekly supply counts on their phone. The app flags anything at or below its reorder threshold. Every Sunday at 8 PM a scheduled job checks stock levels and posts a weekly alert (or warns if the count was skipped). On demand, the owner presses "Generate Reorder Summary" and **Claude** reviews the count history and caregiver notes, then drafts a prioritized reorder list. The owner marks items ordered; caregivers mark them received.

## How it meets the rubric

| Rubric item | Where it is |
|---|---|
| Live and functional | Deployed on Vercel; the dashboard explains the app to any visitor |
| Real database use | Supabase tables: `items`, `counts`, `reorders`, `summaries`, `alerts` — everything shown is read from and written to the database |
| Scheduled piece | Vercel Cron hits `/api/cron` every Sunday 8 PM Central (design steps 3 and 8): builds the low-stock alert or a missing-count warning |
| On-demand pieces | Submit Count, Generate Reorder Summary, Mark Ordered / Mark Received |
| Agentic step calls Claude | `/api/summary` sends the real catalog, 4 weeks of counts, and caregiver notes to the Claude API and asks it to weigh trends, notes, and urgency — no fixed logic decides priorities |
| Secrets handled correctly | All keys come from environment variables (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`, `CRON_SECRET`); `.env*` is git-ignored; nothing hardcoded |

## Deployment guide (step by step)

You need free accounts at: github.com, supabase.com, vercel.com, and console.anthropic.com (API credit required, a few dollars is plenty).

### 1. Set up the database (Supabase)
1. Log in at supabase.com → **New project**. Name it `restcare-inventory`, pick any password and region → Create.
2. Wait for it to finish, then open **SQL Editor** → **New query**.
3. Open `sql/setup.sql` from this project, paste the whole thing, press **Run**. This creates 5 tables and loads the ~15 supply items plus two weeks of sample counts.
4. Go to **Project Settings → API keys**. Copy two things and save them in a notes file:
   - **Project URL** (looks like `https://xxxx.supabase.co`)
   - **service_role key** (under "Project API keys" — keep this secret)

### 2. Get a Claude API key
1. Log in at console.anthropic.com → **API Keys** → **Create Key**.
2. Copy the key (starts with `sk-ant-`). You only see it once.
3. Make sure your account has a small amount of credit (Billing page).

### 3. Put the code on GitHub
1. Log in at github.com → **New repository**. Name: `restcare-inventory`. Keep it **Public** (or private — Vercel works with both). Do NOT add a README (this project has one). Create.
2. Upload the code. Easiest way without installing anything: on the new repo page click **uploading an existing file**, then drag in **all files and folders from this project** (including the `app`, `lib`, and `sql` folders — but NOT `node_modules` or any `.env` file). Commit.
   - If you use git on your computer instead: `git init`, `git add .`, `git commit -m "Assignment 5B"`, then follow GitHub's push instructions.
3. Double-check on GitHub that there is **no file containing a real key** anywhere. Only `.env.example` (with placeholders) should exist.

### 4. Deploy on Vercel
1. Log in at vercel.com with your GitHub account → **Add New → Project** → Import `restcare-inventory`.
2. Before pressing Deploy, open **Environment Variables** and add these four (names must match exactly):
   - `SUPABASE_URL` = your Project URL from step 1
   - `SUPABASE_SERVICE_ROLE_KEY` = your service_role key from step 1
   - `ANTHROPIC_API_KEY` = your key from step 2
   - `CRON_SECRET` = any long random string you invent (e.g. mash the keyboard for 30+ characters). Save it in your notes.
3. Press **Deploy**. In about a minute you get a live URL like `https://restcare-inventory.vercel.app`.

### 5. Test everything (do this before submitting)
1. **Live check:** open your Vercel URL in a private/incognito window. You should see the dashboard, sample low-stock items, and an explanation of what the app does.
2. **Database write:** go to **Count Entry**, type your name, enter quantities for a few items (add a note like "almost out" on one), press **Submit Count**. Refresh the dashboard — the "last count" date should update. In Supabase → **Table Editor** → `counts`, your rows are there. That proves real database use.
3. **On-demand Claude call:** go to **Reorder List** → **Generate Reorder Summary**. In 5–15 seconds you get Claude's written summary and a prioritized list. Press **Mark Ordered** on one item, then **Mark Received**. Check the `reorders` and `summaries` tables in Supabase to see the stored rows.
4. **Scheduled piece:** the cron runs Sundays at 8 PM Central automatically, but test it now by hand. On your computer's terminal (or any online curl tool):

   ```
   curl -H "Authorization: Bearer YOUR_CRON_SECRET" https://YOUR-APP.vercel.app/api/cron
   ```

   Replace both placeholders. You should get JSON back, and a new alert appears on the dashboard under **Weekly Alerts**. Try it once more after deleting this week's counts... or simpler: note that if no count exists in the last 7 days, it posts the "missing count" warning instead — that's design step 8.
   You can also see cron runs later in Vercel → your project → **Logs**.
5. **Secrets check:** search your GitHub repo for `sk-ant` and `supabase.co` — the only match should be the placeholder text in `.env.example`.

### Notes
- The cron schedule in `vercel.json` is `0 1 * * 1` — that is Monday 1:00 AM UTC, which equals **Sunday 8:00 PM Central during daylight saving time**. In winter it fires at 7 PM Central; Vercel crons run on UTC so this small drift is normal, and fine for this assignment. Mentioning that you know this is a good detail for your reflection.
- The medication count module from the 5A design is deliberately out of scope (it touches resident health data and mandatory-reporting rules), exactly as Step 6 of the design says.

## Reflection (fill this in yourself — see REFLECTION_TEMPLATE.md)
