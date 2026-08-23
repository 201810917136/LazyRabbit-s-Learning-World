import { NextResponse } from "next/server";
import { parseId, errorResponse } from "@/lib/api/error";
import { buyShopItem } from "@/lib/services/petService";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    shopItemId?: unknown;
  } | null;
  const shopItemId = parseId(body?.shopItemId);
  if (!shopItemId) {
    return NextResponse.json({ error: "缺少商品 ID" }, { status: 400 });
  }

  try {
    const result = await buyShopItem(shopItemId);
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
