import "dotenv/config"

import app from "./app.ts"
import { connectToMongoDB } from "./config/db.ts"

const port = Number(process.env.API_PORT ?? 5000)

if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error("API_PORT must be a valid TCP port.")
}

await connectToMongoDB()

app.listen(port, () => {
  console.info(`Railway API listening on port ${port}.`)
})
