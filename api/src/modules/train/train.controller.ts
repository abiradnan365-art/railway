import type { RequestHandler } from "express"

import { createOperatorTrain, listOperatorTrains } from "./train.service.ts"
import { parseTrainInput } from "./train.validation.ts"

export const getOwnTrains: RequestHandler = async (_req, res) => {
  const trains = await listOperatorTrains(res.locals.operatorId)

  res
    .set("Cache-Control", "no-store")
    .status(200)
    .json({ data: trains })
}

export const createTrain: RequestHandler = async (req, res) => {
  const input = parseTrainInput(req.body)

  if (!input) {
    res.status(422).type("application/problem+json").json({
      type: "about:blank",
      title: "Invalid train information",
      status: 422,
      code: "INVALID_TRAIN",
    })
    return
  }

  const train = await createOperatorTrain(res.locals.operatorId, input)

  res
    .set("Cache-Control", "no-store")
    .status(201)
    .json({ data: train })
}
