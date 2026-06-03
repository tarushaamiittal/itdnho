#!/bin/bash
# ═══════════════════════════════════════════════════════════════════════════
# ITDNHO — Complete Server Deployment Script
# It Did Not Happen Overnight · Erosion of Indian Democracy
#
# Run as root on a fresh Ubuntu 24.04 server:
#   curl -sL https://raw.githubusercontent.com/YOUR_REPO/main/deploy.sh | bash
#
# Or paste this file and run: chmod +x deploy.sh && ./deploy.sh
# ═══════════════════════════════════════════════════════════════════════════

set -e  # Exit on any error
set -o pipefail

# ── CONFIG — edit these before running ─────────────────────────────────────
DOMAIN="itdnho.in"                          # Your domain
ADMIN_EMAIL="your@email.com"               # For SSL cert + admin account
DB_NAME="itdnho"
DB_USER="itdnho_user"
DB_PASS="$(openssl rand -hex 24)"          # Auto-generated strong password
APP_DIR="/var/www/itdnho"
NODE_VERSION="20"
REPO_URL="https://github.com/YOUR_USERNAME/itdnho.git"  # Your GitHub repo

# Colours
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log()  { echo -e "${GREEN}[ITDNHO]${NC} $1"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
err()  { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }
step() { echo -e "\n${BLUE}══════════════════════════════════════${NC}"; echo -e "${BLUE}  $1${NC}"; echo -e "${BLUE}══════════════════════════════════════${NC}"; }

# ── STEP 1: System update ───────────────────────────────────────────────────
step "1/12 · System update"
apt-get update -qq
apt-get upgrade -y -qq
apt-get install -y -qq \
  curl wget git build-essential \
  nginx certbot python3-certbot-nginx \
  postgresql postgresql-contrib \
  ufw fail2ban \
  htop unzip

log "System packages installed"

# ── STEP 2: Firewall ────────────────────────────────────────────────────────
step "2/12 · Firewall setup"
ufw --force reset
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow 'Nginx Full'
ufw --force enable
log "UFW firewall configured"

# ── STEP 3: Fail2ban ────────────────────────────────────────────────────────
step "3/12 · Fail2ban (brute-force protection)"
systemctl enable fail2ban
systemctl start fail2ban
log "Fail2ban active"

# ── STEP 4: Node.js ─────────────────────────────────────────────────────────
step "4/12 · Node.js ${NODE_VERSION}"
curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash -
apt-get install -y nodejs
npm install -g pm2
log "Node $(node --version) + PM2 installed"

# ── STEP 5: PostgreSQL ──────────────────────────────────────────────────────
step "5/12 · PostgreSQL database setup"
systemctl enable postgresql
systemctl start postgresql

# Create database and user
sudo -u postgres psql <<SQL
CREATE DATABASE ${DB_NAME};
CREATE USER ${DB_USER} WITH ENCRYPTED PASSWORD '${DB_PASS}';
GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER};
ALTER DATABASE ${DB_NAME} OWNER TO ${DB_USER};
\c ${DB_NAME}
GRANT ALL ON SCHEMA public TO ${DB_USER};
SQL

# Save credentials
echo "DB_NAME=${DB_NAME}" >> /root/itdnho_credentials.txt
echo "DB_USER=${DB_USER}" >> /root/itdnho_credentials.txt
echo "DB_PASS=${DB_PASS}" >> /root/itdnho_credentials.txt
chmod 600 /root/itdnho_credentials.txt

log "PostgreSQL database '${DB_NAME}' created"
log "Credentials saved to /root/itdnho_credentials.txt"

# ── STEP 6: Database schema ──────────────────────────────────────────────────
step "6/12 · Database schema + seed data"
sudo -u postgres psql -d ${DB_NAME} <<'SCHEMA'

-- Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- is_admin function (JWT-based, compatible with NextAuth)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT coalesce(current_setting('app.is_admin', true)::boolean, false);
$$;

-- Records table (published archive)
CREATE TABLE IF NOT EXISTS public.records (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date_start    date NOT NULL,
  date_end      date NULL,
  title         text NOT NULL,
  what_happened text NOT NULL,
  why_it_matters text NOT NULL,
  preamble_tags  text[] NOT NULL DEFAULT '{}',
  institution_tags text[] NOT NULL DEFAULT '{}',
  category_tags  text[] NOT NULL DEFAULT '{}',
  severity       int NOT NULL DEFAULT 3 CHECK (severity BETWEEN 1 AND 5),
  size           text NOT NULL DEFAULT 'major' CHECK (size IN ('major', 'minor')),
  sources        jsonb NOT NULL DEFAULT '[]',
  confidence     text NOT NULL DEFAULT 'High' CHECK (confidence IN ('High', 'Medium', 'Developing')),
  status         text NOT NULL DEFAULT 'Published' CHECK (status IN ('Published', 'Updated', 'Retracted')),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

-- Submissions table (moderation queue)
CREATE TABLE IF NOT EXISTS public.submissions (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposed_date         date NULL,
  proposed_title        text NOT NULL,
  proposed_summary      text NOT NULL,
  source_urls           text[] NOT NULL DEFAULT '{}',
  attachment_urls       text[] NOT NULL DEFAULT '{}',
  submitter_email       text NULL,
  ingest_type           text NOT NULL DEFAULT 'human' CHECK (ingest_type IN ('human', 'auto')),
  ingest_source_type    text NULL,
  ingest_source_name    text NULL,
  ingest_source_party   text NULL,
  claude_draft          jsonb NULL,
  status                text NOT NULL DEFAULT 'Submitted' CHECK (
    status IN ('Submitted','Triage','Intelligence','NeedsEvidence','FactChecking','Approved','Rejected','Duplicate','Published')
  ),
  reviewer_notes        text NULL,
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now()
);

-- Ingest run logs
CREATE TABLE IF NOT EXISTS public.ingest_runs (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_type        text NOT NULL CHECK (run_type IN ('ingest', 'draft', 'x-monitor', 'intelligence')),
  started_at      timestamptz NOT NULL DEFAULT now(),
  completed_at    timestamptz NULL,
  items_processed int NULL,
  items_approved  int NULL,
  items_rejected  int NULL,
  errors          int NULL,
  notes           text NULL
);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

DROP TRIGGER IF EXISTS records_set_updated_at ON public.records;
CREATE TRIGGER records_set_updated_at
  BEFORE UPDATE ON public.records
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS submissions_set_updated_at ON public.submissions;
CREATE TRIGGER submissions_set_updated_at
  BEFORE UPDATE ON public.submissions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Indexes for performance
CREATE INDEX IF NOT EXISTS records_date_idx ON public.records (date_start DESC);
CREATE INDEX IF NOT EXISTS records_category_idx ON public.records USING gin(category_tags);
CREATE INDEX IF NOT EXISTS records_institution_idx ON public.records USING gin(institution_tags);
CREATE INDEX IF NOT EXISTS records_severity_idx ON public.records (severity);
CREATE INDEX IF NOT EXISTS submissions_status_idx ON public.submissions (status);
CREATE INDEX IF NOT EXISTS submissions_created_idx ON public.submissions (created_at DESC);

SCHEMA

log "Schema created"

# ── STEP 7: Clone and configure app ─────────────────────────────────────────
step "7/12 · Application setup"

mkdir -p ${APP_DIR}
cd ${APP_DIR}

# If repo exists, pull; otherwise clone
if [ -d ".git" ]; then
  git pull origin main
else
  git clone ${REPO_URL} .
fi

# Generate secrets
CRON_SECRET=$(openssl rand -hex 32)
NEXTAUTH_SECRET=$(openssl rand -hex 32)

# Write environment file
DATABASE_URL="postgresql://${DB_USER}:${DB_PASS}@localhost:5432/${DB_NAME}"

cat > ${APP_DIR}/.env.local <<ENV
# ── Database ──────────────────────────────────────────────────────────────
DATABASE_URL=${DATABASE_URL}

# ── App ───────────────────────────────────────────────────────────────────
NEXT_PUBLIC_SITE_URL=https://${DOMAIN}
NEXTAUTH_URL=https://${DOMAIN}
NEXTAUTH_SECRET=${NEXTAUTH_SECRET}

# ── Security ──────────────────────────────────────────────────────────────
CRON_SECRET=${CRON_SECRET}

# ── Admin ─────────────────────────────────────────────────────────────────
ADMIN_EMAIL=${ADMIN_EMAIL}

# ── Anthropic (Claude drafting pipeline) ──────────────────────────────────
# Set this after deployment:
# ANTHROPIC_API_KEY=sk-ant-...

# ── X/Twitter monitoring (optional) ───────────────────────────────────────
# Set this after deployment:
# TWITTER_API_IO_KEY=your-key

# ── Storage ───────────────────────────────────────────────────────────────
UPLOAD_DIR=${APP_DIR}/uploads
ENV

chmod 600 ${APP_DIR}/.env.local

# Save all credentials
cat >> /root/itdnho_credentials.txt <<CREDS
CRON_SECRET=${CRON_SECRET}
NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
DATABASE_URL=${DATABASE_URL}
CREDS

log "Environment file written"

# Install dependencies and build
npm ci --production=false
npm run build

log "App built successfully"

# ── STEP 8: PM2 process manager ─────────────────────────────────────────────
step "8/12 · PM2 process setup"

pm2 delete itdnho 2>/dev/null || true
pm2 start npm --name itdnho -- start
pm2 save
pm2 startup systemd -u root --hp /root | tail -1 | bash

log "App running on PM2"
pm2 status

# ── STEP 9: Nginx reverse proxy ──────────────────────────────────────────────
step "9/12 · Nginx configuration"

cat > /etc/nginx/sites-available/itdnho <<NGINX
server {
    listen 80;
    server_name ${DOMAIN} www.${DOMAIN};

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Rate limiting for API routes
    limit_req_zone \$binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone \$binary_remote_addr zone=submit:10m rate=2r/m;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 30s;
    }

    # Rate limit submit endpoint
    location /api/submit {
        limit_req zone=submit burst=5 nodelay;
        proxy_pass http://localhost:3000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
    }

    # Block direct cron access from outside
    location /api/ingest {
        deny all;
    }
    location /api/draft {
        deny all;
    }
    location /api/x-monitor {
        deny all;
    }

    # Static files with caching
    location /_next/static/ {
        proxy_pass http://localhost:3000;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    # Gzip
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
}
NGINX

ln -sf /etc/nginx/sites-available/itdnho /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

log "Nginx configured"

# ── STEP 10: SSL certificate ─────────────────────────────────────────────────
step "10/12 · SSL certificate (Let's Encrypt)"

certbot --nginx \
  -d ${DOMAIN} \
  -d www.${DOMAIN} \
  --non-interactive \
  --agree-tos \
  --email ${ADMIN_EMAIL} \
  --redirect

log "SSL certificate issued"

# ── STEP 11: Cron jobs ───────────────────────────────────────────────────────
step "11/12 · Cron jobs"

CRON_CMD_INGEST="curl -s -X POST https://${DOMAIN}/api/ingest -H 'x-cron-secret: ${CRON_SECRET}' >> /var/log/itdnho-ingest.log 2>&1"
CRON_CMD_DRAFT="curl -s -X POST https://${DOMAIN}/api/draft -H 'x-cron-secret: ${CRON_SECRET}' >> /var/log/itdnho-draft.log 2>&1"
CRON_CMD_INTEL="curl -s -X POST https://${DOMAIN}/api/ingest-intelligence -H 'x-cron-secret: ${CRON_SECRET}' >> /var/log/itdnho-intel.log 2>&1"
CRON_CMD_X="curl -s -X POST https://${DOMAIN}/api/x-monitor -H 'x-cron-secret: ${CRON_SECRET}' >> /var/log/itdnho-x.log 2>&1"

(crontab -l 2>/dev/null; echo "0 */4 * * * ${CRON_CMD_INGEST}") | crontab -
(crontab -l 2>/dev/null; echo "30 */4 * * * ${CRON_CMD_DRAFT}") | crontab -
(crontab -l 2>/dev/null; echo "0 */12 * * * ${CRON_CMD_INTEL}") | crontab -
(crontab -l 2>/dev/null; echo "0 * * * * ${CRON_CMD_X}") | crontab -

# Weekly DB backup
BACKUP_CMD="pg_dump ${DATABASE_URL} --no-owner | gzip > /root/backups/itdnho_\$(date +%Y%m%d_%H%M%S).sql.gz"
(crontab -l 2>/dev/null; echo "0 2 * * 0 ${BACKUP_CMD}") | crontab -

mkdir -p /root/backups
log "Cron jobs configured"

# ── STEP 12: Seed data ───────────────────────────────────────────────────────
step "12/12 · Seeding 112 records"

# Copy seed SQL if present
if [ -f "${APP_DIR}/docs/seed_112_records.sql" ]; then
  sudo -u postgres psql -d ${DB_NAME} < ${APP_DIR}/docs/seed_112_records.sql
  log "112 records seeded"
else
  warn "Seed SQL not found at docs/seed_112_records.sql — run manually after deployment"
fi

# ── DONE ─────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}═══════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  ITDNHO DEPLOYED SUCCESSFULLY${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════${NC}"
echo ""
echo -e "  🌐 Site:     https://${DOMAIN}"
echo -e "  🔑 Creds:    /root/itdnho_credentials.txt"
echo -e "  📋 Logs:     /var/log/itdnho-*.log"
echo -e "  🔄 PM2:      pm2 status / pm2 logs itdnho"
echo ""
echo -e "${YELLOW}  Next steps:${NC}"
echo -e "  1. Add ANTHROPIC_API_KEY to ${APP_DIR}/.env.local"
echo -e "  2. Add TWITTER_API_IO_KEY to ${APP_DIR}/.env.local"
echo -e "  3. Run: pm2 restart itdnho"
echo -e "  4. Create admin user in the database"
echo -e "  5. Point ${DOMAIN} DNS to this server IP"
echo ""
echo -e "  ${YELLOW}Admin DB setup:${NC}"
echo -e "  sudo -u postgres psql -d ${DB_NAME}"
echo -e "  INSERT INTO admins (email, password_hash) VALUES ('${ADMIN_EMAIL}', crypt('YOURPASSWORD', gen_salt('bf')));"
echo ""
