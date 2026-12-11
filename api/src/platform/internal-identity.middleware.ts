import type { RequestHandler } from "express"

import {
  verifyInternalIdentityToken,
  type TrainScope,
} from "./internal-identity.ts"

export function requireInternalOperator(
  requiredScope: TrainScope
): RequestHandler {
  return (req, res, next) => {
    const secret = process.env.INTERNAL_API_SECRET

    if (!secret || secret.length < 32) {
      res.status(503).type("application/problem+json").json({
        type: "about:blank",
        title: "Service unavailable",
        status: 503,
        code: "INTERNAL_AUTH_NOT_CONFIGURED",
      })
      return
    }

    const authorization = req.get("authorization")
    const token = authorization?.match(/^Bearer ([A-Za-z0-9._-]+)$/)?.[1]
    const operatorId = token
      ? verifyInternalIdentityToken(token, secret, requiredScope)
      : null

    if (!operatorId) {
      res.status(401).type("application/problem+json").json({
        type: "about:blank",
        title: "Unauthorized",
        status: 401,
        code: "INVALID_INTERNAL_IDENTITY",
      })
      return
    }

    res.locals.operatorId = operatorId
    next()
  }
}
