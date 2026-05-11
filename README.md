# Salud 360 — frontend

Vite + React app. **By default this build is UI-only:** login uses the demo users below, and **API calls are stubbed locally** (no server, no “failed to fetch” toasts). To talk to a real backend, set `VITE_USE_REAL_API=true` and `VITE_API_BASE_URL` (see `.env.example`).

## Demo login (client walkthrough)

| Role       | URL                 | Email               | Password    |
| ---------- | ------------------- | ------------------- | ----------- |
| Registrar  | `/login`            | `register@gmail.com` | `#Asd@12345` |
| Admin      | `/admin/login`      | `admin@gmail.com`    | `#Asd@12345` |

Open `/login` for registrar or `/admin/login` for admin (or use the link on each sign-in page). Forms are prefilled for convenience.

## Run the dev server

```bash
npm install
npm run dev
```

Open the URL Vite prints (for example `http://localhost:5173`).

## Build and preview (static output)

```bash
npm install
npm run build
npm run preview
```

`npm run preview` serves the `dist/` folder locally so you can verify the production build.

## Deploy static hosting

Point your host at this project’s **build command** `npm run build` and **output directory** `dist`. For Vercel, `vercel.json` is already set for SPA routing.
