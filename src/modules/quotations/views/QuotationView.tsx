import React, { useEffect, useState } from 'react';
import { quotationRepository } from '../repositories/quotation.repository';
import type { Quotation } from '../entities/quotation.entity';

export const QuotationView: React.FC = () => {
    const [quotations, setQuotations] = useState<Quotation[]>([]);
    const [loading, setLoading] = useState(false);

    const [customerId, setCustomerId] = useState('');
    const [productId, setProductId] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [items, setItems] = useState<{ product_id: number; quantity: number }[]>([]);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await quotationRepository.getAll({ page: 1, limit: 20 });
            setQuotations(res.data || []);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleAddItem = () => {
        if (!productId || !quantity) return;
        setItems((prev) => [...prev, { product_id: Number(productId), quantity: Number(quantity) }]);
        setProductId('');
        setQuantity('1');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (items.length === 0) return;
        await quotationRepository.create({
            customer_id: customerId ? Number(customerId) : null,
            items,
        });
        setCustomerId('');
        setItems([]);
        await loadData();
    };

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Cotizaciones</h1>

            <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border bg-white p-4 shadow-sm">
                <div className="flex flex-wrap gap-3">
                    <input
                        type="number"
                        placeholder="ID Cliente (opcional)"
                        value={customerId}
                        onChange={(e) => setCustomerId(e.target.value)}
                        className="w-48 rounded border px-3 py-2 text-sm"
                    />
                    <input
                        type="number"
                        placeholder="ID Producto"
                        value={productId}
                        onChange={(e) => setProductId(e.target.value)}
                        className="w-36 rounded border px-3 py-2 text-sm"
                    />
                    <input
                        type="number"
                        placeholder="Cantidad"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        className="w-28 rounded border px-3 py-2 text-sm"
                    />
                    <button
                        type="button"
                        onClick={handleAddItem}
                        className="rounded border border-blue-600 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50"
                    >
                        + Agregar producto
                    </button>
                </div>

                {items.length > 0 && (
                    <div className="rounded bg-gray-50 p-3 text-sm">
                        {items.map((it, idx) => (
                            <div key={idx} className="flex justify-between py-1">
                                <span>Producto #{it.product_id} — {it.quantity} uds</span>
                                <button
                                    type="button"
                                    onClick={() => setItems(items.filter((_, i) => i !== idx))}
                                    className="text-xs text-red-600"
                                >
                                    Quitar
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={items.length === 0}
                    className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    Generar Cotización
                </button>
            </form>

            <div className="overflow-x-auto rounded-lg border bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-gray-600">
                        <tr>
                            <th className="px-4 py-3">Folio / ID</th>
                            <th className="px-4 py-3">Cliente</th>
                            <th className="px-4 py-3">Artículos</th>
                            <th className="px-4 py-3 text-right">Total</th>
                            <th className="px-4 py-3">Fecha</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {loading ? (
                            <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">Cargando cotizaciones...</td></tr>
                        ) : quotations.length === 0 ? (
                            <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">No hay cotizaciones registradas.</td></tr>
                        ) : (
                            quotations.map((q) => (
                                <tr key={q.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium">#{q.id}</td>
                                    <td className="px-4 py-3">{q.customer?.name || 'Público en general'}</td>
                                    <td className="px-4 py-3">{q.items?.length ?? 0} productos</td>
                                    <td className="px-4 py-3 text-right font-semibold">${Number(q.total).toFixed(2)}</td>
                                    <td className="px-4 py-3 text-gray-500">{q.created_at ? new Date(q.created_at).toLocaleDateString() : '-'}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};