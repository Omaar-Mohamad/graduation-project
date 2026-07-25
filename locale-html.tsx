import { NextResponse } from "next/server";
import { generateTripPlan } from "@/lib/gemini";
import { z } from "zod";

const schema = z.object({
  destination: z.string().min(2),
  country: z.string().min(2),
  startDate: z.string(),
  endDate: z.string(),
  numberOfDays: z.number().min(1).max(30),
  numberOfTravelers: z.number().min(1).max(20),
  budget: z.number().min(100),
  currency: z.string(),
  travelStyle: z.string(),
  interests: z.array(z.string()),
  language: z.enum(["en", "ar"]),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const input = schema.parse(body);

    const plan = await generateTripPlan(input);

    return NextResponse.json({ plan });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.issues },
        { status: 400 }
      );
    }
    console.error("AI generation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `AI error: ${error.message}`
            : "Failed to generate trip plan",
      },
      { status: 500 }
    );
  }
}
