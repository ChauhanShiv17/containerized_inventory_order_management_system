import { request } from "./index.js";

export const fetchOrders = () => request("/orders");
export const fetchOrderById = (id) => request(`/orders/${id}`);
export const createOrder = (payload) => request("/orders", { method: "POST", body: JSON.stringify(payload) });
export const removeOrder = (id) => request(`/orders/${id}`, { method: "DELETE" });
