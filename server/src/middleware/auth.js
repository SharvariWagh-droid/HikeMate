import { isFirebaseConfigured, verifyFirebaseToken } from '../config/firebase.js';
import { AppError } from '../utils/AppError.js';

// Tests replace the verifier with a fake one so they do not need real Firebase credentials.
let verifyToken = async (token) => {
  if (!isFirebaseConfigured()) {
    throw new AppError(503, 'AUTH_NOT_CONFIGURED', 'Sign-in is not configured on this server');
  }
  return verifyFirebaseToken(token);
};

export function setTokenVerifier(fn) {
  verifyToken = fn;
}

function readBearerToken(req) {
  const header = req.get('authorization') ?? '';
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' && token ? token : null;
}

// The uid always comes from the verified token, never from the request body or URL.
function toUser(claims) {
  return {
    uid: claims.uid,
    name: claims.name || claims.email?.split('@')[0] || 'Hiker',
  };
}

export async function requireAuth(req, _res, next) {
  const token = readBearerToken(req);
  if (!token) throw AppError.unauthorized();
  let claims;
  try {
    claims = await verifyToken(token);
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw AppError.unauthorized('Your session is invalid or has expired. Please sign in again.');
  }
  req.user = toUser(claims);
  next();
}

// For public routes that show extra details to a signed-in user (e.g. "your review").
// A missing or bad token is simply ignored.
export async function optionalAuth(req, _res, next) {
  const token = readBearerToken(req);
  if (token) {
    try {
      req.user = toUser(await verifyToken(token));
    } catch {
      req.user = undefined;
    }
  }
  next();
}
