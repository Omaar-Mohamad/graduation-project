import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const expenseSchema = z.object({
  title: z.string().min(1).max(100),
  amount: z.number().positive(),
  currency: z.string().default("USD"),
  category: z.enum([
    "ACCOMMODATION", "FOOD", "TRANSPORT", "ACTIVITIES",
    "SHOPPING", "HEALTH", "COMMUNICATION", "VISA", "INSURANCE", "OTHER",
  ]),
  date: z.string(),
  tripId: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const tripId = searchParams.get("tripId");

    const expenses = await db.expense.findMany({
      where: {
        userId: session.user.id,
        ...(tripId && { tripId }),
      },
      orderBy: { date: "desc" },
    });

    const totalByCategory = expenses.reduce(
      (acc: Record<string, number>, exp: { category: string; amount: number }) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
        return acc;
      },
      {} as Record<string, number>
    );

    return NextResponse.json({ expenses, totalByCategory });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const data = expenseSchema.parse(body);

    const expense = await db.expense.create({
      data: {
        ...data,
        userId: session.user.id,
        date: new Date(data.date),
      },
    });

    return NextResponse.json({ expense }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input", details: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    await db.expense.deleteMany({
      where: { id, userId: session.user.id },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
