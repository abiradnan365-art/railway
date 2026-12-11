import { createHmac, timingSafeEqual } from "node:crypto"

export type TrainScope = "trains:read" | "trains:write"

export interface InternalIdentityClaims {
  iss: "railway-web"
  aud: "railway-api"
  sub: string
  role: "operator"
  scope: TrainScope
  iat: number
  exp: number
  jti: string
}

interface InternalClaims {
  iss: "railway-web"
  aud: "railway-api"
  sub: string
  role: "operator"
  scope: TrainScope
  iat: number
  exp: number
  jti: string
}

export function verifyInternalIdentityToken(
  token: string,
  secret: string,
  requiredScope: TrainScope,
  nowSeconds = Math.floor(Date.now() / 1000)
): string | null {
  if (secret.length < 32 || token.length > 2048) {
    return null
  }

  const [encodedClaims, encodedSignature, extra] = token.split(".")
  if (!encodedClaims || !encodedSignature || extra !== undefined) {
    return null
  }

  let signature: Buffer
  try {
    signature = Buffer.from(encodedSignature, "base64url")
    if (signature.toString("base64url") !== encodedSignature) {
      return null
    }
  } catch {
    return null
  }

  const expectedSignature = createHmac("sha256", secret)
    .update(encodedClaims)
    .digest()

  if (
    signature.length !== expectedSignature.length ||
    !timingSafeEqual(signature, expectedSignature)
  ) {
    return null
  }

  let claims: unknown
  try {
    claims = JSON.parse(
      Buffer.from(encodedClaims, "base64url").toString("utf8")
    )
  } catch {
    return null
  }

  if (typeof claims !== "object" || claims === null || Array.isArray(claims)) {
    return null
  }

  const value = claims as Partial<InternalClaims>
  if (
    value.iss !== "railway-web" ||
    value.aud !== "railway-api" ||
    value.role !== "operator" ||
    value.scope !== requiredScope ||
    typeof value.sub !== "string" ||
    value.sub.length < 1 ||
    value.sub.length > 256 ||
    typeof value.iat !== "number" ||
    typeof value.exp !== "number" ||
    typeof value.jti !== "string" ||
    value.jti.length > 64 ||
    !Number.isInteger(value.iat) ||
    !Number.isInteger(value.exp) ||
    value.iat > nowSeconds + 5 ||
    value.exp <= nowSeconds ||
    value.exp <= value.iat ||
    value.exp - value.iat > 30
  ) {
    return null
  }

  return value.sub
}
