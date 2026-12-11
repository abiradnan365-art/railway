import express from "express"
import { Router } from "express";

import { requireInternalOperator } from "../../platform/internal-identity.middleware.ts"
import { createTrain, getOwnTrains } from "./train.controller.ts"

export const trainRouter = Router();

trainRouter.get("/", requireInternalOperator("trains:read"), getOwnTrains)
trainRouter.post(
  "/",
  requireInternalOperator("trains:write"),
  (req, res, next) => {
    if (!req.is("application/json")) {
      res.status(415).type("application/problem+json").json({
        type: "about:blank",
        title: "JSON content type required",
        status: 415,
        code: "UNSUPPORTED_MEDIA_TYPE",
      })
      return
    }

    next()
  },
  express.json({ limit: "20kb", strict: true }),
  createTrain
)