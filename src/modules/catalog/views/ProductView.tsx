import { useEffect, useState, useCallback } from "react";

// Category
import type { Category } from "../entities/category.entity";
import { categoryRepository } from "../repositories/category.repository";

// Unit
import type { Unit } from "../entities/unit.entity";
import { unitRepository } from "../repositories/unit.repository";

// Product
import type { Product, ProductDto } from "../entities/product.entity";
import { productRepository } from "../repositories/product.repository";

export const ProductView: React.FC = () => { 
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [units, setUnits] = useState<Unit[]>([]);

    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    // Paginación
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;

    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);

    const [messageError, setMessageError] = useState<string | null>(null);
    const [messageSuccess, setMessageSuccess] = useState<string | null>(null);

    const [formData, setFormData] = useState<ProductDto>({
        sku: '',
        name: '',
        description: '',
        purchase_price: 0,
        sale_price: 0,
        stock: 0,
        category_id: 0,
        unit_id: 0
    });

    const fetchData = useCallback(async (currentPage: number) => { 
        try {
            setLoading(true);
            const [prodRes, catRes, unitRes] = await Promise.all([
                productRepository.getAll({ page: currentPage, limit }),
                categoryRepository.getAll({ page: 1, limit: 100 }),
                unitRepository.getAll({ page: 1, limit: 100 })
            ]) as [any, any, any];

            // Validamos correctamente la estructura paginada del backend
            if (prodRes && prodRes.data) {
                setProducts(prodRes.data);
                setTotalPages(prodRes.lastPage || 1);
            } else if (Array.isArray(prodRes)) {
                setProducts(prodRes);
                setTotalPages(1);
            } else {
                setProducts([]);
            }

            setCategories(Array.isArray(catRes) ? catRes : ((catRes as any)?.data || []));
            setUnits(Array.isArray(unitRes) ? unitRes : ((unitRes as any)?.data || []));
        } catch (error) {
            console.error('Error al cargar datos:', error);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    }, [limit]);

    useEffect(() => {
        fetchData(page);
    }, [page, fetchData]);

    const handleOpenModalCreate = () => {
        setMessageError(null);
        setMessageSuccess(null);
        setEditingProduct(null);
        setFormData({
            sku: '',
            name: '',
            description: '',
            purchase_price: 0,
            sale_price: 0,
            stock: 0,
            category_id: categories[0]?.id || 0,
            unit_id: units[0]?.id || 0
        });
        setShowModal(true);
    };

    const handleOpenModalEdit = (prod: Product) => {
        setMessageError(null);
        setMessageSuccess(null);
        setEditingProduct(prod);
        setFormData({
            sku: prod.sku,
            name: prod.name,
            description: prod.description || '',
            purchase_price: prod.purchase_price,
            sale_price: prod.sale_price,
            stock: prod.stock,
            category_id: prod.category_id || prod.category?.id || 0,
            unit_id: prod.unit_id || prod.unit?.id || 0
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.SyntheticEvent) => {
        e.preventDefault();
        setMessageError(null);
        setMessageSuccess(null);

        try {
            const payload = {
                ...formData,
                purchase_price: Number(formData.purchase_price),
                sale_price: Number(formData.sale_price),
                stock: Number(formData.stock),
                category_id: Number(formData.category_id),
                unit_id: Number(formData.unit_id),
            };

            let response: any;
            if (editingProduct) {
                response = await productRepository.update(editingProduct.id, payload);
                setMessageSuccess(response?.message || 'Producto actualizado exitosamente.');
            } else {
                response = await productRepository.create(payload);
                setMessageSuccess(response?.message || 'Producto registrado exitosamente.');
            }

            setFormData({
                sku: '',
                name: '',
                description: '',
                purchase_price: 0,
                sale_price: 0,
                stock: 0,
                category_id: 0,
                unit_id: 0
            });
            setEditingProduct(null);
            fetchData(page);

            setTimeout(() => {
                setShowModal(false);
                setMessageSuccess(null);
            }, 1200);
        } catch (error: any) {
            setMessageError(error.response?.data?.message || 'Error al guardar el producto.');
        }
    };

    const handleDelete = async () => {
        if (!deleteProduct) return;
        try {
            await productRepository.remove(deleteProduct.id);
            setDeleteProduct(null);
            fetchData(page);
        } catch (error: any) {
            alert(error.response?.data?.message || "No se pudo eliminar el producto.");
            setDeleteProduct(null);
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 600, margin: '0 0 4px' }}>Gestión de Productos e Inventario</h2>
                    <p style={{ color: 'var(--ink-soft)', fontSize: '14px', margin: 0 }}>Catálogo general de artículos, precios y existencias.</p>
                </div>
                <button className="btn-claro" onClick={handleOpenModalCreate}>
                    + Nuevo Producto
                </button>
            </div>

            {/* Tabla de Registros */}
            {loading ? (
                <p style={{ color: 'var(--ink-faint)' }}>Cargando productos...</p>
            ) : (
                <div className="glass-card" style={{ padding: 0, overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                        <thead>
                            <tr style={{ background: 'var(--paper)', borderBottom: '1px solid var(--rule)' }}>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>SKU</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>Nombre</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>Categoría</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>P. Compra</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>P. Venta</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>Stock</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>Unidad</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase', textAlign: 'right' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.length > 0 ? (
                                products.map((prod) => (
                                    <tr key={prod.id} style={{ borderBottom: '1px solid var(--rule)' }}>
                                        <td style={{ padding: '12px 16px' }}><span className="mono" style={{ fontSize: '12px' }}>{prod.sku}</span></td>
                                        <td style={{ padding: '12px 16px', fontWeight: 600 }}>{prod.name}</td>
                                        <td style={{ padding: '12px 16px', color: 'var(--ink-soft)' }}>{prod.category?.name || 'N/A'}</td>
                                        <td style={{ padding: '12px 16px', color: 'var(--ink-soft)' }}><span className="mono">${Number(prod.purchase_price).toFixed(2)}</span></td>
                                        <td style={{ padding: '12px 16px', fontWeight: 600 }}><span className="mono">${Number(prod.sale_price).toFixed(2)}</span></td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <span className="mono" style={{ fontWeight: 600 }}>
                                                {prod.stock}
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px 16px', color: 'var(--ink-soft)' }}>{prod.unit?.abbreviation || prod.unit?.name || 'N/A'}</td>
                                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                                            <button 
                                                onClick={() => handleOpenModalEdit(prod)} 
                                                style={{ background: 'none', border: 'none', color: 'var(--ink)', cursor: 'pointer', marginRight: '12px', fontSize: '13px', textDecoration: 'underline' }}
                                            >
                                                Editar
                                            </button>
                                            <button 
                                                onClick={() => setDeleteProduct(prod)}
                                                style={{ background: 'none', border: 'none', color: 'var(--err)', cursor: 'pointer', fontSize: '13px', textDecoration: 'underline' }}
                                            >
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={8} style={{ textAlign: 'center', padding: '24px', color: 'var(--ink-soft)' }}>
                                        No hay productos registrados.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {/* Paginación */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderTop: '1px solid var(--rule)', background: 'var(--paper)' }}>
                        <button 
                            disabled={page <= 1} 
                            onClick={() => setPage(p => p - 1)}
                            style={{ padding: '6px 14px', background: 'transparent', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', opacity: page <= 1 ? 0.4 : 1, cursor: page <= 1 ? 'not-allowed' : 'pointer', fontSize: '13px' }}
                        >
                            Anterior
                        </button>
                        <span style={{ fontSize: '13px', color: 'var(--ink-soft)' }}>
                            Página <strong>{page}</strong> de <strong>{totalPages || 1}</strong>
                        </span>
                        <button 
                            disabled={page >= totalPages} 
                            onClick={() => setPage(p => p + 1)}
                            style={{ padding: '6px 14px', background: 'transparent', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', opacity: page >= totalPages ? 0.4 : 1, cursor: page >= totalPages ? 'not-allowed' : 'pointer', fontSize: '13px' }}
                        >
                            Siguiente
                        </button>
                    </div>
                </div>
            )}

            {/* Modal de Registro / Edición */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '500px', background: 'var(--paper-raised)', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ margin: '0 0 16px', fontSize: '18px' }}>
                            {editingProduct ? 'Editar Producto' : 'Registrar Nuevo Producto'}
                        </h3>

                        {messageError && (
                            <div style={{ background: 'var(--err-bg)', color: 'var(--err)', padding: '10px 14px', borderRadius: '4px', fontSize: '13px', marginBottom: '16px', border: '1px solid var(--err)' }}>
                                {messageError}
                            </div>
                        )}

                        {messageSuccess && (
                            <div style={{ background: 'var(--ok-bg)', color: 'var(--ok)', padding: '10px 14px', borderRadius: '4px', fontSize: '13px', marginBottom: '16px', border: '1px solid var(--ok)' }}>
                                {messageSuccess}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>SKU / Código Único</label>
                                <input 
                                    type="text" 
                                    value={formData.sku} 
                                    onChange={(e) => setFormData({...formData, sku: e.target.value})} 
                                    required 
                                    style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit' }}
                                    placeholder="PROD-001"
                                />
                            </div>

                            <div>
                                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Nombre del Producto</label>
                                <input 
                                    type="text" 
                                    value={formData.name} 
                                    onChange={(e) => setFormData({...formData, name: e.target.value})} 
                                    required 
                                    style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit' }}
                                    placeholder="Refresco Cola 600ml"
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '10px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Categoría</label>
                                    <select 
                                        value={formData.category_id} 
                                        onChange={(e) => setFormData({...formData, category_id: Number(e.target.value)})}
                                        required
                                        style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit' }}
                                    >
                                        <option value={0} disabled>Seleccionar categoría</option>
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Unidad de Medida</label>
                                    <select 
                                        value={formData.unit_id} 
                                        onChange={(e) => setFormData({...formData, unit_id: Number(e.target.value)})}
                                        required
                                        style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit' }}
                                    >
                                        <option value={0} disabled>Seleccionar unidad</option>
                                        {units.map((u) => (
                                            <option key={u.id} value={u.id}>{u.name} ({u.abbreviation})</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Precio Compra ($)</label>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        value={formData.purchase_price} 
                                        onChange={(e) => setFormData({...formData, purchase_price: Number(e.target.value)})} 
                                        required 
                                        style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit' }}
                                    />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Precio Venta ($)</label>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        value={formData.sale_price} 
                                        onChange={(e) => setFormData({...formData, sale_price: Number(e.target.value)})} 
                                        required 
                                        style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit' }}
                                    />
                                </div>
                            </div>

                            <div>
                                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Stock Inicial</label>
                                <input 
                                    type="number" 
                                    value={formData.stock} 
                                    onChange={(e) => setFormData({...formData, stock: Number(e.target.value)})} 
                                    required 
                                    style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit' }}
                                />
                            </div>

                            <div>
                                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Descripción</label>
                                <textarea 
                                    value={formData.description} 
                                    onChange={(e) => setFormData({...formData, description: e.target.value})} 
                                    style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit', resize: 'vertical', minHeight: '50px' }}
                                    placeholder="Detalles del producto..."
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button type="submit" className="btn-claro" style={{ flex: 1 }}>
                                    {editingProduct ? 'Actualizar Producto' : 'Guardar Producto'}
                                </button>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '8px', background: 'transparent', border: '1px solid var(--rule)', color: 'var(--ink)', borderRadius: '3px', cursor: 'pointer' }}>Cancelar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal de Confirmación de Eliminación */}
            {deleteProduct && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '400px', background: 'var(--paper-raised)', padding: '24px', textAlign: 'center' }}>
                        <h3 style={{ margin: '0 0 8px', fontSize: '18px', color: 'var(--ink)' }}>¿Eliminar producto?</h3>
                        <p style={{ color: 'var(--ink-soft)', fontSize: '13px', margin: '0 0 20px' }}>
                            Estás a punto de eliminar <strong>"{deleteProduct.name}"</strong>. Esta acción no se puede deshacer.
                        </p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button 
                                onClick={handleDelete} 
                                style={{ flex: 1, padding: '8px', background: 'var(--err)', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer', fontWeight: 600 }}
                            >
                                Sí, eliminar
                            </button>
                            <button 
                                onClick={() => setDeleteProduct(null)} 
                                style={{ flex: 1, padding: '8px', background: 'transparent', border: '1px solid var(--rule)', color: 'var(--ink)', borderRadius: '3px', cursor: 'pointer' }}
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};