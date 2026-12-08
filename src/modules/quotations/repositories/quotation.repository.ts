import type { PaginatedResponse } from "../../../shared/pagination";

export const quotationRepository = {
    async getAll(params?: { page: number; limit: number }): Promise<PaginatedResponse<Quotation>> {
        const response = await httpClient.get('/quotations', { params });
        return response.data.data || response.data;
    },

    async getById(id: number): Promise<Quotation> {
        const response = await httpClient.get(`/quotations/${id}`);
        return response.data.data || response.data;
    },

    async create(dto: QuotationDto): Promise<Quotation> {
        const response = await httpClient.post('/quotations', dto);
        return response.data.data || response.data;
    },
};