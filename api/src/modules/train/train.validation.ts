import {
  OPERATING_DAYS,
  TRAIN_STATUSES,
  type OperatingDay,
  type TrainInput,
  type TrainStatus,
} from "./train.schema.ts"

const TEXT_LIMITS = {
  name: 160,
  number: 80,
  origin: 160,
  destination: 160,
  intermediateStops: 4000,
  departureTime: 5,
  arrivalTime: 5,
  coachClasses: 4000,
  sampleFares: 4000,
  sampleAvailability: 4000,
} as const

const TRAIN_FIELDS = Object.keys(TEXT_LIMITS).concat(
  "operatingDays",
  "status"
)

export function parseTrainInput(value: unknown): TrainInput | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null
  }

  const record = value as Record<string, unknown>

  if (
    Object.keys(record).length !== TRAIN_FIELDS.length ||
    Object.keys(record).some((key) => !TRAIN_FIELDS.includes(key))
  ) {
    return null
  }

  for (const [field, maxLength] of Object.entries(TEXT_LIMITS)) {
    const fieldValue = record[field]
    if (
      typeof fieldValue !== "string" ||
      fieldValue.length > maxLength ||
      (field.endsWith("Time") &&
        fieldValue !== "" &&
        !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(fieldValue))
    ) {
      return null
    }
  }

  if (
    !Array.isArray(record.operatingDays) ||
    record.operatingDays.length > OPERATING_DAYS.length ||
    record.operatingDays.some(
      (day) =>
        typeof day !== "string" ||
        !OPERATING_DAYS.includes(day as OperatingDay)
    ) ||
    new Set(record.operatingDays).size !== record.operatingDays.length
  ) {
    return null
  }

  if (
    record.status !== null &&
    (typeof record.status !== "string" ||
      !TRAIN_STATUSES.includes(record.status as TrainStatus))
  ) {
    return null
  }

  return {
    name: record.name as string,
    number: record.number as string,
    origin: record.origin as string,
    destination: record.destination as string,
    intermediateStops: record.intermediateStops as string,
    operatingDays: record.operatingDays as OperatingDay[],
    departureTime: record.departureTime as string,
    arrivalTime: record.arrivalTime as string,
    coachClasses: record.coachClasses as string,
    sampleFares: record.sampleFares as string,
    sampleAvailability: record.sampleAvailability as string,
    status: record.status as TrainStatus | null,
  }
}
