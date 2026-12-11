import { ObjectId } from "mongodb"

import { db } from "../../config/db.ts"
import type { TrainInput } from "./train.schema.ts"

export const TRAIN_COLLECTION_NAME = "trains"
export interface TrainDocument extends TrainInput {
  _id: ObjectId
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

export function getTrainCollection() {
  return db.collection<TrainDocument>(TRAIN_COLLECTION_NAME)
}

export function serializeTrain(train: TrainDocument) {
  const { _id, createdBy: _createdBy, ...data } = train
  return { id: _id.toHexString(), ...data }
}
