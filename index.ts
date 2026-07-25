import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const createTripSchema = z.object({
  title: z.string().min(2).max(100),
  destination: z.string().min(2),
  country: z.string().min(2),
  startDate: z.string(),
  endDate: z.string(),
  numberOfTravelers: z.number().min(1).max(20),
  budget: z.number().min(0),
  currency: z.string().default("USD"),
  travelStyle: z.enum([
    "LUXURY", "BUDGET", "BACKPACKER", "FAMILY",
    "ROMANTIC", "ADVENTURE", "CULTURAL", "BUSINESS", "SOLO",
  ]),
  interests: z.array(z.string()).default([]),
  notes: z.string().optional(),
  coverImage: z.string().optional(),
});

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const page = Number(searchParams.get("page") || "1");
    const limit = Number(searchParams.get("limit") || "10");

    const where = {
      userId: session.user.id,
      ...(status && { status: status as "PLANNING" | "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED" }),
    };

    const [trips, total] = await Promise.all([
      db.trip.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          expenses: { select: { amount: true } },
          _count: { select: { itineraries: true } },
        },
      }),
      db.trip.count({ where }),
    ]);

    const tripsWithSpent = trips.map((trip: typeof trips[number]) => ({
      ...trip,
      totalSpent: trip.expenses.reduce((sum: number, e: { amount: number }) => sum + e.amount, 0),
    }));

    return NextResponse.json({
      trips: tripsWithSpent,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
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
    const data = createTripSchema.parse(body);

    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    const numberOfDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    const trip = await db.trip.create({
      data: {
        ...data,
        userId: session.user.id,
        startDate: start,
        endDate: end,
        numberOfDays,
        status: start > new Date() ? "UPCOMING" : "PLANNING",
      },
    });

    return NextResponse.json({ trip }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input", details: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
