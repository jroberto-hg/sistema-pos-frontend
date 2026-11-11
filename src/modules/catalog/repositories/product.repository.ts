import { httpClient } from "../../../shared/axios-client";
import type { PaginatedResponse } from "../../../shared/pagination";
import type { Product, ProductDto } from "../entities/product.entity";

export const productRepository = {
    async getAll(params?: { page: number; limit: number }): Promise<PaginatedResponse<Product>> {
        const response = await httpClient.get('/catalog/products', { params });
        return response.data;
    },

    async create(dto: ProductDto): Promise<Product> {
        const response = await httpClient.post('/catalog/products', dto);
        return response.data.data || response.data;
    },

    async update(id: number, dto: Partial<ProductDto>): Promise<Product> {
        const response = await httpClient.patch(`/catalog/products/${id}`, dto);
        return response.data.data || response.data;
    },

    async remove(id: number): Promise<void> {
        await httpClient.delete(`/catalog/products/${id}`);
    }
};