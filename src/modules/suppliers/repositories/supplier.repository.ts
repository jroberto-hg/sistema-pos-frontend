import { httpClient } from "../../../shared/axios-client";
import type { PaginatedResponse } from "../../../shared/pagination";
import type { Supplier, SupplierDto } from "../entities/supplier.entity";

export const supplierRepository = {
    async getAll(params?: { page: number; limit: number }): Promise<PaginatedResponse<Supplier>> {
        const response = await httpClient.get('/suppliers', { params });
        return response.data.data || response.data;
    },

    async getById(id: number): Promise<Supplier> {
        const response = await httpClient.get(`/suppliers/${id}`);
        return response.data.data || response.data;
    },

    async create(dto: SupplierDto): Promise<Supplier> {
        const response = await httpClient.post('/suppliers', dto);
        return response.data.data || response.data;
    },

    async update(id: number, dto: Partial<SupplierDto>): Promise<Supplier> {
        const response = await httpClient.patch(`/suppliers/${id}`, dto);
        return response.data.data || response.data;
    },

    async remove(id: number): Promise<void> {
        await httpClient.delete(`/suppliers/${id}`);
    },
};