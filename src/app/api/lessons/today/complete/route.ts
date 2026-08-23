import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api/error";
import { completeTodayLesson } from "@/lib/services/lessonService";

export async function POST() {
  try {
    const result = await completeTodayLesson();
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
