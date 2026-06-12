import { request } from "./index.js";

export const fetchProducts = () => request("/products");
export const createProduct = (payload) => request("/products", { method: "POST", body: JSON.stringify(payload) });
export const updateProduct = (id, payload) => request(`/products/${id}`, { method: "PUT", body: JSON.stringify(payload) });
export const removeProduct = (id) => request(`/products/${id}`, { method: "DELETE" });
