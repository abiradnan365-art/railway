import { connectToMongoDB } from "../../config/db.ts"
import { getTrainCollection } from "../train/train.model.ts"

export type JourneyTrainSummary = {
  id: string
  name: string
  number: string
  origin: string
  destination: string
}

export async function listOperatorTrainsByRoute(
  origin: string,
  destination: string
): Promise<JourneyTrainSummary[]> {
  await connectToMongoDB()

  const trains = await getTrainCollection()
    .find(
      { origin, destination },
      {
        collation: { locale: "en", strength: 2 },
        projection: {
          _id: 1,
          name: 1,
          number: 1,
          origin: 1,
          destination: 1,
        },
      }
    )
    .toArray()

  return trains.map((train) => ({
    id: train._id.toHexString(),
    name: train.name,
    number: train.number,
    origin: train.origin,
    destination: train.destination,
  }))
}

export async function listOperatorStationNames(): Promise<string[]> {
  await connectToMongoDB()

  const collection = getTrainCollection()
  const [origins, destinations] = await Promise.all([
    collection.distinct("origin", {}, {
      collation: { locale: "en", strength: 2 },
    }),
    collection.distinct("destination", {}, {
      collation: { locale: "en", strength: 2 },
    }),
  ])

  return [...origins, ...destinations]
    .filter((name): name is string => typeof name === "string")
    .map((name) => name.trim())
    .filter(Boolean)
}
