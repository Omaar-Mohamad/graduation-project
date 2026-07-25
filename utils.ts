import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { plan } = body;

    const trip = await db.trip.findUnique({
      where: { id, userId: session.user.id },
    });

    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }

    await db.itinerary.deleteMany({ where: { tripId: id } });

    const itineraries = await db.itinerary.createMany({
      data: plan.itinerary.map((day: { day: number; date: string; title: string; theme: string; morning: unknown; afternoon: unknown; evening: unknown; meals: unknown; transport: string; dailyBudget: number; tips: string[] }) => ({
        tripId: id,
        day: day.day,
        date: new Date(day.date),
        title: day.title,
        description: day.theme,
        activities: {
          morning: day.morning,
          afternoon: day.afternoon,
          evening: day.evening,
        },
        meals: day.meals,
        transport: day.transport,
        budget: day.dailyBudget,
        notes: day.tips?.join("\n"),
      })),
    });

    await db.trip.update({
      where: { id },
      data: { notes: plan.overview },
    });

    return NextResponse.json({ success: true, count: itineraries.count });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
