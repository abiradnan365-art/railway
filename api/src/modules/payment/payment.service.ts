import { paymentCollectionName } from "./payment.model.ts";


const loadAllPayments = async () => {
    const cursor =  paymentCollectionName.find({});
    const result = await cursor.toArray();
    return result;
}

export default {
    loadAllPayments
}