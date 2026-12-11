import express, {
  type ErrorRequestHandler,
  type Express,
  type Request,
  type Response,
} from "express"

import router from "./routes/index.ts"

const app: Express = express()

app.use("/api/v1", router)

app.get("/", (_req: Request, res: Response) => {
  res.status(200).send("Railway API")
})

const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.too.large"
  ) {
    res.status(413).type("application/problem+json").json({
      type: "about:blank",
      title: "Payload too large",
      status: 413,
      code: "PAYLOAD_TOO_LARGE",
    })
    return
  }

  if (error instanceof SyntaxError) {
    res.status(400).type("application/problem+json").json({
      type: "about:blank",
      title: "Malformed JSON",
      status: 400,
      code: "MALFORMED_JSON",
    })
    return
  }

  console.error("API request failed", {
    errorName: error instanceof Error ? error.name : "UnknownError",
  })
  res.status(500).type("application/problem+json").json({
    type: "about:blank",
    title: "Internal server error",
    status: 500,
    code: "INTERNAL_ERROR",
  })
}

app.use(errorHandler)

export default app