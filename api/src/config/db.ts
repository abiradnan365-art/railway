import "dotenv/config"

import { MongoClient } from "mongodb"

const uri = process.env.MONGODB_URI

if (!uri) {
  throw new Error("MONGODB_URI must be configured for the API.")
}

export const databaseName = process.env.MONGODB_DB ?? "railwayDB"

const client = new MongoClient(uri, {
  appName: "railway-api",
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 10_000,
})

export const db = client.db(databaseName)

let connection: Promise<void> | undefined

export async function connectToMongoDB() {
  connection ??= client
    .connect()
    .then(async () => {
      await db
        .collection("trains")
        .createIndex({ createdBy: 1, createdAt: -1 })
    })
    .catch((error: unknown) => {
      connection = undefined
      throw error
    })

  await connection
  return db
}

export async function disconnectFromMongoDB() {
  connection = undefined
  await client.close()
}
