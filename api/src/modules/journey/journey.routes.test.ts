import assert from "node:assert/strict"
import { once } from "node:events"
import { createServer } from "node:http"
import test from "node:test"

process.env.MONGODB_URI ??= "mongodb://127.0.0.1:27017/railwayDB"

const { default: app } = await import("../../app.ts")

test("public journey catalog returns all fictional trains without applying filters", async (t) => {
  const server = createServer(app)
  server.listen(0, "127.0.0.1")
  await once(server, "listening")

  t.after(async () => {
    server.close()
    await once(server, "close")
  })

  const address = server.address()
  assert.ok(address && typeof address !== "string")
  const endpoint = new URL(
    `http://127.0.0.1:${address.port}/api/v1/journeys/catalog`
  )
  endpoint.searchParams.set("originStationId", "not-a-fixture")
  endpoint.searchParams.set("travelDate", "1900-01-01")

  const response = await fetch(endpoint)
  const body: unknown = await response.json()

  assert.equal(response.status, 200)
  assert.equal(response.headers.get("cache-control"), "no-store")
  assert.ok(typeof body === "object" && body !== null)
  assert.equal("dataMode" in body ? body.dataMode : undefined, "DEMONSTRATION")
  assert.ok("trains" in body && Array.isArray(body.trains))
  assert.equal("totalCount" in body ? body.totalCount : undefined, 3)
  assert.equal(body.trains.length, 3)
  assert.ok(
    body.trains.every(
      (train) =>
        typeof train === "object" &&
        train !== null &&
        "name" in train &&
        typeof train.name === "string" &&
        train.name.startsWith("Fictional ")
    )
  )
})
