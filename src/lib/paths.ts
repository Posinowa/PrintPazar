/** ---- USERS (root) ---- */
export const usersCol = () => `users`;
export const userDoc = (uid: string) => `users/${uid}`;
export const profileDoc = (uid: string) => `users/${uid}/profile/profile`;

/** ---- PRODUCTS (root) ---- */
export const productsCol = () => `products`;
export const productDoc = (productId: string) => `products/${productId}`;

/** ---- DEVICES (root) ---- */
export const devicesCol = () => `devices`;
export const deviceDoc = (deviceId: string) => `devices/${deviceId}`;
export const devicePrivateDoc = (deviceId: string) => `devices/${deviceId}/private/info`;

/** ---- PORTFOLIOS (root) ---- */
export const portfoliosCol = () => `portfolios`;
export const portfolioDoc = (itemId: string) => `portfolios/${itemId}`;

/** ---- FAVORITES (root) ---- */
export const favoritesCol = () => `favorites`;
export const favoriteDoc = (favId: string) => `favorites/${favId}`;

/** ---- ORDERS (root) ---- */
export const ordersCol = () => `orders`;
export const orderDoc = (orderId: string) => `orders/${orderId}`;

/** ---- SALES (root) ---- */
export const salesCol = () => `sales`;
export const saleDoc = (saleId: string) => `sales/${saleId}`;
