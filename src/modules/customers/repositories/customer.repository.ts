import { httpClient } from "../../../shared/axios-client";
import type { PaginatedResponse } from "../../../shared/pagination";
import type { Customer, CustomerDto } from "../entities/customer.entity";

export const customerRepository = {
    async getAll(params?: { page: number; limit: number }): Promise<PaginatedResponse<Customer>> {
        const response = await httpClient.get('/catalog/customers', { params });
        return response.data;
    },

    async create(dto: CustomerDto): Promise<Customer> {
        const response = await httpClient.post('/catalog/customers', dto);
        return response.data.data || response.data;
    },

    async update(id: number, dto: Partial<CustomerDto>): Promise<Customer> {
        const response = await httpClient.patch(`/catalog/customers/${id}`, dto);
        return response.data.data || response.data;
    },

    async remove(id: number): Promise<void> {
        await httpClient.delete(`/catalog/customers/${id}`);
    }
}