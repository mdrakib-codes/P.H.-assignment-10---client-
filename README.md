# LifeDrop client

LifeDrop is a Bangladesh-focused blood-donation platform built with Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Lucide, React Hook Form, Zod, and Axios.

## Features

- Browse pending blood requests and search active donors by blood group, district, and upazila.
- Register and sign in as a donor; manage a profile and donation requests.
- Role-aware donor, volunteer, and administrator dashboards.
- Follow request status through pending, in progress, done, and canceled.
- View community funding, use Stripe Checkout when configured, and ask the donation FAQ/chatbot.
- Responsive public pages, dashboard navigation, and protected client-side routes.

Authentication is stored in a server-issued HttpOnly cookie. The client does not persist JWTs in local storage. API authorization is always enforced by the server; client route guards are only a user-experience layer.

## Run locally

1. Install Node.js 20.9 or later.
2. Configure and start the API using [the server setup guide](../blood-donation-server/README.md). MongoDB is required for accounts and data-backed features.
3. Copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_API_URL` if the API is not at `http://localhost:4000/api`.
4. Run `npm install`, then `npm run dev`.
5. Open <http://localhost:3000>.

The API must allow the client origin through `CLIENT_URL` or `CLIENT_ORIGINS`. Optional contact links use `NEXT_PUBLIC_CONTACT_EMAIL` and `NEXT_PUBLIC_CONTACT_PHONE`; no server credentials belong in client variables.

## Location data

District and upazila selectors use the open [nuhil/bangladesh-geocode](https://github.com/nuhil/bangladesh-geocode) dataset. The bundled data retains the source project's attribution to Bangladesh Bureau of Statistics (BBS) and UN OCHA.

## Scripts

- `npm run dev` — start the Next.js development server
- `npm run lint` — run ESLint
- `npm run build` — create a production build
- `npm start` — serve the production build
