import React, { useEffect, useState } from 'react';
import { transferRepository } from '../repositories/transfer.repository';
import { warehouseRepository } from '../../warehouse/repositories/warehouse.repository';
import type { Transfer } from '../entities/transfer.entity';
import type { Warehouse } from '../../warehouse/entities/warehouse.entity';

export const TransferView: React.FC = () => {
    const [transfers, setTransfers] = useState<Transfer[]>([]);
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [loading, setLoading] = useState(false);

    const [originId, setOriginId] = useState('');
    const [destinationId, setDestinationId] = useState('');
    const [notes, setNotes] = useState('');
    const [productId, setProductId] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [items, setItems] = useState<{ product_id: number; quantity: number }[]>([]);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await transferRepository.getAll({ page: 1, limit: 20 });
            setTransfers(res.data || []);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        warehouseRepository.getAll({ page: 1, limit: 50 }).then((res) => setWarehouses(res.data || []));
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
        if (!originId || !destinationId || originId === destinationId || items.length === 0) return;
        await transferRepository.create({
            origin_warehouse_id: Number(originId),
            destination_warehouse_id: Number(destinationId),
            notes,
            items,
        });
        setOriginId('');
        setDestinationId('');
        setNotes('');
        setItems([]);
        await loadData();
    };

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Traspasos entre Almacenes</h1>

            <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border bg-white p-4 shadow-sm">
                <div className="flex flex-wrap gap-3">
                    <select
                        value={originId}
                        onChange={(e) => setOriginId(e.target.value)}
                        required
                        className="rounded border px-3 py-2 text-sm"
                    >
                        <option value="">Almacén Origen *</option>
                        {warehouses.map((w) => (
                            <option key={w.id} value={w.id}>{w.name}</option>
                        ))}
                    </select>
                    <select
                        value={destinationId}
                        onChange={(e) => setDestinationId(e.target.value)}
                        required
                        className="rounded border px-3 py-2 text-sm"
                    >
                        <option value="">Almacén Destino *</option>
                        {warehouses.map((w) => (
                            <option key={w.id} value={w.id}>{w.name}</option>
                        ))}
                    </select>
                    <input
                        type="text"
                        placeholder="Notas del traspaso"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="flex-1 min-w-[200px] rounded border px-3 py-2 text-sm"
                    />
                </div>

                <div className="flex flex-wrap gap-2 items-center">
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
                    disabled={items.length === 0 || originId === destinationId}
                    className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    Ejecutar Traspaso
                </button>
            </form>

            <div className="overflow-x-auto rounded-lg border bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-gray-600">
                        <tr>
                            <th className="px-4 py-3">ID</th>
                            <th className="px-4 py-3">Origen</th>
                            <th className="px-4 py-3">Destino</th>
                            <th className="px-4 py-3">Artículos</th>
                            <th className="px-4 py-3">Fecha</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {loading ? (
                            <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">Cargando traspasos...</td></tr>
                        ) : transfers.length === 0 ? (
                            <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">No hay traspasos registrados.</td></tr>
                        ) : (
                            transfers.map((t) => (
                                <tr key={t.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium">#{t.id}</td>
                                    <td className="px-4 py-3">{t.origin_warehouse?.name || `Almacén #${t.origin_warehouse_id}`}</td>
                                    <td className="px-4 py-3">{t.destination_warehouse?.name || `Almacén #${t.destination_warehouse_id}`}</td>
                                    <td className="px-4 py-3">{t.details?.length ?? 0} productos</td>
                                    <td className="px-4 py-3 text-gray-500">{t.created_at ? new Date(t.created_at).toLocaleDateString() : '-'}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};