# Buledoktor Kundeportal – Deployment Guide

## Teknisk stack
- **Framework:** Next.js 14 (App Router)
- **Database:** Prisma ORM + SQLite (dev) / PostgreSQL (prod)
- **Auth:** NextAuth.js med JWT-sessions
- **AI:** Anthropic Claude API (claude-sonnet-4-6)
- **Styling:** Tailwind CSS

## Hurtig start (lokal udvikling)

### 1. Installer afhængigheder
```bash
npm install
```

### 2. Konfigurer miljøvariable
```bash
cp .env.example .env
# Rediger .env med dine værdier
```

**Påkrævede variabler:**
- `DATABASE_URL` – SQLite: `file:./dev.db` | PostgreSQL: `postgresql://...`
- `NEXTAUTH_SECRET` – Min. 32 tegn tilfældig streng (brug: `openssl rand -base64 32`)
- `NEXTAUTH_URL` – URL til applikationen (fx `http://localhost:3000`)
- `ANTHROPIC_API_KEY` – API-nøgle fra console.anthropic.com

### 3. Opret database
```bash
npm run db:push       # Opret/migrer database
npm run db:seed       # Tilføj testdata
```

### 4. Start udviklingsserver
```bash
npm run dev
# Åbn http://localhost:3000
```

### Testkonti (efter seeding):
| Rolle | Email | Adgangskode |
|-------|-------|-------------|
| Super Admin | admin@buledoktor.dk | Admin1234! |
| Værkstedsleder | vaerksted@buledoktor.dk | Vaerksted1234! |
| Testkunde | kunde@test.dk | Kunde1234! |

## Produktion

### Database
Skift til PostgreSQL i `.env`:
```
DATABASE_URL="postgresql://user:password@host:5432/buledoktor"
```

Opdater `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Kør migration:
```bash
npx prisma migrate deploy
```

### Build
```bash
npm run build
npm start
```

### Anbefalede hosting-platforme
- **Vercel** (nemmest – Next.js native)
- **Railway** (PostgreSQL + Node.js)
- **Docker** (se nedenfor)

### Docker (valgfrit)
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## GDPR & AI Act compliance

### Checkliste
- ✅ Eksplicit samtykke ved registrering
- ✅ Separat samtykke til AI-chatbot (ChatSession.aiConsent)
- ✅ Ret til indsigt (GET /api/gdpr)
- ✅ Ret til sletning (DELETE /api/gdpr)
- ✅ AI-system transparens (EU AI Act Art. 13)
- ✅ AI identificerer sig altid som AI
- ✅ Menneskelig tilsigtskontrol over AI
- ✅ Revisionslog for alle handlinger
- ✅ Adgangskontrol (rolle-baseret)
- ✅ Krypterede adgangskoder (bcrypt)
- ✅ JWT-sessions med 8-timers udløb

### Regelmæssige opgaver
- Slet chat-historik ældre end 1 år (cron job)
- Slet revisionslog ældre end 3 år
- Gennemgå åbne GDPR-anmodninger ugentligt
- Opdater privatlivspolitik ved ændringer

## Arkitektur

```
/app
├── (auth)/          # Login & registrering
├── kunde/           # Kundeportal (CUSTOMER rolle)
│   ├── page.tsx     # Dashboard
│   ├── sager/       # Sagsoversigt & detaljer
│   ├── bestil/      # Book tid (3-trins wizard)
│   ├── bil-status/  # Realtids status tracker
│   ├── tilbud/      # Aktuelle tilbud/kampagner
│   ├── chat/        # AI-assistent (med AI Act samtykke)
│   └── gdpr/        # Datahåndtering
├── admin/           # Adminportal (ADMIN+ rolle)
│   ├── page.tsx     # Dashboard med KPI'er
│   ├── bestillinger/# Sagsstyring + telefon-booking
│   ├── kapacitet/   # Kapacitetsstyring pr. dag
│   ├── tilbud/      # Opret/rediger kampagner
│   ├── brugere/     # Bruger- og rollestyring
│   └── log/         # Revisionslog med filtrering
└── api/             # REST API endpoints
```
