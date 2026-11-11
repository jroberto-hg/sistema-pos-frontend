import { httpClient } from "../../../shared/axios-client";
import type { PaginatedResponse } from "../../../shared/pagination";
import type { Category, CategoryDto } from "../entities/category.entity";

export const categoryRepository = {
    async getAll(params?: { page: number; limit: number }): Promise<PaginatedResponse<Category>> {
        const response = await httpClient.get('/catalog/categories', { params });
        return response.data;
    },

    async create(dto: CategoryDto): Promise<Category> {
        const response = await httpClient.post('/catalog/categories', dto);
        return response.data.data || response.data;
    },

    async update(id: number, dto: Partial<CategoryDto>): Promise<Category> {
        const response = await httpClient.patch(`/catalog/categories/${id}`, dto);
        return response.data.data || response.data;
    },

    async remove(id: number): Promise<void> {
        await httpClient.delete(`/catalog/categories/${id}`);
    }
};