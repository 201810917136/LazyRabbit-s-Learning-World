export class ServiceError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = "ServiceError";
  }
}

export const ErrorCode = {
  NotFound: "NOT_FOUND",
  InsufficientBalance: "INSUFFICIENT_BALANCE",
  AlreadyOwned: "ALREADY_OWNED",
  NotOwned: "NOT_OWNED",
  InvalidItem: "INVALID_ITEM",
  FeedCooldown: "FEED_COOLDOWN",
} as const;
