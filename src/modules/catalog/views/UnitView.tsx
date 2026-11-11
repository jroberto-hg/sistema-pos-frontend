import { useEffect, useState, useCallback } from "react";
import { unitRepository } from "../repositories/unit.repository";
import type { Unit, UnitDto } from "../entities/unit.entity";

export const UnitView: React.FC = () => {
    const [units, setUnits] = useState<Unit[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    // Paginación
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;

    const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
    const [deleteUnit, setDeleteUnit] = useState<Unit | null>(null);

    const [messageError, setMessageError] = useState<string | null>(null);
    const [messageSuccess, setMessageSuccess] = useState<string | null>(null);

    const [formData, setFormData] = useState<UnitDto>({
        name: '',
        abbreviation: '',
        description: ''
    });

    const fetchUnits = useCallback(async (currentPage: number) => {
        setLoading(true);
        try {
            const response: any = await unitRepository.getAll({ page: currentPage, limit });
            
            if (response && response.data) {
                setUnits(response.data);
                setTotalPages(response.lastPage || 1);
            } else if (Array.isArray(response)) {
                setUnits(response);
                setTotalPages(1);
            } else {
                setUnits([]);
            }
        } catch (error) {
            console.error('Error al cargar unidades:', error);
            setUnits([]);
        } finally {
            setLoading(false);
        }
    }, [limit]);

    useEffect(() => {
        fetchUnits(page);
    }, [page, fetchUnits]);

    const handleOpenModalCreate = () => {
        setMessageError(null);
        setMessageSuccess(null);
        setEditingUnit(null);
        setFormData({ name: '', abbreviation: '', description: '' });
        setShowModal(true);
    };

    const handleOpenModalEdit = (unit: Unit) => {
        setMessageError(null);
        setMessageSuccess(null);
        setEditingUnit(unit);
        setFormData({ 
            name: unit.name, 
            abbreviation: unit.abbreviation, 
            description: unit.description || '' 
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.SyntheticEvent) => {
        e.preventDefault();
        setMessageError(null);
        setMessageSuccess(null);

        try { 
            let response: any;
            if (editingUnit) {
                response = await unitRepository.update(editingUnit.id, formData);
                setMessageSuccess(response?.message || 'Unidad actualizada exitosamente.');
            } else {
                response = await unitRepository.create(formData);
                setMessageSuccess(response?.message || 'Unidad registrada exitosamente.');
            }

            setFormData({ name: '', abbreviation: '', description: '' });
            setEditingUnit(null);
            fetchUnits(page);

            setTimeout(() => {
                setShowModal(false);
                setMessageSuccess(null);
            }, 1200);
        } catch (error: any) {
            setMessageError(error.response?.data?.message || 'Error al guardar la unidad.');
        }
    };

    const handleDelete = async () => {
        if (!deleteUnit) return;
        try {
            await unitRepository.remove(deleteUnit.id);
            setDeleteUnit(null);
            fetchUnits(page);
        } catch (error: any) {
            alert(error.response?.data?.message || "No se pudo eliminar la unidad.");
            setDeleteUnit(null);
        }
    };

    return(
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 600, margin: '0 0 4px' }}>Gestión de Unidades de Medida</h2>
                    <p style={{ color: 'var(--ink-soft)', fontSize: '14px', margin: 0 }}>Definición de unidades para el control de inventario y ventas.</p>
                </div>
                <button className="btn-claro" onClick={handleOpenModalCreate}>
                    + Nueva Unidad
                </button>
            </div>

            {/* Tabla de Registros */}
            {loading ? (
                <p style={{ color: 'var(--ink-faint)' }}>Cargando unidades...</p>
            ) : (
                <div className="glass-card" style={{ padding: 0, overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                        <thead>
                            <tr style={{ background: 'var(--paper)', borderBottom: '1px solid var(--rule)' }}>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>ID</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>Nombre</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>Abreviatura</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>Descripción</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase', textAlign: 'right' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {units.length > 0 ? (
                                units.map((unit) => (
                                    <tr key={unit.id} style={{ borderBottom: '1px solid var(--rule)' }}>
                                        <td style={{ padding: '12px 16px', fontWeight: 600 }}><span className="mono">#{unit.id}</span></td>
                                        <td style={{ padding: '12px 16px', fontWeight: 600 }}>{unit.name}</td>
                                        <td style={{ padding: '12px 16px' }}><span className="mono" style={{ fontSize: '12px', background: 'var(--paper)', padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--rule)' }}>{unit.abbreviation}</span></td>
                                        <td style={{ padding: '12px 16px', color: 'var(--ink-soft)' }}>{unit.description || 'Sin descripción'}</td>
                                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                                            <button 
                                                onClick={() => handleOpenModalEdit(unit)} 
                                                style={{ background: 'none', border: 'none', color: 'var(--ink)', cursor: 'pointer', marginRight: '12px', fontSize: '13px', textDecoration: 'underline' }}
                                            >
                                                Editar
                                            </button>
                                            <button 
                                                onClick={() => setDeleteUnit(unit)}
                                                style={{ background: 'none', border: 'none', color: 'var(--err)', cursor: 'pointer', fontSize: '13px', textDecoration: 'underline' }}
                                            >
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: 'var(--ink-soft)' }}>
                                        No hay unidades registradas.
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
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '450px', background: 'var(--paper-raised)', padding: '24px' }}>
                        <h3 style={{ margin: '0 0 16px', fontSize: '18px' }}>
                            {editingUnit ? 'Editar Unidad' : 'Registrar Nueva Unidad'}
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
                                <label style={{ fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Nombre de Unidad</label>
                                <input 
                                    type="text" 
                                    value={formData.name} 
                                    onChange={(e) => setFormData({...formData, name: e.target.value})} 
                                    required 
                                    style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit' }}
                                    placeholder="ej. Pieza, Kilogramo, Litro..."
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Abreviatura</label>
                                <input 
                                    type="text" 
                                    value={formData.abbreviation} 
                                    onChange={(e) => setFormData({...formData, abbreviation: e.target.value})} 
                                    required 
                                    style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit' }}
                                    placeholder="ej. pz, kg, lt..."
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Descripción</label>
                                <textarea 
                                    value={formData.description} 
                                    onChange={(e) => setFormData({...formData, description: e.target.value})} 
                                    style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit', resize: 'vertical', minHeight: '60px' }}
                                    placeholder="Breve descripción..."
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button type="submit" className="btn-claro" style={{ flex: 1 }}>
                                    {editingUnit ? 'Actualizar' : 'Guardar'}
                                </button>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '8px', background: 'transparent', border: '1px solid var(--rule)', color: 'var(--ink)', borderRadius: '3px', cursor: 'pointer' }}>
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal de Confirmación de Eliminación */}
            {deleteUnit && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '400px', background: 'var(--paper-raised)', padding: '24px', textAlign: 'center' }}>
                        <h3 style={{ margin: '0 0 8px', fontSize: '18px', color: 'var(--ink)' }}>¿Eliminar unidad?</h3>
                        <p style={{ color: 'var(--ink-soft)', fontSize: '13px', margin: '0 0 20px' }}>
                            Estás a punto de eliminar <strong>"{deleteUnit.name}"</strong>. Esta acción no se puede deshacer.
                        </p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button 
                                onClick={handleDelete} 
                                style={{ flex: 1, padding: '8px', background: 'var(--err)', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer', fontWeight: 600 }}
                            >
                                Sí, eliminar
                            </button>
                            <button 
                                onClick={() => setDeleteUnit(null)} 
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