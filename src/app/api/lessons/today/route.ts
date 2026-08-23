import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api/error";
import { getOrCreateTodayLesson } from "@/lib/services/lessonService";

export async function GET() {
  try {
    const lesson = await getOrCreateTodayLesson();
    return NextResponse.json({ lesson });
  } catch (error) {
    return errorResponse(error);
  }
}
