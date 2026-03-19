import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "dev_jwt_secret_change_me";
const JWT_EXPIRES_IN = "7d";

export function signJwt(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyJwt(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export function getTokenFromRequest(request) {
  const authHeader = request.headers.get("authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.split(" ")[1];
  }

  const cookieToken = request.cookies.get("token")?.value;
  return cookieToken || null;
}

export function getAuthUser(request) {
  const token = getTokenFromRequest(request);
  if (!token) {
    return null;
  }

  const payload = verifyJwt(token);
  if (!payload?.userId) {
    return null;
  }

  return payload;
}
