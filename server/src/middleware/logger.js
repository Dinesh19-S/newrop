export function logTransaction(req, res, next) {
  // Log method, path, user, and body
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} by ${req.user?._id} - ${JSON.stringify(req.body)}`);
  next();
}
// Usage in routes:
// router.post('/api/purchases', logTransaction, createPurchase);
