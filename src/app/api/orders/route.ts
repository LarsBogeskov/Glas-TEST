import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const role = session.user.role;
  const dateParam = req.nextUrl.searchParams.get("date");
  const statusParam = req.nextUrl.searchParams.get("status");

  const where: Record<string, unknown> = {};

  if (role === "CUSTOMER") {
    where.customerId = session.user.id;
  }

  if (dateParam) {
    const date = new Date(dateParam);
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    where.date = { gte: date, lt: nextDay };
  }

  if (statusParam) {
    where.status = statusParam;
  }

  const orders = await prisma.order.findMany({
    where,
    include: {
      customer: { select: { name: true, companyName: true, phone: true } },
      employee: { select: { name: true } },
      area: { select: { name: true } },
      orderLines: { include: { product: true } },
      glassOrder: true,
    },
    orderBy: { date: "desc" },
  });

  return NextResponse.json(orders);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const {
    orderType,
    glassType,
    weSupplyGlass,
    date,
    timeSlot,
    carReadyAt,
    carDoneBy,
    isWaitingCustomer,
    isAtWorkshop,
    address,
    licensePlate,
    carInfo,
    notes,
  } = body;

  // Get customer area
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { areaId: true },
  });

  // Find relevant products
  const mountingProduct = await prisma.product.findFirst({
    where: { type: "MOUNTING", isActive: true },
  });

  const glassProduct = orderType === "REPLACEMENT" && weSupplyGlass
    ? await prisma.product.findFirst({
        where: { type: "GLASS", isActive: true },
      })
    : null;

  const repairProduct = orderType === "CHIP_REPAIR"
    ? await prisma.product.findFirst({
        where: { type: "REPAIR", isActive: true },
      })
    : null;

  // Build order lines
  const orderLines: { productId: string; quantity: number; price: number }[] = [];

  if (orderType === "CHIP_REPAIR" && repairProduct) {
    orderLines.push({
      productId: repairProduct.id,
      quantity: 1,
      price: repairProduct.price,
    });
  } else {
    if (mountingProduct) {
      orderLines.push({
        productId: mountingProduct.id,
        quantity: 1,
        price: mountingProduct.price,
      });
    }
    if (glassProduct && weSupplyGlass) {
      orderLines.push({
        productId: glassProduct.id,
        quantity: 1,
        price: glassProduct.price,
      });
    }
  }

  // Create order with lines and optional glass order
  const order = await prisma.order.create({
    data: {
      customerId: session.user.id,
      areaId: user?.areaId || null,
      date: new Date(date),
      timeSlot,
      carReadyAt: carReadyAt || null,
      carDoneBy: carDoneBy || null,
      isWaitingCustomer,
      isAtWorkshop,
      orderType,
      glassType,
      weSupplyGlass,
      address: address || null,
      licensePlate: licensePlate || null,
      carInfo: carInfo || null,
      notes: notes || null,
      status: "PENDING",
      orderLines: {
        create: orderLines,
      },
      ...(orderType === "REPLACEMENT" && weSupplyGlass
        ? {
            glassOrder: {
              create: {
                glassType,
                status: "PENDING",
              },
            },
          }
        : {}),
    },
    include: {
      orderLines: { include: { product: true } },
      glassOrder: true,
    },
  });

  return NextResponse.json(order, { status: 201 });
}
