/**
 * Middleware to validate WebSocket API Gateway callbacks.
 *
 * AWS API Gateway sends lifecycle callbacks (connect, join, leave, disconnect)
 * to this service. This middleware ensures only API Gateway can invoke these
 * routes by checking a shared secret header.
 *
 * Configure WEBSOCKET_API_SECRET in the environment and in API Gateway's
 * HTTP integration to include the header `x-websocket-secret`.
 */

const WEBSOCKET_SECRET = process.env.WEBSOCKET_API_SECRET;

export function validateWebSocketSecret(req, res, next) {
  // In development or if no secret configured, allow (with warning)
  if (!WEBSOCKET_SECRET) {
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        'WEBSOCKET_API_SECRET not configured; WebSocket callbacks are unprotected',
      );
    }
    return next();
  }

  const providedSecret =
    req.headers['x-websocket-secret'] || (req.body && req.body.secret);

  if (providedSecret !== WEBSOCKET_SECRET) {
    console.warn(
      `WebSocket callback rejected: invalid secret from ${req.ip} on ${req.method} ${req.path}`,
    );
    return res.status(403).json({ error: 'Forbidden' });
  }

  next();
}

export default validateWebSocketSecret;
