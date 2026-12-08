import React, { useEffect, useState } from 'react';
import { supplierRepository } from '../../suppliers/repositories/supplier.repository';
import type { Supplier } from '../../suppliers/entities/supplier.entity';
import type { Purchase } from '../entities/purcharse.entity';
import { purchaseRepository } from '../repositorties/purcharse.repository';

export const PurchaseView: React.FC = () => {
    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [loading, setLoading] = useState(false);

    const [supplierId, setSupplierId] = useState('');
    const [productId, setProductId] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [unitPrice, setUnitPrice] = useState('');
    const [items, setItems] = useState<{ product_id: number; quantity: number; unit_price: number }[]>([]);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await purchaseRepository.getAll({ page: 1, limit: 20 });
            setPurchases(res.data || []);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        supplierRepository.getAll({ page: 1, limit: 50 }).then((res) => setSuppliers(res.data || []));
        loadData();
    }, []);

    const handleAddItem = () => {
        if (!productId || !quantity || !unitPrice) return;
        setItems((prev) => [
            ...prev,
            { product_id: Number(productId), quantity: Number(quantity), unit_price: Number(unitPrice) },
        ]);
        setProductId('');
        setQuantity('1');
        setUnitPrice('');
    };

    const handleCreatePurchase = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!supplierId || items.length === 0) return;
        await purchaseRepository.create({
            supplier_id: Number(supplierId),
            items,
        });
        setSupplierId('');
        setItems([]);
        await loadData();
    };

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Compras a Proveedores</h1>

            <form onSubmit={handleCreatePurchase} className="space-y-4 rounded-lg border bg-white p-4 shadow-sm">
                <div className="flex flex-wrap gap-3">
                    <select
                        value={supplierId}
                        onChange={(e) => setSupplierId(e.target.value)}
                        required
                        className="rounded border px-3 py-2 text-sm min-w-[220px]"
                    >
                        <option value="">Seleccionar proveedor *</option>
                        {suppliers.map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                    </select>
                </div>

                <div className="flex flex-wrap gap-2 items-center">
                    <input
                        type="number"
                        placeholder="ID Producto"
                        value={productId}
                        onChange={(e) => setProductId(e.target.value)}
                        className="w-32 rounded border px-3 py-2 text-sm"
                    />
                    <input
                        type="number"
                        placeholder="Cantidad"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        className="w-28 rounded border px-3 py-2 text-sm"
                    />
                    <input
                        type="number"
                        step="0.01"
                        placeholder="Costo unitario"
                        value={unitPrice}
                        onChange={(e) => setUnitPrice(e.target.value)}
                        className="w-36 rounded border px-3 py-2 text-sm"
                    />
                    <button
                        type="button"
                        onClick={handleAddItem}
                        className="rounded border border-blue-600 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50"
                    >
                        + Agregar partida
                    </button>
                </div>

                {items.length > 0 && (
                    <div className="rounded bg-gray-50 p-3 text-sm">
                        <p className="mb-2 font-medium">Partidas agregadas ({items.length}):</p>
                        <ul className="space-y-1">
                            {items.map((it, idx) => (
                                <li key={idx} className="flex justify-between">
                                    <span>Producto #{it.product_id} — {it.quantity} uds x ${it.unit_price.toFixed(2)}</span>
                                    <button
                                        type="button"
                                        onClick={() => setItems(items.filter((_, i) => i !== idx))}
                                        className="text-xs text-red-600"
                                    >
                                        Quitar
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={items.length === 0}
                    className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    Registrar Compra
                </button>
            </form>

            <div className="overflow-x-auto rounded-lg border bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-gray-600">
                        <tr>
                            <th className="px-4 py-3">ID</th>
                            <th className="px-4 py-3">Proveedor</th>
                            <th className="px-4 py-3">Partidas</th>
                            <th className="px-4 py-3 text-right">Total</th>
                            <th className="px-4 py-3">Fecha</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {loading ? (
                            <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">Cargando compras...</td></tr>
                        ) : purchases.length === 0 ? (
                            <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">No hay compras registradas.</td></tr>
                        ) : (
                            purchases.map((p) => (
                                <tr key={p.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3">#{p.id}</td>
                                    <td className="px-4 py-3 font-medium">{p.supplier?.name || `Proveedor #${p.supplier_id}`}</td>
                                    <td className="px-4 py-3">{p.details?.length ?? 0} productos</td>
                                    <td className="px-4 py-3 text-right font-semibold">${Number(p.total).toFixed(2)}</td>
                                    <td className="px-4 py-3 text-gray-500">{p.created_at ? new Date(p.created_at).toLocaleDateString() : '-'}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};