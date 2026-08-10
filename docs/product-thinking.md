# CoachConnect — Product Thinking Artifacts

These are lightweight strategic artifacts meant to show product thinking for the assignment, not a real go-to-market plan. Everything below is a hypothesis, sized to fit a 3-4 day training project — not a launch-ready business case. Include this alongside the MVP plan in the repo (`docs/product-thinking.md`) to demonstrate reasoning beyond code.

---

## 1. Business Model Canvas

| Block | Hypothesis |
|---|---|
| **Customer segments** | Demand: parents booking for youth athletes, and self-directed adult athletes wanting structured coaching. Supply: independent local coaches (not clubs/facilities) across a small number of sports. |
| **Value propositions** | Athletes: find a credible, specialty-matched coach and book them in minutes instead of DMs and phone tag. Coaches: a profile that gets found, a simple way to expose availability, and fewer scheduling back-and-forths. |
| **Channels** | Direct coach recruitment (the two-sided cold-start problem), local sport communities/Facebook groups, word of mouth from early bookings, coach's own social presence linking to their profile. |
| **Customer relationships** | Self-serve browse/search/book, no account manager, review-driven trust instead of manual vetting. |
| **Revenue streams** | Take rate on completed bookings (hypothesis: 10-15%), taken at payment time. No subscriptions in v1 — coaches shouldn't pay before they've gotten a booking. |
| **Key resources** | Coach supply (the scarce side of the marketplace), the booking/availability engine, accumulated review data (this is the actual moat over time, not the AI features). |
| **Key activities** | Recruiting coach supply, keeping search relevant as supply grows, keeping booking/availability bug-free (this is the trust-critical path), improving AI search precision. |
| **Key partners** | Payment processor, none of the others (background-check vendors, insurers, facilities) are needed pre-PMF. |
| **Cost structure** | Engineering time, payment processing fees, LLM inference costs (search parsing + plan generation), hosting. Coach acquisition is likely the largest real-world cost, not infrastructure. |

**Note on scope honesty:** a real version of this canvas would need actual interviews to back the take-rate and channel assumptions — this is a plausible starting hypothesis, not validated data.

---

## 2. Lean Canvas

| Block | Hypothesis |
|---|---|
| **Problem** | 1) Athletes/parents can't easily tell which local coach actually fits their sport, level, and goal. 2) Booking happens through unstructured DMs/calls with no visibility into real availability. 3) Coaches have no lightweight way to look credible and manage demand without manual admin. |
| **Existing alternatives** | Instagram/Google search + DMs, word of mouth, generic local-services apps not built for coaching, club-run programs (less flexible, no 1:1 fit). |
| **Customer segments** | Beachhead: parents/adult athletes in one or two sports where private coaching is already common (e.g. basketball, strength training) — not a broad "all sports" launch. |
| **Unique value proposition** | "Find the right coach for what you're actually working on" — fit-based discovery and real bookable availability, not a directory. |
| **Solution** | Structured coach profiles + real availability + review-backed trust + AI-assisted search so athletes can describe their need in plain language instead of filtering manually. |
| **Channels** | Direct coach outreach first (supply before demand), then athlete acquisition through coaches' own audiences and local sport communities. |
| **Revenue** | Take rate on completed bookings. |
| **Cost structure** | Dev time, LLM calls, payment fees, coach acquisition effort. |
| **Key metrics** | Coaches with real availability published, search → profile click-through, profile → booking rate, completed bookings, review completion rate, repeat booking rate. |
| **Unfair advantage** | None yet, and that's honest — the real advantage would be a dense local supply network and completed-booking review data, both of which have to be earned post-launch, not claimed pre-launch. |

---

## 3. Product-Market Fit approach

PMF for a two-sided marketplace is really "does the smallest version of this loop actually clear" — can a real search produce a real available coach who gets a real booking, repeatably, in one narrow niche.

### The loop to validate first
Search → profile view → slot selection → booking → completed session → review → (repeat booking or referral)

If this loop doesn't complete reliably for a handful of real users in one sport/one area, no amount of AI polish or additional features will fix it — this is the thing to prove before broadening.

### Pre-PMF signals to watch
- **Supply-side:** Can coaches be recruited faster than they churn out from lack of demand? (Classic cold-start risk — supply usually has to come first.)
- **Search relevance:** Does natural-language search actually surface the right coach, or does it degrade to a normal filtered list that the AI added no value over?
- **Booking completion:** Of athletes who view a profile, what fraction actually book? Low profile→booking conversion usually means a trust or fit problem, not a UI problem.
- **Repeat behavior:** Does a completed booking lead to a second one with the same coach? This is the strongest real PMF signal for a coaching marketplace — one-off usage means it's being used like a directory, not a relationship platform.

### What would falsify the idea
- Athletes keep using it to *find* a coach and then book off-platform anyway (value capture failure, not value creation failure).
- Coaches can't be recruited without payment/incentive (means the supply-side value prop is too weak to be self-sustaining).
- AI search doesn't outperform a simple sport+location filter in blind testing (means the "AI feature" isn't actually adding differentiated value).

---

## 4. Go-to-Market strategy (narrow, on purpose)

A marketplace GTM has to solve supply before demand — a beautiful demand-side product with no bookable coaches is a directory of dead ends.

### Phase 0 — Concierge, not platform
Before opening self-serve signup, manually recruit 10-15 coaches in one sport/one city and manually match a handful of athlete requests. This validates the actual value exchange before any acquisition spend, and is standard practice for cold-starting a marketplace (see Airbnb's early manual-matching phase).

### Phase 1 — Single-metro, single-sport launch
- Launch with one sport where private coaching is already a normal purchase (e.g. basketball or strength training) and one city, rather than "all sports everywhere."
- Recruit coach supply directly (DMs, local gyms/clubs, personal networks) — this is a sales motion, not a marketing motion, at this stage.
- Seed initial demand through the coaches' own existing client relationships and local sport-parent communities/groups, not paid ads.

### Phase 2 — Prove the loop, then expand narrowly
- Expand to a second sport or adjacent neighborhood only once the core loop (search → book → complete → review → repeat) is holding up in the first niche.
- Resist expanding sports/metros simultaneously — liquidity in one narrow niche beats thin coverage everywhere.

### What's deliberately not in scope for GTM v1
- Paid acquisition (too expensive before there's enough supply to convert demand into completed bookings)
- SEO/content marketing (a long-horizon channel that doesn't help cold-start liquidity)
- Any B2B/facility partnership motion (different sales cycle, different product needs — a distraction from proving the core 1:1 loop)

---

## How to use this in the repo/demo

- Drop this file in as `docs/product-thinking.md`.
- In the 5-minute demo, one sentence referencing this (e.g. "we scoped to one sport/one metro on purpose — here's why") shows product judgment without spending demo time walking through the canvases themselves.
- Don't let this document expand scope — it exists to show reasoning, not to justify building the marketplace features it describes (payments, facility partnerships, etc.) in the actual MVP.
