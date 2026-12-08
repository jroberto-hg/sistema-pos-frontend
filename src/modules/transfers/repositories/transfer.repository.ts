import { httpClient } from "../../../shared/axios-client";
import type { PaginatedResponse } from "../../../shared/pagination";

export const transferRepository = {
    async getAll(params?: { page: number; limit: number }): Promise<PaginatedResponse<Transfer>> {
        const response = await httpClient.get('/transfers', { params });
        return response.data.data || response.data;
    },

    async getById(id: number): Promise<Transfer> {
        const response = await httpClient.get(`/transfers/${id}`);
        return response.data.data || response.data;
    },

    async create(dto: TransferDto): Promise<Transfer> {
        const response = await httpClient.post('/transfers', dto);
        return response.data.data || response.data;
    },
};