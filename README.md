# Dream Gate Staff

The staff console for [Dream Gate](https://dreamgate-test.vercel.app), a **fictional** waterpark resort. Guests book on the public site; staff see the booking here, check the guest in, and keep ride status up to date. Both sites share one database, so a check-in shows on the guest's booking page and a closed ride shows on the public Waterpark page.

> Dream Gate, its guests and its prices are sample data. No payments are taken.

## Try it

1. Book a day pass for today on [Dream Gate](https://dreamgate-test.vercel.app/booking?type=day-pass) and finish the demo checkout.
2. Open the console and sign in with one of the demo accounts on the sign-in page.
3. Check the booking in, and watch the guest's booking page update.

| Role | Can |
| --- | --- |
| Manager | Check guests in, change ride status |
| Gate host | Check guests in |

## How it works

- **No backend here.** `/api/staff` is proxied to Dream Gate, by `vercel.json` when deployed and by Vite in development. That keeps the sign-in cookie first-party, so it can be `HttpOnly` and out of reach of page scripts.
- **The server decides.** Passwords, roles and check-in rules are enforced by Dream Gate's API. This app only decides which screen to show.
- **No contact details.** The API returns guests' initials, never names, emails or phone numbers.
- **Live.** Lists refresh every 15 to 30 seconds while the page is visible, and a check-in can be undone.

Built with Vue 3, Vue Router, Tailwind CSS 4 and Vite.

## Run it

Needs Node 22.12 or newer.

```sh
npm install
npm run dev     # uses the deployed Dream Gate API
npm test        # arrivals, search and date rules
npm run lint
npm run build
```

To use a local copy of Dream Gate instead, start it and run `DREAM_GATE_URL=http://localhost:5173 npm run dev -- --port 5174`.

```
src/
├── lib/          # API client, arrivals rules, formatting (no Vue)
├── composables/  # session, live refresh, toasts
├── components/   # shell, booking row, ride card
└── views/        # sign in, arrivals, rides, activity
```
