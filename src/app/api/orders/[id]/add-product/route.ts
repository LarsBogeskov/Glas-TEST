import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { productId, quantity, notes } = body;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const orderLine = await prisma.orderLine.create({
    data: {
      orderId: params.id,
      productId,
      quantity: quantity || 1,
      price: product.price,
      notes: notes || null,
    },
    include: { product: true },
  });

  return NextResponse.json(orderLine, { status: 201 });
}
