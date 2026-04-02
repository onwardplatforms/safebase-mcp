export class SafeBaseApiError extends Error {
  constructor(
    public statusCode: number,
    public errorCode: string,
    message: string,
  ) {
    super(`SafeBase API error ${statusCode} (${errorCode}): ${message}`);
    this.name = "SafeBaseApiError";
  }
}

export function formatError(error: unknown): string {
  if (error instanceof SafeBaseApiError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}
