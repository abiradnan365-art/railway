import assert from "node:assert/strict"
import { createHmac } from "node:crypto"
import { once } from "node:events"
import { createServer } from "node:http"
import test from "node:test"

const secret = "local-test-secret-that-is-at-least-32-characters"
process.env.INTERNAL_API_SECRET = secret
process.env.MONGODB_URI ??= "mongodb://127.0.0.1:27017/railwayDB"

const { default: app } = await import("../../app.ts")

function createIdentityToken() {
  const now = Math.floor(Date.now() / 1000)
  const claims = {
    iss: "railway-web",
    aud: "railway-api",
    sub: "operator-test-user",
    role: "operator",
    scope: "trains:write",
    iat: now,
    exp: now + 30,
    jti: "route-test",
  }
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url")
  const signature = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url")

  return `${payload}.${signature}`
}

test("train route authorizes before parsing and enforces JSON body limits", async (t) => {
  const server = createServer(app)
  server.listen(0, "127.0.0.1")
  await once(server, "listening")

  t.after(async () => {
    server.close()
    await once(server, "close")
  })

  const address = server.address()
  assert.ok(address && typeof address !== "string")
  const endpoint = `http://127.0.0.1:${address.port}/api/v1/trains`
  const identity = createIdentityToken()

  const unauthorizedMalformed = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{",
  })
  assert.equal(unauthorizedMalformed.status, 401)

  const unsupportedMediaType = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${identity}`,
      "Content-Type": "text/plain",
    },
    body: "{}",
  })
  assert.equal(unsupportedMediaType.status, 415)

  const malformedJson = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${identity}`,
      "Content-Type": "application/json",
    },
    body: "{",
  })
  assert.equal(malformedJson.status, 400)

  const oversized = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${identity}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ value: "x".repeat(20 * 1024) }),
  })
  assert.equal(oversized.status, 413)
})
