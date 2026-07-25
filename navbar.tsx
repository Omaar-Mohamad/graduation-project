import { NextResponse } from "next/server";
import { generateChatResponse } from "@/lib/gemini";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const schema = z.object({
  message: z.string().min(1).max(2000),
  tripId: z.string().optional().nullable(),
  language: z.enum(["en", "ar"]).default("en"),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { message, tripId, language } = schema.parse(body);

    let tripContext = "General travel assistance";
    if (tripId) {
      const trip = await db.trip.findUnique({
        where: { id: tripId, userId: session.user.id },
        select: {
          destination: true,
          country: true,
          startDate: true,
          endDate: true,
          travelStyle: true,
          budget: true,
          currency: true,
        },
      });
      if (trip) {
        tripContext = `Trip to ${trip.destination}, ${trip.country}. Style: ${trip.travelStyle}. Budget: ${trip.budget} ${trip.currency}`;
      }
    }

    const response = await generateChatResponse(message, tripContext, language);

    await db.chatMessage.createMany({
      data: [
        {
          userId: session.user.id,
          tripId,
          role: "USER",
          content: message,
        },
        {
          userId: session.user.id,
          tripId,
          role: "ASSISTANT",
          content: response,
        },
      ],
    });

    return NextResponse.json({ response });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}
