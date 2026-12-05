import { trainCollection, type Train } from "./train.model.ts";

const loadAllTrains = async (): Promise<Train[]> => {
  const cursor = await trainCollection.find();
  return cursor.toArray();
}
export default {
  loadAllTrains
}

