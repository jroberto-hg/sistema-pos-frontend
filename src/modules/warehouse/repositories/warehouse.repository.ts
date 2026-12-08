import { httpClient } from "../../../shared/axios-client";
import type { PaginatedResponse } from "../../../shared/pagination";
import type { Warehouse, WarehouseDto } from "../entities/warehouse.entity";

export const warehouseRepository = {
    async getAll(params?: { page: number; limit: number }): Promise<PaginatedResponse<Warehouse>> {
        const response = await httpClient.get('/catalog/warehouses', { params });
        return response.data.data || response.data;
    },

    async getById(id: number): Promise<Warehouse> {
        const response = await httpClient.get(`/catalog/warehouses/${id}`);
        return response.data.data || response.data;
    },

    async create(dto: WarehouseDto): Promise<Warehouse> {
        const response = await httpClient.post('/catalog/warehouses', dto);
        return response.data.data || response.data;
    },

    async update(id: number, dto: Partial<WarehouseDto>): Promise<Warehouse> {
        const response = await httpClient.patch(`/catalog/warehouses/${id}`, dto);
        return response.data.data || response.data;
    },

    async remove(id: number): Promise<void> {
        await httpClient.delete(`/catalog/warehouses/${id}`);
    },
};