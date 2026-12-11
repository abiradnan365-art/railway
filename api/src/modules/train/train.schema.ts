export const TRAIN_STATUSES = [
  "active",
  "cancelled",
  "temporarily-unavailable",
] as const

export const OPERATING_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const

export type TrainStatus = (typeof TRAIN_STATUSES)[number]
export type OperatingDay = (typeof OPERATING_DAYS)[number]

export interface TrainInput {
  name: string
  number: string
  origin: string
  destination: string
  intermediateStops: string
  operatingDays: OperatingDay[]
  departureTime: string
  arrivalTime: string
  coachClasses: string
  sampleFares: string
  sampleAvailability: string
  status: TrainStatus | null
}
