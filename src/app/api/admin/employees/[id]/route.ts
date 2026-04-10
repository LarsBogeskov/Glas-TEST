import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  const employee = await prisma.employee.update({
    where: { id: params.id },
    data: {
      name: body.name,
      phone: body.phone || null,
      isActive: body.isActive,
    },
  });

  return NextResponse.json(employee);
}
