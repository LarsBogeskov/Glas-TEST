import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create areas
  const [area1, area2, area3] = await Promise.all([
    prisma.area.create({
      data: { name: "København", description: "København og omegn", releaseDaysBefore: 3 },
    }),
    prisma.area.create({
      data: { name: "Nordsjælland", description: "Nordsjælland", releaseDaysBefore: 5 },
    }),
    prisma.area.create({
      data: { name: "Sjælland Syd", description: "Sydlige Sjælland", releaseDaysBefore: 3 },
    }),
  ]);

  console.log("Areas created");

  // Create products
  await Promise.all([
    prisma.product.create({
      data: { name: "Forrude", type: "GLASS", durationMinutes: 90, price: 3500 },
    }),
    prisma.product.create({
      data: { name: "Bagrude", type: "GLASS", durationMinutes: 60, price: 2800 },
    }),
    prisma.product.create({
      data: { name: "Siderude", type: "GLASS", durationMinutes: 45, price: 1800 },
    }),
    prisma.product.create({
      data: { name: "Montering", type: "MOUNTING", durationMinutes: 60, price: 1200 },
    }),
    prisma.product.create({
      data: { name: "Stenslagsreparation", type: "REPAIR", durationMinutes: 30, price: 800 },
    }),
    prisma.product.create({
      data: { name: "Sensortape", type: "ACCESSORY", durationMinutes: 10, price: 350 },
    }),
    prisma.product.create({
      data: { name: "Lim", type: "ACCESSORY", durationMinutes: 5, price: 150 },
    }),
    prisma.product.create({
      data: { name: "Tilbehør", type: "ACCESSORY", durationMinutes: 10, price: 200 },
    }),
  ]);

  console.log("Products created");

  // Create admin user
  const adminPassword = await hash("admin123", 12);
  await prisma.user.create({
    data: {
      name: "Admin",
      email: "admin@glasbooking.dk",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  // Create leader user
  const leaderPassword = await hash("leder123", 12);
  await prisma.user.create({
    data: {
      name: "Peter Leder",
      email: "leder@glasbooking.dk",
      password: leaderPassword,
      role: "LEADER",
      phone: "12345678",
    },
  });

  // Create technicians
  const techPassword = await hash("montor123", 12);

  const tech1 = await prisma.user.create({
    data: {
      name: "Lars Montør",
      email: "lars@glasbooking.dk",
      password: techPassword,
      role: "TECHNICIAN",
      phone: "22334455",
    },
  });

  const tech2 = await prisma.user.create({
    data: {
      name: "Mads Montør",
      email: "mads@glasbooking.dk",
      password: techPassword,
      role: "TECHNICIAN",
      phone: "33445566",
    },
  });

  const emp1 = await prisma.employee.create({
    data: { userId: tech1.id, name: "Lars Montør", phone: "22334455" },
  });

  const emp2 = await prisma.employee.create({
    data: { userId: tech2.id, name: "Mads Montør", phone: "33445566" },
  });

  console.log("Users and employees created");

  // Create area schedules (Mon-Fri)
  for (let day = 1; day <= 5; day++) {
    await prisma.areaSchedule.create({
      data: { areaId: area1.id, employeeId: emp1.id, dayOfWeek: day },
    });
    await prisma.areaSchedule.create({
      data: { areaId: area2.id, employeeId: emp2.id, dayOfWeek: day },
    });
  }

  console.log("Area schedules created");

  // Create customer users
  const customerPassword = await hash("kunde123", 12);

  await prisma.user.create({
    data: {
      name: "Jens Hansen",
      email: "jens@autovaerk.dk",
      password: customerPassword,
      role: "CUSTOMER",
      phone: "44556677",
      companyName: "Hansens Autoværksted",
      areaId: area1.id,
    },
  });

  await prisma.user.create({
    data: {
      name: "Anne Jensen",
      email: "anne@bilservice.dk",
      password: customerPassword,
      role: "CUSTOMER",
      phone: "55667788",
      companyName: "Jensens Bilservice",
      areaId: area2.id,
    },
  });

  await prisma.user.create({
    data: {
      name: "Thomas Nielsen",
      email: "thomas@bilglas.dk",
      password: customerPassword,
      role: "CUSTOMER",
      phone: "66778899",
      companyName: "Nielsens Bilglas",
      areaId: area3.id,
    },
  });

  console.log("Customers created");
  console.log("");
  console.log("=== Login credentials ===");
  console.log("Admin:    admin@glasbooking.dk / admin123");
  console.log("Leder:    leder@glasbooking.dk / leder123");
  console.log("Montør 1: lars@glasbooking.dk  / montor123");
  console.log("Montør 2: mads@glasbooking.dk  / montor123");
  console.log("Kunde 1:  jens@autovaerk.dk    / kunde123");
  console.log("Kunde 2:  anne@bilservice.dk    / kunde123");
  console.log("Kunde 3:  thomas@bilglas.dk     / kunde123");
  console.log("");
  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
