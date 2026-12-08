import { httpClient } from "../../../shared/axios-client";
import type { PaginatedResponse } from "../../../shared/pagination";

export const purchaseRepository = {
    async getAll(params?: { page: number; limit: number }): Promise<PaginatedResponse<Purchase>> {
        const response = await httpClient.get('/purchases', { params });
        return response.data.data || response.data;
    },

    async getById(id: number): Promise<Purchase> {
        const response = await httpClient.get(`/purchases/${id}`);
        return response.data.data || response.data;
    },

    async create(dto: PurchaseDto): Promise<Purchase> {
        const response = await httpClient.post('/purchases', dto);
        return response.data.data || response.data;
    },
};