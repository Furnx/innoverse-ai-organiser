import type { Pool } from "pg";
import type { RateLimitStore } from "./rate-limit";

export function createPostgresRateLimitStore(pool: Pool): RateLimitStore {
  return {
    async increment(bucketKey: string, windowStart: Date): Promise<number> {
      const result = await pool.query<{ count: number }>(
        `INSERT INTO rate_limits (bucket, window_start, count)
         VALUES ($1, $2, 1)
         ON CONFLICT (bucket, window_start)
         DO UPDATE SET count = rate_limits.count + 1
         RETURNING count`,
        [bucketKey, windowStart],
      );

      return result.rows[0]?.count ?? 0;
    },
  };
}
