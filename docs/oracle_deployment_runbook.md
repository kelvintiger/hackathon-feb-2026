# Knowl — Oracle Deployment Runbook

## Service Choice: OCI Compute VM (Always Free ARM)

**Why this is simplest:**
- One VM runs everything (Node.js app + PostgreSQL)
- Always Free tier: Ampere A1, up to 4 OCPUs + 24 GB RAM — more than enough
- Standard Linux environment — SSH in, install Node, run the app
- No Docker, no Kubernetes, no Oracle-specific APIs to learn
- Full control, easy to debug live

**Alternatives considered and rejected:**
| Service | Why Not |
|---------|---------|
| OCI Container Instances | Requires Docker build + OCI Container Registry setup |
| Oracle Functions | Serverless, not suited for full web app with persistent DB |
| Oracle APEX | Completely different paradigm, can't run Next.js |
| OCI App Engine | More config overhead than a simple VM |

---

## Prerequisites

1. **Oracle Cloud account** — sign up at cloud.oracle.com (free tier available)
2. **OCI CLI installed** (optional, can use web console instead)
3. **SSH key pair** — generate if you don't have one: `ssh-keygen -t ed25519 -f ~/.ssh/oci_knowl`
4. **Domain name** (optional) — can use raw IP for hackathon demo

---

## Step 1: Create the VM

### Via OCI Web Console

1. Log in to cloud.oracle.com
2. Go to **Compute → Instances → Create Instance**
3. Configure:
   - **Name:** `knowl-demo`
   - **Image:** Oracle Linux 9 (or Ubuntu 22.04 if available)
   - **Shape:** VM.Standard.A1.Flex (Ampere ARM)
     - OCPUs: 2
     - Memory: 12 GB
   - **Networking:**
     - Create new VCN or use default
     - Assign public IPv4 address: **Yes**
   - **SSH keys:** Upload your public key (`~/.ssh/oci_knowl.pub`)
4. Click **Create**
5. Note the **Public IP** once it's running

### Open Ports (Security List)

1. Go to **Networking → Virtual Cloud Networks → your VCN → Security Lists**
2. Add **Ingress Rules:**

| Source CIDR | Protocol | Dest Port | Description |
|-------------|----------|-----------|-------------|
| 0.0.0.0/0 | TCP | 80 | HTTP |
| 0.0.0.0/0 | TCP | 443 | HTTPS |
| 0.0.0.0/0 | TCP | 22 | SSH (already exists) |

3. Also open these ports in the **instance's firewall** (see Step 2)

---

## Step 2: Initial Server Setup

SSH into the VM:
```bash
ssh -i ~/.ssh/oci_knowl opc@<PUBLIC_IP>
# or ubuntu@<PUBLIC_IP> if using Ubuntu
```

### For Oracle Linux 9:
```bash
# Update system
sudo dnf update -y

# Install Node.js 20
sudo dnf module enable nodejs:20 -y
sudo dnf install nodejs -y
node -v  # Should show v20.x

# Install PostgreSQL 16
sudo dnf install -y https://download.postgresql.org/pub/repos/yum/reporpms/EL-9-aarch64/pgdg-redhat-repo-latest.noarch.rpm
sudo dnf install -y postgresql16-server postgresql16
sudo /usr/pgsql-16/bin/postgresql-16-setup initdb
sudo systemctl start postgresql-16
sudo systemctl enable postgresql-16

# Create database and user
sudo -u postgres psql -c "CREATE USER knowl WITH PASSWORD 'knowl_hack_2026';"
sudo -u postgres psql -c "CREATE DATABASE knowl OWNER knowl;"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE knowl TO knowl;"

# Configure PostgreSQL to accept local connections with password
sudo sed -i 's/ident/md5/g' /var/lib/pgsql/16/data/pg_hba.conf
sudo systemctl restart postgresql-16

# Install PM2 globally
sudo npm install -g pm2

# Install Caddy (reverse proxy with auto-HTTPS)
sudo dnf install -y 'dnf-command(copr)'
sudo dnf copr enable -y @caddy/caddy
sudo dnf install -y caddy

# Open firewall ports
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload

# Install git
sudo dnf install -y git
```

### For Ubuntu 22.04:
```bash
# Update
sudo apt update && sudo apt upgrade -y

# Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# PostgreSQL 16
sudo sh -c 'echo "deb http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" > /etc/apt/sources.list.d/pgdg.list'
wget --quiet -O - https://www.postgresql.org/media/keys/ACCC4CF8.asc | sudo apt-key add -
sudo apt update
sudo apt install -y postgresql-16

# Create database
sudo -u postgres psql -c "CREATE USER knowl WITH PASSWORD 'knowl_hack_2026';"
sudo -u postgres psql -c "CREATE DATABASE knowl OWNER knowl;"

# PM2
sudo npm install -g pm2

# Caddy
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install -y caddy

# Firewall
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 22
```

---

## Step 3: Clone and Build the App

```bash
# Clone repo
cd /home/opc  # or /home/ubuntu
git clone https://github.com/<your-org>/umich-ai-hackathon-2026.git knowl
cd knowl

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

Edit `.env`:
```bash
DATABASE_URL="postgresql://knowl:knowl_hack_2026@localhost:5432/knowl"
ANTHROPIC_API_KEY="sk-ant-your-key-here"
NEXT_PUBLIC_APP_URL="http://<PUBLIC_IP>"
NODE_ENV="production"
```

```bash
# Generate Prisma client and push schema
npx prisma generate
npx prisma db push

# Seed database with demo data
npx prisma db seed

# Build Next.js
npm run build
```

---

## Step 4: Configure Caddy (Reverse Proxy)

### Without a domain (IP only — fine for hackathon):
```bash
sudo tee /etc/caddy/Caddyfile << 'EOF'
:80 {
    reverse_proxy localhost:3000
}
EOF

sudo systemctl restart caddy
sudo systemctl enable caddy
```

### With a domain:
```bash
sudo tee /etc/caddy/Caddyfile << 'EOF'
knowl.yourdomain.com {
    reverse_proxy localhost:3000
}
EOF

sudo systemctl restart caddy
```
Caddy auto-provisions HTTPS via Let's Encrypt.

---

## Step 5: Start the App with PM2

```bash
cd /home/opc/knowl  # or /home/ubuntu/knowl

# Start the app
pm2 start npm --name knowl -- start

# Save PM2 process list (survives reboots)
pm2 save

# Set PM2 to start on boot
pm2 startup
# Run the command it outputs (starts with sudo)
```

---

## Step 6: Verify Deployment

```bash
# Check PM2 status
pm2 status

# Check logs
pm2 logs knowl --lines 50

# Test locally on the VM
curl http://localhost:3000

# Test from your machine
curl http://<PUBLIC_IP>
# Open in browser: http://<PUBLIC_IP>
```

**Checklist:**
- [ ] Homepage loads at public IP
- [ ] Can switch roles (tester/learner)
- [ ] Seed data visible in tester review queue
- [ ] AI coach responds (Claude API working)
- [ ] Can save a draft and see it persist

---

## Deploy Script (for updates)

Save as `scripts/deploy.sh` in the repo:

```bash
#!/bin/bash
set -e

APP_DIR="/home/opc/knowl"  # Change if using ubuntu
BRANCH="main"

echo "=== Deploying Knowl ==="

cd $APP_DIR

# Pull latest code
git fetch origin
git reset --hard origin/$BRANCH

# Install dependencies (in case package.json changed)
npm install --production=false

# Generate Prisma client and apply migrations
npx prisma generate
npx prisma db push

# Build
npm run build

# Restart app
pm2 restart knowl

echo "=== Deploy complete ==="
pm2 status
```

To deploy from your local machine:
```bash
# Push your changes
git push origin main

# SSH into Oracle and run deploy
ssh -i ~/.ssh/oci_knowl opc@<PUBLIC_IP> "cd /home/opc/knowl && bash scripts/deploy.sh"
```

---

## Setting Environment Variables

On the Oracle VM:
```bash
# Edit .env file
nano /home/opc/knowl/.env

# After editing, restart app
pm2 restart knowl
```

Or set system-level env vars:
```bash
# Add to ~/.bashrc
export ANTHROPIC_API_KEY="sk-ant-..."

# Restart PM2 with env
pm2 restart knowl --update-env
```

---

## Rollback Plan

If a deploy breaks the app:

```bash
# Check what went wrong
pm2 logs knowl --lines 100

# Option 1: Revert to previous commit
cd /home/opc/knowl
git log --oneline -5           # Find the last good commit
git reset --hard <commit-hash>
npm install
npm run build
pm2 restart knowl

# Option 2: Revert database changes
npx prisma db push --force-reset  # WARNING: deletes all data
npx prisma db seed                # Re-seed

# Option 3: Full rebuild
pm2 stop knowl
rm -rf .next node_modules
npm install
npm run build
pm2 start knowl
```

---

## Common Errors and Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `ECONNREFUSED :5432` | PostgreSQL not running | `sudo systemctl start postgresql-16` |
| `EACCES :80` | Port 80 blocked by firewall | `sudo firewall-cmd --permanent --add-service=http && sudo firewall-cmd --reload` |
| `Cannot find module '@prisma/client'` | Prisma not generated | `npx prisma generate` |
| `ERR_MODULE_NOT_FOUND` | Missing deps | `npm install` |
| PM2 shows `errored` | App crash, check logs | `pm2 logs knowl --lines 100` |
| Site loads but no data | DB not seeded | `npx prisma db seed` |
| AI coach not responding | Missing API key | Check `.env` has `ANTHROPIC_API_KEY` |
| 502 Bad Gateway | Caddy can't reach app | `pm2 status` — is app running? |
| Out of disk space | Build artifacts | `rm -rf .next && npm run build` |
| SSH timeout | Security list missing | Add port 22 ingress rule in OCI console |
| Can't connect to public IP | VCN security list | Add port 80/443 ingress rules |
| `prisma db push` fails on Postgres | Wrong DATABASE_URL | Ensure postgres URL format and credentials match |
