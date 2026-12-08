import { httpClient } from "../../../shared/axios-client";

export const reportRepository = {
    async getSalesSummary(params?: ReportFilters): Promise<SalesSummaryReport> {
        const response = await httpClient.get('/reports/sales-summary', { params });
        return response.data.data || response.data;
    },
};