
const CACHE_PREFIX = "authpro";

export const cacheKeys = {
  userProfile: (userId) =>
    `${CACHE_PREFIX}:user:profile:${userId}`,

  userSession: (sessionId) =>
    `${CACHE_PREFIX}:session:${sessionId}`,

  product: (productId) =>
    `${CACHE_PREFIX}:product:${productId}`,
};
