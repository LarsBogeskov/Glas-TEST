# GlasBooking - Rudemontering Booking System

Booking- og driftsstyringssystem til rudemontering og reparation.

## Tech Stack

- **Next.js 14** (App Router) + TypeScript
- **Prisma** ORM + PostgreSQL
- **NextAuth.js** (rollebaseret auth)
- **shadcn/ui** + Tailwind CSS

## Kom i gang

```bash
# 1. Installer dependencies
npm install

# 2. Kopier environment fil
cp .env.example .env
# Rediger .env med din database URL

# 3. Push database schema
npx prisma db push

# 4. Seed database med testdata
npm run db:seed

# 5. Start udviklingsserver
npm run dev
```

## Login (testdata)

| Rolle   | Email                    | Adgangskode |
|---------|--------------------------|-------------|
| Admin   | admin@glasbooking.dk     | admin123    |
| Leder   | leder@glasbooking.dk     | leder123    |
| Montor  | lars@glasbooking.dk      | montor123   |
| Montor  | mads@glasbooking.dk      | montor123   |
| Kunde   | jens@autovaerk.dk        | kunde123    |
| Kunde   | anne@bilservice.dk       | kunde123    |
| Kunde   | thomas@bilglas.dk        | kunde123    |

## Funktioner

### Kundebooking
- Multi-step booking flow (rudeskift / stenslagsreparation)
- Valg af rudetype, levering, tidspunkt
- Kapacitetsberegning baseret paa montorer og omraader

### Admin
- Bruger-, omraade-, produkt- og medarbejderstyring
- Vagtplan per omraade
- Auto-frigivelse af ubrugte tider

### Leder
- Rutevisning og planlaeging per montor
- Rudebestilling (AGC, Pilkington, fritekst)
- Fravaersregistrering
- Statistik (omsaetning, koersel, transporttid)

### Montor (Mobile-first)
- Dagens og morgendagens rute
- Marker opgave faerdig
- Tilfoej ekstra ydelser
- Send SMS til kunde (placeholder)
