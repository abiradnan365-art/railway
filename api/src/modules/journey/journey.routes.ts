import { Router } from "express"

import { demoTrainFixtures } from "./journey.fixtures.ts"

export const journeyRouter = Router()

journeyRouter.get("/catalog", (_request, response) => {
  response
    .set("Cache-Control", "no-store")
    .json({
      dataMode: "DEMONSTRATION",
      totalCount: demoTrainFixtures.length,
      trains: demoTrainFixtures,
    })
})
