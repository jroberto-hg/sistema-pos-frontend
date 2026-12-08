import React, { useEffect, useState } from 'react';
import { reportRepository } from '../repositories/report.repository';
import type { SalesSummaryReport } from '../entities/report.entity';

export const ReportView: React.FC = () => {
    const [summary, setSummary] = useState<SalesSummaryReport>({ totalSales: 0, totalRevenue: 0 });
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [loading, setLoading] = useState(false);

    const fetchReport = async () => {
        setLoading(true);
        try {
            const data = await reportRepository.getSalesSummary({
                startDate: startDate || undefined,
                endDate: endDate || undefined,
            });
            setSummary(data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReport();
    }, []);

    const handleFilter = (e: React.FormEvent) => {
        e.preventDefault();
        fetchReport();
    };

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Reportes de Ventas</h1>

            <form onSubmit={handleFilter} className="flex flex-wrap items-end gap-3 rounded-lg border bg-white p-4 shadow-sm">
                <div>
                    <label className="block text-xs font-medium text-gray-600">Fecha inicio</label>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="mt-1 rounded border px-3 py-2 text-sm"
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-600">Fecha fin</label>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="mt-1 rounded border px-3 py-2 text-sm"
                    />
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                    {loading ? 'Consultando...' : 'Filtrar'}
                </button>
            </form>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Total de Ventas</p>
                    <p className="mt-1 text-2xl font-bold text-gray-800">{summary.totalSales}</p>
                </div>
                <div className="rounded-lg border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Ingresos Totales</p>
                    <p className="mt-1 text-2xl font-bold text-green-600">${Number(summary.totalRevenue || 0).toFixed(2)}</p>
                </div>
                <div className="rounded-lg border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Ticket Promedio</p>
                    <p className="mt-1 text-2xl font-bold text-blue-600">
                        ${Number(summary.averageTicket ?? (summary.totalSales ? summary.totalRevenue / summary.totalSales : 0)).toFixed(2)}
                    </p>
                </div>
                <div className="rounded-lg border bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Ventas Canceladas</p>
                    <p className="mt-1 text-2xl font-bold text-red-600">{summary.cancelledSales ?? 0}</p>
                </div>
            </div>
        </div>
    );
};