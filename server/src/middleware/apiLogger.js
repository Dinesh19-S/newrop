import ApiLog from '../models/ApiLog.js';

export const apiLogger = async (req, res, next) => {
  const start = Date.now();
  const bodyCopy = req.body ? JSON.parse(JSON.stringify(req.body)) : {};
  res.on('finish', async () => {
    try {
      await ApiLog.create({
        user: req.user?._id,
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        ip: req.ip,
        body: bodyCopy,
        createdAt: new Date()
      });
    } catch (e) {
      // swallow logging errors
    }
  });
  next();
};

export function apiLogger(req, res, next) {
  // Only log modifying requests
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const user = req.user ? `${req.user._id} (${req.user.role})` : 'Unauthenticated';
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} by ${user} - body: ${JSON.stringify(req.body)}`);
  }
  next();
}
