import { httpClient } from "../../../shared/axios-client";
import type { Unit, UnitDto } from "../entities/unit.entity";
import type { PaginatedResponse } from "../entities/product.entity";

export const unitRepository = {
    async getAll(params?: { page: number; limit: number }): Promise<PaginatedResponse<Unit>> {
        const response = await httpClient.get('/catalog/units', { params });
        return response.data;
    },

    async create(dto: UnitDto): Promise<Unit> {
        const response = await httpClient.post('/catalog/units', dto);
        return response.data.data || response.data;
    },

    async update(id: number, dto: Partial<UnitDto>): Promise<Unit> {
        const response = await httpClient.patch(`/catalog/units/${id}`, dto);
        return response.data.data || response.data;
    },

    async remove(id: number): Promise<void> {
        await httpClient.delete(`/catalog/units/${id}`);
    }
};