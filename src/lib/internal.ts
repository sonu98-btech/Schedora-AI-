import { timingSafeEqual } from "node:crypto";
export function internalAuthorized(request: Request) {
  const secret = process.env.AI_ENGINE_SECRET;
  const bearer = request.headers.get("authorization");
  const supplied = bearer?.startsWith("Bearer ") ? bearer.slice(7) : "";
  if (!secret || secret.length < 24 || !supplied || Buffer.byteLength(supplied) !== Buffer.byteLength(secret)) return false;
  return timingSafeEqual(Buffer.from(secret), Buffer.from(supplied));
}
