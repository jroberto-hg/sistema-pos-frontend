import { httpClient } from "../../../shared/axios-client";
import type { PaginatedResponse } from "../../../shared/pagination";
import type { InventoryStock, StockAdjustmentDto } from "../entities/inventory.entity";

export const inventoryRepository = {
    async getStock(params?: {
        page?: number;
        limit?: number;
        warehouseId?: number;
        productId?: number;
    }): Promise<PaginatedResponse<InventoryStock> | InventoryStock[]> {
        const response = await httpClient.get('/inventory/stock', { params });
        return response.data.data || response.data;
    },

    async adjustStock(dto: StockAdjustmentDto): Promise<InventoryStock> {
        const response = await httpClient.post('/inventory/adjust', dto);
        return response.data.data || response.data;
    },
};