import { httpClient } from "../../../shared/axios-client";

export const saleRepository = {
    async getAll(params?: { page: number; limit: number }): Promise<PaginatedResponse<Sale>> {
        const response = await httpClient.get('/sales', { params });
        return response.data.data || response.data;
    },

    async getById(id: number): Promise<Sale> {
        const response = await httpClient.get(`/sales/${id}`);
        return response.data.data || response.data;
    },

    async create(dto: SaleDto): Promise<Sale> {
        const response = await httpClient.post('/sales', dto);
        return response.data.data || response.data;
    },

    async cancel(id: number): Promise<Sale> {
        const response = await httpClient.patch(`/sales/${id}/cancel`);
        return response.data.data || response.data;
    },
};