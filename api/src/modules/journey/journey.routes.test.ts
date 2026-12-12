import assert from "node:assert/strict"
import { once } from "node:events"
import express from "express"
import { createServer } from "node:http"
import test from "node:test"

process.env.MONGODB_URI ??= "mongodb://127.0.0.1:27017/railwayDB"

const { createJourneyRouter } = await import("./journey.routes.ts")

test("public catalog merges case-insensitive fixture and Operator train matches", async (t) => {
  const operatorTrain = {
    id: "operator-train-1",
    name: "Meghna Express",
    number: "DEMO-ME-01",
    origin: "DHAKA",
    destination: "Chattogram",
    createdBy: "private-operator-id",
    sampleFares: "private demo fields",
  }
  let queriedRoute: [string, string] | null = null
  const app = express()
  app.use(
    "/api/v1/journeys",
    createJourneyRouter(async (origin, destination) => {
      queriedRoute = [origin, destination]
      if (
        origin.toLowerCase() === "chapainawabganj" &&
        destination.toLowerCase() === "chandpur"
      ) {
        return [
          {
            ...operatorTrain,
            id: "operator-train-2",
            origin: "Chapainawabganj",
            destination: "Chandpur",
          },
        ]
      }
      return [operatorTrain]
    }, async () => ["Chapainawabganj", "Chandpur", "dHaKa"])
  )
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
  endpoint.searchParams.set("origin", " dHaKa ")
  endpoint.searchParams.set("destination", "chAttogram")

  const response = await fetch(endpoint)
  const body: unknown = await response.json()

  assert.equal(response.status, 200)
  assert.equal(response.headers.get("cache-control"), "no-store")
  assert.deepEqual(queriedRoute, ["dHaKa", "chAttogram"])
  assert.ok(typeof body === "object" && body !== null)
  assert.equal("dataMode" in body ? body.dataMode : undefined, "DEMONSTRATION")
  assert.ok("trains" in body && Array.isArray(body.trains))
  assert.equal("totalCount" in body ? body.totalCount : undefined, 2)
  assert.ok("stations" in body && Array.isArray(body.stations))
  assert.deepEqual(
    body.trains.map((train) =>
      typeof train === "object" && train !== null && "name" in train
        ? train.name
        : undefined
    ),
    ["Fictional Coastal Demonstrator", "Meghna Express"]
  )
  const publicOperatorTrain = body.trains[1]
  assert.deepEqual(Object.keys(publicOperatorTrain).sort(), [
    "destination",
    "id",
    "name",
    "number",
    "origin",
  ])
  assert.equal(publicOperatorTrain.origin, "DHAKA")
  assert.equal(publicOperatorTrain.destination, "Chattogram")
  assert.ok(body.stations.includes("Chapainawabganj"))
  assert.ok(body.stations.includes("Chandpur"))
  assert.equal(
    body.stations.filter((station) => station.toLowerCase() === "dhaka").length,
    1
  )

  const freeformEndpoint = new URL(endpoint)
  freeformEndpoint.searchParams.set("origin", "chapainawabganj")
  freeformEndpoint.searchParams.set("destination", "chandpur")
  const freeformResponse = await fetch(freeformEndpoint)
  const freeformBody: unknown = await freeformResponse.json()
  assert.equal(freeformResponse.status, 200)
  assert.ok(typeof freeformBody === "object" && freeformBody !== null)
  assert.equal(
    "totalCount" in freeformBody ? freeformBody.totalCount : undefined,
    1
  )
  assert.deepEqual(queriedRoute, ["chapainawabganj", "chandpur"])

  const stationCatalogResponse = await fetch(
    `http://127.0.0.1:${address.port}/api/v1/journeys/catalog`
  )
  const stationCatalog: unknown = await stationCatalogResponse.json()
  assert.equal(stationCatalogResponse.status, 200)
  assert.ok(typeof stationCatalog === "object" && stationCatalog !== null)
  assert.equal(
    "totalCount" in stationCatalog ? stationCatalog.totalCount : undefined,
    0
  )
  assert.ok(
    "stations" in stationCatalog &&
      Array.isArray(stationCatalog.stations) &&
      stationCatalog.stations.includes("Chapainawabganj") &&
      stationCatalog.stations.includes("Chandpur")
  )

  const partialFilterEndpoint = new URL(endpoint)
  partialFilterEndpoint.searchParams.delete("destination")
  const partialFilterResponse = await fetch(partialFilterEndpoint)
  assert.equal(partialFilterResponse.status, 400)

  const invalidFilterResponse = await fetch(
    `http://127.0.0.1:${address.port}/api/v1/journeys/catalog?origin=Dhaka&destination=Chattogram&travelDate=1900-01-01`
  )
  assert.equal(invalidFilterResponse.status, 400)

  const missingRouteFilterResponse = await fetch(
    `http://127.0.0.1:${address.port}/api/v1/journeys/catalog?origin=Dhaka&destination=%20%20`
  )
  assert.equal(missingRouteFilterResponse.status, 400)
})
