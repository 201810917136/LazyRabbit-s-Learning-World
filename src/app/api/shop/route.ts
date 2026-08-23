import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api/error";
import { getShopItemsWithStatus } from "@/lib/services/petService";

export async function GET() {
  try {
    const items = await getShopItemsWithStatus();
    return NextResponse.json({ items });
  } catch (error) {
    return errorResponse(error);
  }
}
