import { ObjectId } from "mongodb"

import { connectToMongoDB } from "../../config/db.ts"
import {
  getTrainCollection,
  serializeTrain,
} from "./train.model.ts"
import type { TrainInput } from "./train.schema.ts"

export async function listOperatorTrains(operatorId: string) {
  await connectToMongoDB()

  const trains = await getTrainCollection()
    .find({ createdBy: operatorId })
    .sort({ createdAt: -1, _id: -1 })
    .toArray()

  return trains.map(serializeTrain)
}

export async function createOperatorTrain(
  operatorId: string,
  input: TrainInput
) {
  await connectToMongoDB()

  const now = new Date()
  const train = {
    _id: new ObjectId(),
    ...input,
    createdBy: operatorId,
    createdAt: now,
    updatedAt: now,
  }
  await getTrainCollection().insertOne(train)

  return serializeTrain(train)
}
