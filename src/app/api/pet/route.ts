import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api/error";
import { getPetWithDetails } from "@/lib/services/petService";

export async function GET() {
  try {
    const pet = await getPetWithDetails();
    return NextResponse.json({ pet });
  } catch (error) {
    return errorResponse(error);
  }
}
