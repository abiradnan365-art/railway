import assert from "node:assert/strict"
import { createHmac } from "node:crypto"
import test from "node:test"

import { verifyInternalIdentityToken } from "./internal-identity.ts"

const secret = "local-test-secret-that-is-at-least-32-characters"
const now = 1_800_000_000

function createToken(
  overrides: Partial<{
    iss: string
    aud: string
    sub: string
    role: string
    scope: string
    iat: number
    exp: number
    jti: string
  }> = {}
) {
  const claims = {
    iss: "railway-web",
    aud: "railway-api",
    sub: "operator-user-id",
    role: "operator",
    scope: "trains:write",
    iat: now,
    exp: now + 30,
    jti: "request-id",
    ...overrides,
  }
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url")
  const signature = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url")

  return `${payload}.${signature}`
}

test("accepts a signed, short-lived Operator identity with the requested scope", () => {
  assert.equal(
    verifyInternalIdentityToken(
      createToken(),
      secret,
      "trains:write",
      now + 1
    ),
    "operator-user-id"
  )
})

test("rejects expired, wrong-role, wrong-scope, issuer, and audience identities", () => {
  assert.equal(
    verifyInternalIdentityToken(
      createToken({ exp: now }),
      secret,
      "trains:write",
      now
    ),
    null
  )
  assert.equal(
    verifyInternalIdentityToken(
      createToken({ role: "admin" }),
      secret,
      "trains:write",
      now
    ),
    null
  )
  assert.equal(
    verifyInternalIdentityToken(
      createToken(),
      secret,
      "trains:read",
      now
    ),
    null
  )
  assert.equal(
    verifyInternalIdentityToken(
      createToken({ iss: "untrusted-service" }),
      secret,
      "trains:write",
      now
    ),
    null
  )
  assert.equal(
    verifyInternalIdentityToken(
      createToken({ aud: "another-api" }),
      secret,
      "trains:write",
      now
    ),
    null
  )
})

test("rejects malformed or forged assertions", () => {
  const [payload, signature] = createToken().split(".")
  assert.equal(
    verifyInternalIdentityToken(`${payload}.${signature}x`, secret, "trains:write", now),
    null
  )
  assert.equal(
    verifyInternalIdentityToken(createToken(), "short", "trains:write", now),
    null
  )
})
