# JomKumpul iOS style web app

React app that rebuilds the JomKumpul Rewards customer app with an iOS feel: bottom sheets, a tab bar, push and back transitions, safe areas, and Add to Home Screen support. Icons come from Font Awesome. Text is available in English, Bahasa Malaysia, Chinese and Tamil.

## Run

```sh
npm install
npm run dev        # local development
npm test           # unit tests
npm run lint
npm run build      # type check and production build in dist/
npm run preview    # serve the production build
```

Host `dist/` on any static host that sends unknown paths to `index.html`. `vercel.json` and `public/_redirects` already do this for Vercel, Netlify and Cloudflare Pages. To serve from a subfolder, build with `BASE_PATH=/folder/ npm run build`.

## Pages

Paths match the live site, so existing shared links and referral links keep working.

| Path | Page | Guest |
| --- | --- | --- |
| `/` | Home | Yes |
| `/all_stores` | Store list with search, category, halal and distance | Yes |
| `/details/:id` | Store details, hours, maps and reviews | Yes |
| `/scan` | QR scanner. Opens JomKumpul store and referral codes, and asks before any outside link | Yes |
| `/categories` | Services | Yes |
| `/promotions` | My vouchers, and the terms | Terms only |
| `/promotions/:id` | One voucher: picture, checkout QR, terms, used and expired states | Login prompt |
| `/giveaway`, `/referral`, `/notifications`, `/reward-history`, `/customer_profile` | Member pages | Login prompt |
| `/customer_login`, `/customer_register`, `/password-reset` | Account access | Yes |

## Where the data comes from

- **Merchants:** a copy of the public store pages in `public/data/merchants.json`. Run `npm run sync:merchants` to refresh it.
- **Reviews:** read live from `https://db.jomkumpul.com/api/store-reviews/:id`. Set `VITE_API_URL` to use another server.
- **Accounts:** preview only. `src/services/account.ts` keeps a sample member on the device. Login with `user@user.com` and `123456`. It never stores passwords.

## Before real members use it

`src/services/account.ts` is the one place to connect the JomKumpul API: login, Google login, registration, password reset (the live form also has a captcha), profile, points history, vouchers, giveaways, referrals and notifications. Posting reviews goes in `src/services/reviews.ts`. Set `PREVIEW` to `false` once they are connected, which removes the preview notices.

## Splash screen

`index.html` shows `public/img/splash.webp` for 5 seconds each time the app is opened. A tap or the Escape key skips it. A refresh does not show it again.
