# It Did Not Happen Overnight

**Erosion of Indian Democracy** — A citation-first public archive documenting institutional stress, democratic pressure points, rights violations, and constitutional-governance events in India from 1947 to the present.

## Stack
- Next.js 14 · TypeScript · PostgreSQL · PM2 · Nginx · Certbot

## Deploy (fresh Ubuntu 24.04 server)
```bash
git clone https://github.com/YOUR_USERNAME/itdnho.git
cd itdnho
# Edit deploy.sh: set DOMAIN, ADMIN_EMAIL, REPO_URL
chmod +x deploy.sh && ./deploy.sh
```

## Local development
```bash
cp .env.example .env.local
# Fill in DATABASE_URL and other vars
npm install && npm run dev
```

## Records
164 verified records spanning 1947–2026. Every year covered.

## License
Records and data: CC BY 4.0 · Code: MIT
