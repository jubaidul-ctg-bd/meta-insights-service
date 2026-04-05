export class RateLimitError extends Error {
  constructor(
    public readonly retryAfterMs: number,
    message = 'Meta API rate limit exceeded',
  ) {
    super(message);
    this.name = 'RateLimitError';
  }
}
