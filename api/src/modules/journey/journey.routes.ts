import { Router } from "express"

import { demoTrainFixtures } from "./journey.fixtures.ts"
import {
  listOperatorStationNames,
  listOperatorTrainsByRoute,
  type JourneyTrainSummary,
} from "./journey.service.ts"

type FindTrainsByRoute = (
  origin: string,
  destination: string
) => Promise<JourneyTrainSummary[]>

type ListStationNames = () => Promise<string[]>

function uniqueStationNames(names: string[]) {
  const byNormalizedName = new Map<string, string>()
  for (const name of names) {
    const trimmedName = name.trim()
    if (trimmedName) {
      const key = trimmedName.toLowerCase()
      if (!byNormalizedName.has(key)) {
        byNormalizedName.set(key, trimmedName)
      }
    }
  }

  return [...byNormalizedName.values()].sort((left, right) =>
    left.localeCompare(right, "en", { sensitivity: "base" })
  )
}

export function createJourneyRouter(
  findTrainsByRoute: FindTrainsByRoute = listOperatorTrainsByRoute,
  listStationNames: ListStationNames = listOperatorStationNames
) {
  const journeyRouter = Router()

  journeyRouter.get("/catalog", async (request, response) => {
    const { origin, destination } = request.query
    const hasOrigin = origin !== undefined
    const hasDestination = destination !== undefined
    if (
      Object.keys(request.query).some(
        (key) => key !== "origin" && key !== "destination"
      ) ||
      hasOrigin !== hasDestination ||
      (hasOrigin &&
        (typeof origin !== "string" ||
          !origin.trim() ||
          typeof destination !== "string" ||
          !destination.trim()))
    ) {
      response
        .status(400)
        .set("Cache-Control", "no-store")
        .type("application/problem+json")
        .json({
          type: "about:blank",
          title: "Provide both origin and destination, or neither",
          status: 400,
          code: "INVALID_ROUTE_FILTER",
        })
      return
    }

    const normalizedOrigin =
      typeof origin === "string" ? origin.trim() : undefined
    const normalizedDestination =
      typeof destination === "string" ? destination.trim() : undefined
    const [operatorStations, operatorTrains] = await Promise.all([
      listStationNames(),
      normalizedOrigin && normalizedDestination
        ? findTrainsByRoute(normalizedOrigin, normalizedDestination)
        : Promise.resolve([]),
    ])
    const fixtureTrains =
      normalizedOrigin && normalizedDestination
        ? demoTrainFixtures
            .filter(
              (train) =>
                train.origin.toLowerCase() === normalizedOrigin.toLowerCase() &&
                train.destination.toLowerCase() ===
                  normalizedDestination.toLowerCase()
            )
            .map(({ id, name, number, origin, destination }) => ({
              id,
              name,
              number,
              origin,
              destination,
            }))
        : []
    const trains = [
      ...fixtureTrains,
      ...operatorTrains.map(({ id, name, number, origin, destination }) => ({
        id,
        name,
        number,
        origin,
        destination,
      })),
    ]
    const stations = uniqueStationNames([
      ...demoTrainFixtures.flatMap((train) => [train.origin, train.destination]),
      ...operatorStations,
    ])

    response
      .set("Cache-Control", "no-store")
      .json({
        dataMode: "DEMONSTRATION",
        totalCount: trains.length,
        trains,
        stations,
      })
  })

  return journeyRouter
}

export const journeyRouter = createJourneyRouter()
