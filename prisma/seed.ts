import { PrismaClient, Role, CaseStatus, AppointmentType, AppointmentStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create super admin
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@buledoktor.dk' },
    update: {},
    create: {
      email: 'admin@buledoktor.dk',
      name: 'Super Admin',
      hashedPassword: await bcrypt.hash('Admin1234!', 12),
      role: Role.SUPER_ADMIN,
      gdprConsent: true,
      gdprConsentAt: new Date(),
    },
  })

  // Create workshop admin
  const workshopAdmin = await prisma.user.upsert({
    where: { email: 'vaerksted@buledoktor.dk' },
    update: {},
    create: {
      email: 'vaerksted@buledoktor.dk',
      name: 'Værkstedsleder',
      phone: '+45 70 20 30 40',
      hashedPassword: await bcrypt.hash('Vaerksted1234!', 12),
      role: Role.WORKSHOP_ADMIN,
      gdprConsent: true,
      gdprConsentAt: new Date(),
    },
  })

  // Create test customer
  const customer = await prisma.user.upsert({
    where: { email: 'kunde@test.dk' },
    update: {},
    create: {
      email: 'kunde@test.dk',
      name: 'Lars Hansen',
      phone: '+45 40 50 60 70',
      address: 'Testgade 1, 2100 København Ø',
      hashedPassword: await bcrypt.hash('Kunde1234!', 12),
      role: Role.CUSTOMER,
      gdprConsent: true,
      gdprConsentAt: new Date(),
    },
  })

  // Create workshops
  const workshop1 = await prisma.workshop.upsert({
    where: { id: 'workshop-copenhagen' },
    update: {},
    create: {
      id: 'workshop-copenhagen',
      name: 'Buledoktor København',
      address: 'Industrivej 12',
      city: 'København',
      zip: '2100',
      phone: '+45 70 10 20 30',
      email: 'kbh@buledoktor.dk',
      department: 'Øst',
      isActive: true,
    },
  })

  const workshop2 = await prisma.workshop.upsert({
    where: { id: 'workshop-aarhus' },
    update: {},
    create: {
      id: 'workshop-aarhus',
      name: 'Buledoktor Aarhus',
      address: 'Skovvej 8',
      city: 'Aarhus',
      zip: '8000',
      phone: '+45 86 10 20 30',
      email: 'aarhus@buledoktor.dk',
      department: 'Midt',
      isActive: true,
    },
  })

  const workshop3 = await prisma.workshop.upsert({
    where: { id: 'workshop-odense' },
    update: {},
    create: {
      id: 'workshop-odense',
      name: 'Buledoktor Odense',
      address: 'Havnegade 3',
      city: 'Odense',
      zip: '5000',
      phone: '+45 66 10 20 30',
      email: 'odense@buledoktor.dk',
      department: 'Syd',
      isActive: true,
    },
  })

  // Seed capacity for next 14 days
  const today = new Date()
  for (let i = 0; i < 14; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    date.setHours(0, 0, 0, 0)

    const dayOfWeek = date.getDay()
    if (dayOfWeek === 0 || dayOfWeek === 6) continue // Skip weekends

    for (const workshop of [workshop1, workshop2, workshop3]) {
      await prisma.workshopCapacity.upsert({
        where: { workshopId_date: { workshopId: workshop.id, date } },
        update: {},
        create: {
          workshopId: workshop.id,
          date,
          totalSlots: 8,
          availableSlots: Math.floor(Math.random() * 5) + 2,
        },
      })
    }
  }

  // Create a car for customer
  const car = await prisma.car.upsert({
    where: { id: 'car-test-001' },
    update: {},
    create: {
      id: 'car-test-001',
      licensePlate: 'AB12345',
      make: 'Toyota',
      model: 'Corolla',
      year: 2021,
      userId: customer.id,
    },
  })

  // Create a test case
  const testCase = await prisma.case.upsert({
    where: { caseNumber: 'BD-2024-001' },
    update: {},
    create: {
      caseNumber: 'BD-2024-001',
      userId: customer.id,
      workshopId: workshop1.id,
      carId: car.id,
      status: CaseStatus.IN_PROGRESS,
      description: 'Bulet venstre sideskærm efter parkeringsskade',
      insuranceCase: true,
      insuranceRef: 'TDC-20240115-448',
      estimatedReady: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      notes: 'Kunden er kontaktet. Dele er bestilt.',
    },
  })

  // Add status history
  await prisma.caseStatusHistory.createMany({
    skipDuplicates: true,
    data: [
      {
        caseId: testCase.id,
        status: CaseStatus.RECEIVED,
        note: 'Sag oprettet og modtaget',
        createdBy: superAdmin.id,
      },
      {
        caseId: testCase.id,
        status: CaseStatus.ASSESSED,
        note: 'Bilen er vurderet. Skadesomfang dokumenteret.',
        createdBy: workshopAdmin.id,
      },
      {
        caseId: testCase.id,
        status: CaseStatus.IN_PROGRESS,
        note: 'Reparation påbegyndt. Dele modtaget.',
        createdBy: workshopAdmin.id,
      },
    ],
  })

  // Create a quote
  await prisma.quote.create({
    data: {
      workshopId: null,
      department: null,
      title: 'Sommer-kampagne: Gratis klimacheck',
      description: 'Book din bil til bulefjernelse og få gratis klimatjek med',
      content: JSON.stringify({
        items: [
          { label: 'Bulefjernelse PDR', originalPrice: 0, discountedPrice: 0, note: 'Pris aftales individuelt' },
          { label: 'Klimacheck', originalPrice: 495, discountedPrice: 0, note: 'Gratis ved bulefjernelse' },
        ],
        terms: 'Tilbuddet gælder ved booking i perioden. Kan ikke kombineres med andre tilbud.',
      }),
      validFrom: new Date(),
      validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdBy: superAdmin.id,
    },
  })

  console.log('✅ Database seeded successfully')
  console.log('\nTest accounts:')
  console.log('  Super Admin: admin@buledoktor.dk / Admin1234!')
  console.log('  Værkstedsleder: vaerksted@buledoktor.dk / Vaerksted1234!')
  console.log('  Kunde: kunde@test.dk / Kunde1234!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
