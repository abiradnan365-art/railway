import assert from "node:assert/strict"
import test from "node:test"

import { parseTrainInput } from "./train.validation.ts"

const validTrain = {
  name: "Demo Express",
  number: "DEMO-01",
  origin: "Sample Origin",
  destination: "Sample Destination",
  intermediateStops: "Sample Stop — 10:30",
  operatingDays: ["Monday", "Friday"],
  departureTime: "08:00",
  arrivalTime: "14:30",
  coachClasses: "Sample class",
  sampleFares: "BDT 500",
  sampleAvailability: "42 sample seats",
  status: "active",
}

test("accepts the train form's exact fictional-data shape", () => {
  assert.deepEqual(parseTrainInput(validTrain), validTrain)
})

test("rejects unknown fields, including client-supplied ownership", () => {
  assert.equal(parseTrainInput({ ...validTrain, createdBy: "another-user" }), null)
})

test("rejects invalid status, operating days, and times", () => {
  assert.equal(parseTrainInput({ ...validTrain, status: "running" }), null)
  assert.equal(parseTrainInput({ ...validTrain, operatingDays: ["Funday"] }), null)
  assert.equal(parseTrainInput({ ...validTrain, departureTime: "25:00" }), null)
})

test("allows empty form fields without inventing required-field rules", () => {
  const emptyTrain = {
    name: "",
    number: "",
    origin: "",
    destination: "",
    intermediateStops: "",
    operatingDays: [],
    departureTime: "",
    arrivalTime: "",
    coachClasses: "",
    sampleFares: "",
    sampleAvailability: "",
    status: null,
  }

  assert.deepEqual(parseTrainInput(emptyTrain), emptyTrain)
})
