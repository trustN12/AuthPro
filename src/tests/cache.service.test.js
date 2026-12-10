
import {
  setCache,
  getCache,
  deleteCache,
  cacheExists,
  getCacheTTL
} from "../services/cache.service.js";

import { cacheKeys } from "../utils/cacheKeys.js";

import { redis } from "../config/redis.js";

const testCacheService = async () => {
  const cacheKey = "authpro:test:cache-service";

  try {
    // 1. Store an object
    await setCache(
      cacheKey,
      {
        name: "AuthPro",
        technology: "Node.js",
        database: "MongoDB",
      },
      120
    );

    console.log("SET:", "Cache stored successfully");

    // 2. Retrieve the object
    const cachedData = await getCache(cacheKey);

    console.log("GET:", cachedData);

    // 3. Check whether the key exists
    const exists = await cacheExists(cacheKey);

    console.log("EXISTS:", exists);

    // 4. Check remaining expiration time
    const ttl = await getCacheTTL(cacheKey);

    console.log("TTL:", ttl, "seconds");

    // 5. Delete the cache
    await deleteCache(cacheKey);

    console.log("DELETE:", "Cache deleted successfully");

    // 6. Confirm deletion
    const deletedData = await getCache(cacheKey);

    console.log("AFTER DELETE:", deletedData);
  } catch (error) {
    console.error("Cache service test failed:", error.message);
    process.exitCode = 1;
  } finally {
    await redis.quit();
  }
};

export const invalidateUserProfileCache = async (userId) => {
  const cacheKey = cacheKeys.userProfile(userId);
  return redis.del(cacheKey);
};

testCacheService();
