import { NextResponse } from "next/server";
import { ErrorCode, ServiceError } from "@/lib/services/errors";

export function errorResponse(error: unknown) {
  if (error instanceof ServiceError) {
    let status = 400;
    if (error.code === ErrorCode.NotFound) {
      status = 404;
    } else if (error.code === ErrorCode.AlreadyOwned) {
      status = 409;
    } else if (error.code === ErrorCode.FeedCooldown) {
      status = 429;
    }
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status },
    );
  }

  const message = error instanceof Error ? error.message : "服务器内部错误";
  return NextResponse.json({ error: message }, { status: 500 });
}

export function parseId(value: unknown): number | null {
  const id = typeof value === "number" ? value : Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
