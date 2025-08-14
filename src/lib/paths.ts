// src/lib/paths.ts
export const usersDoc = (uid: string) => `users/${uid}`;
export const profileDoc = (uid: string) => `users/${uid}/profile/profile`;

export const portfolioCol = (uid: string) => `users/${uid}/portfolio`;
export const portfolioDoc = (uid: string, itemId: string) => `users/${uid}/portfolio/${itemId}`;

export const devicesCol = (uid: string) => `users/${uid}/devices`;
export const deviceDoc = (uid: string, deviceId: string) => `users/${uid}/devices/${deviceId}`;
export const devicePrivateDoc = (uid: string, deviceId: string) => `users/${uid}/devices/${deviceId}/private/info`;

export const favoritesCol = (uid: string) => `users/${uid}/favorites`;
export const favoriteDoc = (uid: string, deviceId: string) => `users/${uid}/favorites/${deviceId}`;

export const ordersCol = (buyerUID: string) => `users/${buyerUID}/orders`;
export const orderDoc = (buyerUID: string, orderId: string) => `users/${buyerUID}/orders/${orderId}`;

export const salesCol = (sellerUID: string) => `users/${sellerUID}/sales`;
export const saleDoc = (sellerUID: string, orderId: string) => `users/${sellerUID}/sales/${orderId}`;
