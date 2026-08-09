/**
 * Minimal in-memory TTL cache.
 *
 * API-Football plans are quota-limited, so identical requests within a
 * short window (a search re-typed, a dashboard refreshed) are served from
 * memory instead of hitting the upstream API again. This is intentionally
 * simple — swap for Redis if the app ever runs across multiple instances.
 */
class TtlCache {
  constructor(defaultTtlMs = 5 * 60 * 1000) {
    this.store = new Map();
    this.defaultTtlMs = defaultTtlMs;
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key, value, ttlMs = this.defaultTtlMs) {
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  wrap(key, ttlMs, producer) {
    const cached = this.get(key);
    if (cached !== undefined) return Promise.resolve(cached);
    return Promise.resolve(producer()).then((value) => {
      this.set(key, value, ttlMs);
      return value;
    });
  }
}

module.exports = { TtlCache };
