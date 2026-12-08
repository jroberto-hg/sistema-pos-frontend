export interface SalesSummaryReport {
    totalSales: number;
    totalRevenue: number;
    cancelledSales?: number;
    averageTicket?: number;
}

export interface ReportFilters {
    startDate?: string;
    endDate?: string;
    warehouseId?: number;
}