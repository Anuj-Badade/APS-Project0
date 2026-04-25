# Deployment Guide

## Quick Deploy Options

### Option 1: Vercel (Recommended - Free)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Or connect your GitHub repo at https://vercel.com

### Option 2: Railway

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Deploy
railway up
```

### Option 3: Render

1. Push code to GitHub
2. Go to https://render.com
3. Connect repo, select Node.js
4. Build command: `npm run build`
5. Start command: `npm run start`

### Option 4: Fly.io

```bash
# Install Fly CLI
curl -L https://fly.io/install.sh | sh

# Launch
fly launch
fly deploy
```

---

## Database Options

### For Production:

1. **Supabase** (PostgreSQL) - https://supabase.com
2. **Neon** (Serverless PostgreSQL) - https://neon.tech
3. **Railway PostgreSQL** - Included with Railway deployment
4. **Aiven** (Free tier) - https://aiven.io

### Update .env for Production:

```env
# Replace SQLite with PostgreSQL
DATABASE_URL="postgresql://user:password@host:5432/dbname"

# Optional: Add NEXTAUTH_SECRET
NEXTAUTH_SECRET="your-secret-key"
```

---

## Required Changes for Production

1. **Update Prisma schema:**
```prisma
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. **Generate Prisma Client:**
```bash
npx prisma generate
```

3. **Push schema to production DB:**
```bash
DATABASE_URL="postgresql://..." npx prisma db push
```

4. **Seed production data:**
```bash
DATABASE_URL="postgresql://..." npx tsx src/server/db/seed.ts
```

---

## Docker Deploy (Optional)

```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start"]
```

```bash
# Build & Run
docker build -t restaurant-app .
docker run -p 3000:3000 restaurant-app
```

---

## Checklist Before Deploy

- [ ] Push code to GitHub
- [ ] Set up PostgreSQL database
- [ ] Update DATABASE_URL in environment
- [ ] Run prisma db push
- [ ] Seed database
- [ ] Test on production URL