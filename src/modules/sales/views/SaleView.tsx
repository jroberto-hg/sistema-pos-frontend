import { useEffect, useState } from "react";
import type { Sale } from "../entities/sale.entity";
import { saleRepository } from "../repositories/sale.repository";

export const SaleView: React.FC = () => { 
    const [sales, setSales] = useState<Sale[]>([]);
    const [loading, setLoading] = useState(false);

    const [paymentMethod, setPaymentMethod] = useState('CASH');
    const [customerId, setCustomerId] = useState('');
    const [productId, setProductId] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [items, setItems] = useState<{ product_id: number; quantity: number }[]>([]);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await saleRepository.getAll({ page: 1, limit: 20 });
            setSales(res.data || []);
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

    const handleCreateSale = async (e: React.FormEvent) => {
        e.preventDefault();
        if (items.length === 0) return;
        await saleRepository.create({
            payment_method: paymentMethod,
            customer_id: customerId ? Number(customerId) : null,
            items,
        });
        setItems([]);
        setCustomerId('');
        await loadData();
    };

    const handleCancelSale = async (id: number) => {
        if (!window.confirm(`¿Cancelar la venta #${id}? Se devolverá el stock al inventario.`)) return;
        await saleRepository.cancel(id);
        await loadData();
    };

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Ventas / Punto de Venta</h1>

            <form onSubmit={handleCreateSale} className="space-y-4 rounded-lg border bg-white p-4 shadow-sm">
                <div className="flex flex-wrap gap-3">
                    <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="rounded border px-3 py-2 text-sm"
                    >
                        <option value="CASH">Efectivo</option>
                        <option value="CARD">Tarjeta</option>
                        <option value="TRANSFER">Transferencia</option>
                    </select>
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
                        + Agregar al carrito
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
                    className="rounded bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                >
                    Completar Venta
                </button>
            </form>

            <div className="overflow-x-auto rounded-lg border bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-gray-600">
                        <tr>
                            <th className="px-4 py-3">Venta #</th>
                            <th className="px-4 py-3">Cliente</th>
                            <th className="px-4 py-3">Método Pago</th>
                            <th className="px-4 py-3">Estado</th>
                            <th className="px-4 py-3 text-right">Total</th>
                            <th className="px-4 py-3 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {loading ? (
                            <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-500">Cargando ventas...</td></tr>
                        ) : sales.length === 0 ? (
                            <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-500">No hay ventas registradas.</td></tr>
                        ) : (
                            sales.map((s) => (
                                <tr key={s.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium">#{s.id}</td>
                                    <td className="px-4 py-3">{s.customer?.name || 'Público general'}</td>
                                    <td className="px-4 py-3">{s.payment_method}</td>
                                    <td className="px-4 py-3">
                                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                            s.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                                        }`}>
                                            {s.status || 'COMPLETED'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right font-semibold">${Number(s.total).toFixed(2)}</td>
                                    <td className="px-4 py-3 text-right">
                                        {s.status !== 'CANCELLED' && (
                                            <button
                                                onClick={() => handleCancelSale(s.id)}
                                                className="rounded border border-red-200 px-2.5 py-1 text-xs text-red-600 hover:bg-red-50"
                                            >
                                                Cancelar
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};