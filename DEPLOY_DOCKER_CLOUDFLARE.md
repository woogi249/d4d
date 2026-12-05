# Docker + Cloudflare Tunnel Frontend Deployment Guide

This guide explains how to deploy the frontend on another computer using Docker and Cloudflare Tunnel.

It intentionally avoids personal values. Replace every `<PLACEHOLDER>` value with your own repository, domain, and tunnel information.

## 1. Requirements

- Git
- Node.js 22 or newer
- Docker Desktop or Docker Engine with Docker Compose
- Cloudflare account with a domain already added to Cloudflare DNS
- `cloudflared` installed and authenticated with `cloudflared login`

Do not commit Cloudflare credentials, tunnel tokens, `.env` files, or generated credential JSON files.

## 2. Clone And Build Locally

```bash
git clone <REPO_URL> app-deploy
cd app-deploy/uidesign_nikke/D4D_handoff/D4D_handoff/frontend

npm ci
npm run build
```

If the build fails, fix the frontend build before continuing. Docker deployment should not be used to hide a broken local build.

## 3. Enable Next.js Standalone Output

In `next.config.ts`, make sure `output: 'standalone'` is enabled:

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'standalone',
};

export default nextConfig;
```

This makes Docker runtime smaller because Next.js traces only the files needed to run `server.js`.

## 4. Add Docker Files

Create `Dockerfile` in the frontend directory:

```dockerfile
# syntax=docker/dockerfile:1

FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app

ARG NEXT_PUBLIC_API_BASE=/__demo_api_disabled__
ENV NEXT_PUBLIC_API_BASE=$NEXT_PUBLIC_API_BASE
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup -S nodejs && adduser -S nextjs -G nodejs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
```

Create `.dockerignore`:

```gitignore
node_modules
.next
out
build

.env
.env.*
!.env.example

npm-debug.log*
yarn-debug.log*
yarn-error.log*

.git
.gitignore
Dockerfile
docker-compose.yml
.dockerignore

.DS_Store
Thumbs.db
```

## 5. Create A Cloudflare Tunnel

Create a named tunnel:

```bash
cloudflared tunnel create <TUNNEL_NAME>
```

The command prints a tunnel ID and creates a credentials file under your user profile, usually:

```text
~/.cloudflared/<TUNNEL_ID>.json
```

Copy that credentials file into a local, untracked project folder:

```bash
mkdir -p .cloudflared
cp ~/.cloudflared/<TUNNEL_ID>.json .cloudflared/credentials.json
```

Add this to `.gitignore` if it is not already ignored:

```gitignore
.cloudflared/
.env
.env.*
```

Route the public hostname to the tunnel:

```bash
cloudflared tunnel route dns <TUNNEL_ID> <APP_HOSTNAME>
```

Optional: if you want a typo, old, or alternate hostname to redirect to the main hostname, also route it:

```bash
cloudflared tunnel route dns <TUNNEL_ID> <REDIRECT_HOSTNAME>
```

Example placeholder meanings:

- `<APP_HOSTNAME>`: the canonical app domain, such as `app.example.com`
- `<REDIRECT_HOSTNAME>`: an optional alternate domain, such as `old-app.example.com`

## 6. Add Cloudflare Ingress Config

Create `cloudflared.yml`:

```yaml
tunnel: <TUNNEL_ID>
credentials-file: /etc/cloudflared/credentials.json

ingress:
  - hostname: <REDIRECT_HOSTNAME>
    service: http://redirect:80
  - hostname: <APP_HOSTNAME>
    service: http://web:3000
  - service: http_status:404
```

If you do not need a redirect hostname, remove the first ingress rule and remove the `redirect` service from `docker-compose.yml`.

Create `redirect.conf` only if using `<REDIRECT_HOSTNAME>`:

```nginx
server {
  listen 80;
  server_name _;

  return 307 https://<APP_HOSTNAME>$request_uri;
}
```

Use `307` instead of `301` while testing. Browsers cache `301` aggressively, which makes mistakes harder to undo.

## 7. Add Docker Compose

Create `docker-compose.yml`:

```yaml
name: frontend-app

services:
  web:
    build:
      context: .
      args:
        NEXT_PUBLIC_API_BASE: ${NEXT_PUBLIC_API_BASE:-/__demo_api_disabled__}
    image: frontend-app-web:latest
    container_name: frontend-app-web
    restart: unless-stopped
    ports:
      - "127.0.0.1:3100:3000"
    environment:
      NODE_ENV: production
      PORT: "3000"
      HOSTNAME: "0.0.0.0"
    healthcheck:
      test: ["CMD-SHELL", "wget -qO- http://127.0.0.1:3000/ >/dev/null 2>&1 || exit 1"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 20s

  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: frontend-app-tunnel
    restart: unless-stopped
    command: tunnel --config /etc/cloudflared/config.yml --no-autoupdate run
    volumes:
      - ./cloudflared.yml:/etc/cloudflared/config.yml:ro
      - ./.cloudflared/credentials.json:/etc/cloudflared/credentials.json:ro
    depends_on:
      web:
        condition: service_healthy
      redirect:
        condition: service_started

  redirect:
    image: nginx:alpine
    container_name: frontend-app-redirect
    restart: unless-stopped
    volumes:
      - ./redirect.conf:/etc/nginx/conf.d/default.conf:ro
```

If not using redirect, remove this block:

```yaml
      redirect:
        condition: service_started
```

And remove the full `redirect:` service.

## 8. Start The Deployment

```bash
docker compose up -d --build
```

Check container status:

```bash
docker ps
docker logs --tail 100 frontend-app-web
docker logs --tail 100 frontend-app-tunnel
```

Expected state:

- `frontend-app-web` is healthy
- `frontend-app-tunnel` is up
- optional `frontend-app-redirect` is up

## 9. Verify From The Host Computer

Local origin:

```bash
curl -I http://127.0.0.1:3100/
```

Public hostname:

```bash
curl -I -L https://<APP_HOSTNAME>/
```

Optional redirect hostname:

```bash
curl -I https://<REDIRECT_HOSTNAME>/
curl -I -L https://<REDIRECT_HOSTNAME>/
```

Expected redirect behavior:

```text
https://<REDIRECT_HOSTNAME>/       -> 307 Location: https://<APP_HOSTNAME>/
https://<APP_HOSTNAME>/            -> 200
```

## 10. Verify DNS From Outside

Use public resolvers:

```bash
nslookup <APP_HOSTNAME> 1.1.1.1
nslookup <APP_HOSTNAME> 8.8.8.8
curl -I -L https://<APP_HOSTNAME>/
```

If `1.1.1.1` and `8.8.8.8` resolve correctly but one network still says `NXDOMAIN`, that network's router or ISP DNS has stale negative cache. The app and Cloudflare tunnel cannot redirect traffic that never reaches DNS resolution.

Workarounds for that network:

- wait for DNS cache to expire
- reboot the router
- change that network DNS to a public resolver such as `1.1.1.1` or `8.8.8.8`
- share a previously working hostname as a temporary fallback

## 11. Update To A New Git Commit

```bash
git pull
cd uidesign_nikke/D4D_handoff/D4D_handoff/frontend
npm ci
npm run build
docker compose up -d --build
```

Verify again:

```bash
curl -I -L https://<APP_HOSTNAME>/
docker ps
```

## 12. Stop Or Remove The Deployment

Stop containers but keep images:

```bash
docker compose down
```

Delete the tunnel DNS route from Cloudflare Dashboard if the hostname should no longer be public.

## Troubleshooting

### `curl: Could not resolve host`

DNS failed before the request reached Cloudflare or Docker.

Check:

```bash
nslookup <APP_HOSTNAME>
nslookup <APP_HOSTNAME> 1.1.1.1
nslookup <APP_HOSTNAME> 8.8.8.8
```

If only the default DNS fails, the local router or ISP DNS cache is stale.

### Cloudflare 502, 522, or 523

Cloudflare reached the tunnel route but the origin is not responding.

Check:

```bash
docker ps
docker logs --tail 100 frontend-app-web
docker logs --tail 100 frontend-app-tunnel
curl -I http://127.0.0.1:3100/
```

### Public hostname serves the wrong app

Check the `cloudflared.yml` ingress order. Cloudflare matches top to bottom. Put specific hostnames before the final `http_status:404` fallback.

### Redirect does not happen

Check that:

- `<REDIRECT_HOSTNAME>` has a Cloudflare DNS route to the tunnel
- `cloudflared.yml` routes `<REDIRECT_HOSTNAME>` to `http://redirect:80`
- `redirect.conf` points to the correct `<APP_HOSTNAME>`
- the redirect container is running

```bash
docker ps
docker logs --tail 100 frontend-app-redirect
curl -I https://<REDIRECT_HOSTNAME>/
```

