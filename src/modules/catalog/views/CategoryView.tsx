import { useEffect, useState, useCallback } from "react";
import type { Category, CategoryDto } from "../entities/category.entity";
import { categoryRepository } from "../repositories/category.repository";

export const CategoryView: React.FC = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    // Paginación
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;

    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [deleteCategory, setDeleteCategory] = useState<Category | null>(null);

    // Mensajes
    const [messageError, setMessageError] = useState<string | null>(null);
    const [messageSuccess, setMessageSuccess] = useState<string | null>(null);

    const [formData, setFormData] = useState<CategoryDto>({
        name: '',
        description: ''
    });

    const fetchCategories = useCallback(async (currentPage: number) => {
        setLoading(true);
        try {
            const response: any = await categoryRepository.getAll({ page: currentPage, limit });
            
            if (response && response.data) {
                setCategories(response.data);
                setTotalPages(response.lastPage || 1);
            } else if (Array.isArray(response)) {
                setCategories(response);
                setTotalPages(1);
            } else {
                setCategories([]);
            }
        } catch (error) {
            console.error('Error al cargar categorías:', error);
            setCategories([]);
        } finally {
            setLoading(false);
        }
    }, [limit]);

    useEffect(() => {
        fetchCategories(page);
    }, [page, fetchCategories]);

    const handleOpenModalCreate = () => {
        setMessageError(null);
        setMessageSuccess(null);
        setEditingCategory(null);
        setFormData({ name: '', description: '' });
        setShowModal(true);
    };

    const handleOpenModalEdit = (cat: Category) => {
        setMessageError(null);
        setMessageSuccess(null);
        setEditingCategory(cat);
        setFormData({ name: cat.name, description: cat.description || '' });
        setShowModal(true);
    }; 

    const handleSubmit = async (e: React.SyntheticEvent) => {
        e.preventDefault();
        setMessageError(null);
        setMessageSuccess(null);

        try {
            let response: any;
            if (editingCategory) {
                response = await categoryRepository.update(editingCategory.id, formData);
                setMessageSuccess(response?.message || 'Categoría actualizada exitosamente.');
            } else {
                response = await categoryRepository.create(formData);
                setMessageSuccess(response?.message || 'Categoría registrada exitosamente.');
            }

            setFormData({ name: '', description: '' });
            setEditingCategory(null);
            fetchCategories(page);

            setTimeout(() => {
                setShowModal(false);
                setMessageSuccess(null);
            }, 1200);
        } catch (error: any) {
            setMessageError(error.response?.data?.message || 'Error al guardar la categoría.');
        }
    };

    const handleDelete = async () => {
        if (!deleteCategory) return;
        try {
            await categoryRepository.remove(deleteCategory.id);
            setDeleteCategory(null);
            fetchCategories(page);
        } catch (error: any) {
            alert(error.response?.data?.message || "No se pudo eliminar la categoría.");
            setDeleteCategory(null);
        }
    }

    return ( 
        <div>
            {/* Cabecera */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 600, margin: '0 0 4px' }}>Gestión de Categorías</h2>
                    <p style={{ color: 'var(--ink-soft)', fontSize: '14px', margin: 0 }}>Organización y clasificación de artículos del inventario.</p>
                </div>
                <button className="btn-claro" onClick={handleOpenModalCreate}>
                    + Nueva Categoría
                </button>
            </div>

            {/* Tabla de Registros */}
            {loading ? (
                <p style={{ color: 'var(--ink-faint)' }}>Cargando categorías...</p>
            ) : (
                <div className="glass-card" style={{ padding: 0, overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                        <thead>
                            <tr style={{ background: 'var(--paper)', borderBottom: '1px solid var(--rule)' }}>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>ID</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>Nombre</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>Descripción</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase', textAlign: 'right' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.length > 0 ? (
                                categories.map((cat) => (
                                    <tr key={cat.id} style={{ borderBottom: '1px solid var(--rule)' }}>
                                        <td style={{ padding: '12px 16px', fontWeight: 600 }}><span className="mono">#{cat.id}</span></td>
                                        <td style={{ padding: '12px 16px', fontWeight: 600 }}>{cat.name}</td>
                                        <td style={{ padding: '12px 16px', color: 'var(--ink-soft)' }}>{cat.description || 'Sin descripción'}</td>
                                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                                            <button 
                                                onClick={() => handleOpenModalEdit(cat)} 
                                                style={{ background: 'none', border: 'none', color: 'var(--ink)', cursor: 'pointer', marginRight: '12px', fontSize: '13px', textDecoration: 'underline' }}
                                            >
                                                Editar
                                            </button>
                                            <button 
                                                onClick={() => setDeleteCategory(cat)}
                                                style={{ background: 'none', border: 'none', color: 'var(--err)', cursor: 'pointer', fontSize: '13px', textDecoration: 'underline' }}
                                            >
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: 'var(--ink-soft)' }}>
                                        No hay categorías registradas.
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

            {/* Modal Principal (Crear / Editar) */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '450px', background: 'var(--paper-raised)', padding: '24px' }}>
                        <h3 style={{ margin: '0 0 16px', fontSize: '18px' }}>
                            {editingCategory ? 'Editar Categoría' : 'Registrar Nueva Categoría'}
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

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Nombre de Categoría</label>
                                <input 
                                    type="text" 
                                    value={formData.name} 
                                    onChange={(e) => setFormData({...formData, name: e.target.value})} 
                                    required 
                                    style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit' }}
                                    placeholder="ej. Bebidas, Abarrotes..."
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Descripción</label>
                                <textarea 
                                    value={formData.description} 
                                    onChange={(e) => setFormData({...formData, description: e.target.value})} 
                                    style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit', resize: 'vertical', minHeight: '60px' }}
                                    placeholder="Breve descripción de la categoría..."
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button type="submit" className="btn-claro" style={{ flex: 1 }}>
                                    {editingCategory ? 'Actualizar' : 'Guardar'}
                                </button>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '8px', background: 'transparent', border: '1px solid var(--rule)', color: 'var(--ink)', borderRadius: '3px', cursor: 'pointer' }}>
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal de Confirmación de Eliminación con Estado Propio */}
            {deleteCategory && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '400px', background: 'var(--paper-raised)', padding: '24px', textAlign: 'center' }}>
                        <h3 style={{ margin: '0 0 8px', fontSize: '18px', color: 'var(--ink)' }}>¿Eliminar categoría?</h3>
                        <p style={{ color: 'var(--ink-soft)', fontSize: '13px', margin: '0 0 20px' }}>
                            Estás a punto de eliminar <strong>"{deleteCategory.name}"</strong>. Esta acción no se puede deshacer.
                        </p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button 
                                onClick={handleDelete} 
                                style={{ flex: 1, padding: '8px', background: 'var(--err)', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer', fontWeight: 600 }}
                            >
                                Sí, eliminar
                            </button>
                            <button 
                                onClick={() => setDeleteCategory(null)} 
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