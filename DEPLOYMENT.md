# Deploying Zavion to zavion.in

This guide walks you from "code on your laptop" to "live on zavion.in," using
a stack that's free (or nearly free) to start and doesn't require managing a
server yourself:

| Piece | Where it lives | Why |
|---|---|---|
| Website (frontend) | **Cloudflare Pages** | You already use Cloudflare for the domain |
| API (backend) | **Render** | Free tier, deploys straight from GitHub, no server admin |
| Database | **MongoDB Atlas** | Free tier, and Compass connects to it directly |

Total cost to start: **₹0** (Render's free web service and Atlas's free M0
cluster are both permanently free, with the trade-off that the free Render
service sleeps after 15 minutes of no traffic and takes ~30-50 seconds to
wake up on the next request — fine for a low-traffic site, upgradeable later
for ~$7/mo if that wake-up delay bothers you).

---

## 0. Put the code on GitHub

Both Render and Cloudflare Pages deploy by connecting to a git repository.

```bash
cd Zavion
git init
git add .
git commit -m "Initial commit"
```

Create a new **private** repository on GitHub (e.g. `zavion-website`), then:

```bash
git remote add origin https://github.com/<your-username>/zavion-website.git
git branch -M main
git push -u origin main
```

---

## 1. Database — MongoDB Atlas

Compass is only a client — you still need a cloud cluster for your live site
to talk to.

1. Go to https://www.mongodb.com/cloud/atlas/register and create a free account.
2. Create a new **free M0 cluster** (any region close to India, e.g. Mumbai).
3. **Database Access** → add a database user with a strong password. Save
   the username/password somewhere safe.
4. **Network Access** → add IP address `0.0.0.0/0` ("Allow access from
   anywhere"). This is required because Render's servers don't have a fixed
   IP on the free tier.
5. **Connect** → "Drivers" → copy the connection string. It looks like:
   ```
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   ```
   Add `zavion` as the database name right after `.net/`:
   ```
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/zavion?retryWrites=true&w=majority
   ```
6. Open **Compass**, paste this same connection string in, and confirm you
   can connect — this proves the string is correct before you hand it to Render.

---

## 2. Backend — Render

1. Go to https://render.com and sign up (GitHub login is easiest).
2. **New +** → **Web Service** → connect your `zavion-website` repo.
3. Render will detect `backend/render.yaml`. If it asks you to confirm settings, use:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
4. Add these **Environment Variables** (Render → your service → Environment):

   | Key | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | the Atlas connection string from Step 1 |
   | `JWT_SECRET` | a long random string — generate one with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
   | `JWT_EXPIRES_IN` | `8h` |
   | `FRONTEND_URL` | `https://zavion.in,https://www.zavion.in` |
   | `ADMIN_NAME` | your name |
   | `ADMIN_EMAIL` | the email you'll use to log into `/admin` |
   | `ADMIN_PASSWORD` | a strong password |

5. Deploy. Once live, Render gives you a URL like
   `https://zavion-backend.onrender.com`. Test it:
   ```
   https://zavion-backend.onrender.com/api/health
   ```
   You should see `{"ok":true,"service":"zavion-backend"}`.

6. Create your admin account by running the seed script **once**, using
   Render's **Shell** tab on the service:
   ```bash
   npm run seed:admin
   ```

### Point api.zavion.in at Render (optional but recommended)
Instead of the `onrender.com` URL, use a clean subdomain:
1. Render → your service → **Settings → Custom Domains** → add `api.zavion.in`.
2. Render shows you a CNAME target. In Cloudflare DNS, add:
   - Type: `CNAME`, Name: `api`, Target: (value Render gave you), Proxy status: **DNS only** (grey cloud) at first, so Render can issue its SSL certificate. You can switch it to proxied (orange cloud) afterward if you want.
3. Wait for the certificate to issue (a few minutes), then re-test:
   `https://api.zavion.in/api/health`.

If you use the custom domain, update `FRONTEND_URL`/frontend env accordingly
(see below).

---

## 3. Frontend — Cloudflare Pages

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** →
   **Connect to Git** → select your `zavion-website` repo.
2. Build settings:
   - **Root directory:** `frontend`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. **Environment variables** (Settings → Environment variables, for
   **Production**):
   | Key | Value |
   |---|---|
   | `VITE_API_URL` | `https://api.zavion.in/api` (or your `onrender.com` URL + `/api` if you skipped the custom domain step) |
4. Deploy. Cloudflare gives you a `*.pages.dev` URL — check the whole site
   works there first (home, spaces, gallery, contact form submits
   successfully, `/admin/login` logs in).

### Point zavion.in at this Pages project
1. Pages project → **Custom domains** → **Set up a custom domain** →
   enter `zavion.in`, then repeat for `www.zavion.in`.
2. Since your domain's DNS is already on Cloudflare, it will offer to create
   the required DNS records automatically — accept it.
3. Cloudflare issues SSL automatically. Give it a few minutes, then visit
   `https://zavion.in`.

---

## 4. Final checks

- [ ] `https://zavion.in` loads the home page
- [ ] `https://zavion.in/spaces`, `/about`, `/gallery`, `/contact` all load directly (not just via in-app navigation) — this confirms the SPA redirect rule is working
- [ ] Submitting the Contact form shows "Enquiry received."
- [ ] `https://zavion.in/admin/login` logs in with the admin email/password you set in Render
- [ ] The dashboard shows the new enquiry you just submitted
- [ ] `www.zavion.in` also loads (redirects or serves the same site)

## 5. Ongoing changes

From now on, deployment is just:
```bash
git add .
git commit -m "your change"
git push
```
Render and Cloudflare Pages both auto-deploy on every push to `main`.

## 6. Adding more admin staff later

Locally (or via Render's Shell tab), change `ADMIN_NAME`/`ADMIN_EMAIL`/
`ADMIN_PASSWORD` in the environment and re-run:
```bash
npm run seed:admin
```
Do this once per staff member you want to add — there's intentionally no
public sign-up page for the admin portal.

## Notes on what changed from the original package

To make this genuinely production-ready, the following were added (no
visible site content was changed):
- `helmet`, `compression`, and rate limiting (login + enquiry spam
  protection) on the backend
- Stricter CORS validation and `trust proxy` for Render's reverse proxy
- Clearer error messages for validation/duplicate-key/bad-ID errors, with
  stack traces hidden in production
- `frontend/public/_redirects` so client-side routes (e.g. `/spaces/1`)
  work when loaded directly, not just via in-app navigation
- Basic SEO tags (meta description, Open Graph, canonical URL), `robots.txt`,
  and `sitemap.xml`
- `render.yaml` and `.env.example` updates for a one-click backend deploy
