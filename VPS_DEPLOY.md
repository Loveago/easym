# EasyMoMo VPS Deployment & One-Click Update Guide

This document covers the production deployment of the EasyMoMo **Backend API** and **Admin Panel** on your Ubuntu 22.04 VPS using **PostgreSQL**, **PM2** (no Docker), **Nginx**, and **Let's Encrypt SSL**.

---

## Live URLs & Server Details

- **Admin Panel**: https://easym.wolfdatahub.xyz
- **API Base URL**: https://easym.wolfdatahub.xyz/api/
- **Health Check**: https://easym.wolfdatahub.xyz/api/health
- **VPS IP**: `216.86.71.38` (SSH user: `root`)
- **App Directory**: `/opt/easymomo` (backend in `/opt/easymomo/backend`)
- **PM2 Process Name**: `easymomo-backend` (port `4000`, entry: `dist/src/index.js`)
- **Database**: Local PostgreSQL (`easymomo` database, `easymomo` user)

> **Note on `easymomo.loyal.roofdatahub.com`**: At deployment time, `easymomo.loyal.roofdatahub.com` did not yet have an `A` DNS record pointing to `216.86.71.38`, so SSL was issued for `easym.wolfdatahub.xyz`. Once `easymomo.loyal.roofdatahub.com` resolves to `216.86.71.38`, you can add it to `/etc/nginx/sites-available/easymomo` (`server_name`) and run `certbot --nginx -d easym.wolfdatahub.xyz -d easymomo.loyal.roofdatahub.com`.

---

## One-Click Update (Copy & Paste)

Whenever you push new changes to `main` on GitHub, SSH into your VPS and paste this single command to pull, install dependencies, run Prisma migrations, rebuild, and zero-downtime restart PM2:

```bash
/opt/easymomo/update.sh
```

Or copy and paste the full one-liner directly from any terminal on the VPS:

```bash
cd /opt/easymomo && git pull origin main && cd /opt/easymomo/backend && npm ci && npx prisma generate && npx prisma migrate deploy && npm run build && pm2 restart easymomo-backend --update-env && pm2 status easymomo-backend
```

From your **Mac** (runs the update on the VPS in one command):

```bash
ssh root@216.86.71.38 "/opt/easymomo/update.sh"
```

---

## Useful PM2 & Service Commands (on the VPS)

- **Check app status**:
  ```bash
  pm2 status
  ```
- **View live logs**:
  ```bash
  pm2 logs easymomo-backend --lines 100
  ```
- **Restart backend**:
  ```bash
  pm2 restart easymomo-backend --update-env
  ```
- **Check Postgres**:
  ```bash
  systemctl status postgresql
  ```
- **Check Nginx**:
  ```bash
  nginx -t && systemctl status nginx
  ```

---

## Post-Setup Configuration Checklist

1. Log in to the Admin Panel at https://easym.wolfdatahub.xyz using the admin credentials.
2. Open **Settings** in the Admin Panel to configure your **Paystack Secret Key**, **Paystack Public Key**, and **Google Client ID** (stored in the `system_settings` table in PostgreSQL).
3. Verify `PAYSTACK_CALLBACK_URL` in **Settings** is set to `https://easym.wolfdatahub.xyz/api/subscriptions/callback`.
4. When ready to switch the Android app from Vercel to this VPS, update `API_BASE_URL` in `android/app/build.gradle.kts` to `https://easym.wolfdatahub.xyz/api/`.
