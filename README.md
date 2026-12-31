# LifeDrop client

LifeDrop is a Bangladesh-focused blood-donation platform built with Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Lucide, React Hook Form, Zod, and Axios.

## Features

- Browse pending blood requests and search active donors by blood group, district, and upazila.
- Register and sign in as a donor; manage a profile and donation requests.
- Continue with Google, then complete the required donor profile before accessing the application.
- Role-aware donor, volunteer, and administrator dashboards.
- Follow request status through pending, in progress, done, and canceled.
- View funding history inside the authenticated dashboard, use Stripe Checkout when configured, and ask the donation FAQ/chatbot.
- Responsive public pages, dashboard navigation, and protected client-side routes.

Authentication uses server-issued HttpOnly cookies. The client does not persist session tokens in local storage. API authorization is always enforced by the server; client route guards are only a user-experience layer.

Google sign-in is configured on the server using `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The OAuth callback returns to `/auth/google/callback`; first-time users complete their donor details and upload a profile image through the existing ImgBB integration before the server issues the LifeDrop session.

## Run locally

1. Install Node.js 20.9 or later.
2. Configure and start the API using [the server setup guide](../blood-donation-server/README.md). MongoDB is required for accounts and data-backed features.
3. Copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_API_URL` if the API is not at `http://localhost:4000/api`.
4. Run `npm install`, then `npm run dev`.
5. Open <http://localhost:3000>.

The API must allow the client origin through `CLIENT_URL` or `CLIENT_ORIGINS`. Avatar hosting requires the server-side `IMGBB_API_KEY`; payment processing requires server-side Stripe credentials. Optional contact links use `NEXT_PUBLIC_CONTACT_EMAIL` and `NEXT_PUBLIC_CONTACT_PHONE`; no server credentials belong in client variables.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Browser-visible API base URL, such as `http://localhost:4000/api`; never put secrets here. |
| `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE` | Optional public contact details. |

## Location data

District and upazila selectors use the open [nuhil/bangladesh-geocode](https://github.com/nuhil/bangladesh-geocode) dataset. The bundled data retains the source project's attribution to Bangladesh Bureau of Statistics (BBS) and UN OCHA.

## Scripts

- `npm run dev` — start the Next.js development server
- `npm run lint` — run ESLint
- `npm run build` — create a production build
- `npm start` — serve the production build
