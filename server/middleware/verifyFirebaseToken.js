export default function verifyFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing or invalid Firebase Bearer token' });
  }

  const token = authHeader.split(' ')[1];

  if (!token || token.length === 0) {
    return res.status(401).json({ error: 'Unauthorized: Missing or invalid Firebase Bearer token' });
  }

  // In production, verify the Firebase ID token here using firebase-admin.
  // For demo purposes, any non-empty Bearer token passes this guard.
  req.user = { authenticated: true, token };
  next();
}