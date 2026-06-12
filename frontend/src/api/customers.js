import { request } from "./index.js";

export const fetchCustomers = () => request("/customers");
export const createCustomer = (payload) => request("/customers", { method: "POST", body: JSON.stringify(payload) });
export const removeCustomer = (id) => request(`/customers/${id}`, { method: "DELETE" });
