
import { useEffect, useState } from 'react';
import { Users, UserPlus, RefreshCw, Pencil, Search } from 'lucide-react';
import api from '../services/api';

function Socios() {
    const [socios, setSocios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [busqueda, setBusqueda] = useState('');
    const [modoEdicion, setModoEdicion] = useState(false);
    const [socioEditando, setSocioEditando] = useState(null);

    const formularioInicial = {
        dni: '',
        nombres: '',
        telefono: '',
        direccion: '',
        fechaIncorporacion: new Date().toISOString().split('T')[0]
    };

    const [formulario, setFormulario] = useState(formularioInicial);

    // CARGAR SOCIOS
    const cargarSocios = async () => {
        setCargando(true);
        setError('');

        try {
            const respuesta = await api.get('/socios');

            setSocios(
                Array.isArray(respuesta.data)
                    ? respuesta.data
                    : respuesta.data.socios || []
            );
        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No se pudieron cargar los socios.'
            );
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarSocios();
    }, []);

    // MANEJAR CAMBIOS DEL FORMULARIO
    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setFormulario({
            ...formulario,
            [name]: value
        });
    };

    // LIMPIAR FORMULARIO
    const limpiarFormulario = () => {
        setFormulario(formularioInicial);
        setModoEdicion(false);
        setSocioEditando(null);
        setError('');
    };

    // REGISTRAR O ACTUALIZAR SOCIO
    const registrarSocio = async (e) => {
        e.preventDefault();
        setError('');
        setMensaje('');

        const datosSocio = {
            dni: formulario.dni.trim(),
            nombres: formulario.nombres.trim(),
            telefono: formulario.telefono.trim(),
            direccion: formulario.direccion.trim(),
            fechaIncorporacion: formulario.fechaIncorporacion
        };

        if (!/^\d{8}$/.test(datosSocio.dni)) {
            setError('El DNI debe contener exactamente 8 dígitos.');
            return;
        }

        if (
            !datosSocio.nombres ||
            !datosSocio.telefono ||
            !datosSocio.direccion ||
            !datosSocio.fechaIncorporacion
        ) {
            setError('Completa todos los campos obligatorios.');
            return;
        }

        const fecha = new Date(`${datosSocio.fechaIncorporacion}T00:00:00`);

        if (Number.isNaN(fecha.getTime()) || fecha > new Date()) {
            setError('La fecha de incorporación no es válida.');
            return;
        }

        try {
            setGuardando(true);

            if (modoEdicion) {
                await api.put(
                    `/socios/${socioEditando}`,
                    datosSocio
                );

                setMensaje('Socio actualizado correctamente.');
            } else {
                await api.post('/socios', datosSocio);

                setMensaje('Socio registrado correctamente.');
            }

            limpiarFormulario();
            await cargarSocios();

        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No se pudo guardar la información del socio.'
            );
        } finally {
            setGuardando(false);
        }
    };

    // CARGAR SOCIO PARA EDITAR
    const editarSocio = (socio) => {
        setFormulario({
            dni: socio.dni,
            nombres: socio.nombres,
            telefono: socio.telefono,
            direccion: socio.direccion,
            fechaIncorporacion: new Date(socio.fechaIncorporacion)
                .toISOString()
                .split('T')[0]
        });

        setSocioEditando(socio._id);
        setModoEdicion(true);
        setError('');
        setMensaje('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // ACTIVAR O DESACTIVAR SOCIO
    const cambiarEstado = async (socio) => {
        const nuevoEstado = socio.estado === 'Activo'
            ? 'Inactivo'
            : 'Activo';

        const confirmar = window.confirm(
            `¿Deseas cambiar el estado de ${socio.nombres} a ${nuevoEstado}?`
        );

        if (!confirmar) return;

        setError('');
        setMensaje('');

        try {
            await api.patch(`/socios/${socio._id}/estado`, {
                estado: nuevoEstado
            });

            setMensaje(`Estado del socio actualizado a ${nuevoEstado}.`);

            await cargarSocios();

        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                'No se pudo actualizar el estado del socio.'
            );
        }
    };

    // FILTRAR SOCIOS
    const sociosFiltrados = socios.filter((socio) =>
        `${socio.dni} ${socio.nombres} ${socio.telefono} ${socio.estado}`
            .toLowerCase()
            .includes(busqueda.toLowerCase())
    );

    const sociosActivos = socios.filter(
        socio => socio.estado === 'Activo'
    ).length;

    return (
        <div className="container-fluid py-3">

            {/* ENCABEZADO */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                <div>
                    <h3 className="fw-bold mb-1">Gestión de socios</h3>
                    <p className="text-muted mb-0">
                        Registro y administración de integrantes de la cooperativa.
                    </p>
                </div>

                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={cargarSocios}
                    disabled={cargando}
                >
                    <RefreshCw size={16} className="me-2" />
                    Actualizar
                </button>
            </div>

            {/* MENSAJES */}
            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {mensaje && (
                <div className="alert alert-success">
                    {mensaje}
                </div>
            )}

            {/* RESUMEN */}
            <div className="row g-3 mb-4">

                <div className="col-md-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <p className="text-muted mb-1">Total de socios</p>
                            <h3 className="fw-bold mb-0">{socios.length}</h3>
                        </div>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <p className="text-muted mb-1">Socios activos</p>
                            <h3 className="fw-bold text-success mb-0">
                                {sociosActivos}
                            </h3>
                        </div>
                    </div>
                </div>

            </div>

            {/* FORMULARIO */}
            <div className="card border-0 shadow-sm mb-4">

                <div className="card-header bg-white py-3">
                    <h5 className="fw-bold mb-0">
                        <UserPlus size={18} className="me-2" />
                        {modoEdicion
                            ? 'Actualizar información del socio'
                            : 'Registrar nuevo socio'}
                    </h5>
                </div>

                <div className="card-body">

                    <form onSubmit={registrarSocio}>

                        <div className="row g-3">

                            <div className="col-md-3">
                                <label className="form-label fw-semibold">
                                    DNI *
                                </label>

                                <input
                                    type="text"
                                    className="form-control"
                                    name="dni"
                                    value={formulario.dni}
                                    onChange={manejarCambio}
                                    maxLength="8"
                                    pattern="[0-9]{8}"
                                    placeholder="8 dígitos"
                                    required
                                />
                            </div>

                            <div className="col-md-5">
                                <label className="form-label fw-semibold">
                                    Nombres y apellidos *
                                </label>

                                <input
                                    type="text"
                                    className="form-control"
                                    name="nombres"
                                    value={formulario.nombres}
                                    onChange={manejarCambio}
                                    required
                                />
                            </div>

                            <div className="col-md-4">
                                <label className="form-label fw-semibold">
                                    Teléfono *
                                </label>

                                <input
                                    type="tel"
                                    className="form-control"
                                    name="telefono"
                                    value={formulario.telefono}
                                    onChange={manejarCambio}
                                    required
                                />
                            </div>

                            <div className="col-md-8">
                                <label className="form-label fw-semibold">
                                    Dirección *
                                </label>

                                <input
                                    type="text"
                                    className="form-control"
                                    name="direccion"
                                    value={formulario.direccion}
                                    onChange={manejarCambio}
                                    required
                                />
                            </div>

                            <div className="col-md-4">
                                <label className="form-label fw-semibold">
                                    Fecha de incorporación *
                                </label>

                                <input
                                    type="date"
                                    className="form-control"
                                    name="fechaIncorporacion"
                                    value={formulario.fechaIncorporacion}
                                    onChange={manejarCambio}
                                    max={new Date().toISOString().split('T')[0]}
                                    required
                                />
                            </div>

                            <div className="col-12 d-flex justify-content-end gap-2">

                                {modoEdicion && (
                                    <button
                                        type="button"
                                        className="btn btn-secondary px-4"
                                        onClick={limpiarFormulario}
                                    >
                                        Cancelar
                                    </button>
                                )}

                                <button
                                    type="submit"
                                    className="btn btn-primary px-4"
                                    disabled={guardando}
                                >
                                    {guardando
                                        ? 'Guardando...'
                                        : modoEdicion
                                            ? 'Actualizar socio'
                                            : 'Registrar socio'}
                                </button>

                            </div>

                        </div>
                    </form>
                </div>
            </div>

            {/* PADRÓN DE SOCIOS */}
            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white py-3">
                    <h5 className="fw-bold mb-0">
                        <Users size={18} className="me-2" />
                        Padrón de socios
                    </h5>
                </div>

                <div className="card-body border-bottom">
                    <div className="input-group">
                        <span className="input-group-text">
                            <Search size={17} />
                        </span>

                        <input
                            type="text"
                            className="form-control"
                            placeholder="Buscar por DNI, nombres, teléfono o estado..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />
                    </div>
                </div>

                <div className="table-responsive">

                    <table className="table table-hover align-middle mb-0">

                        <thead className="table-light">
                            <tr>
                                <th>DNI</th>
                                <th>Nombres y apellidos</th>
                                <th>Teléfono</th>
                                <th>Dirección</th>
                                <th>Incorporación</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>

                            {cargando ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-4">
                                        Cargando socios...
                                    </td>
                                </tr>

                            ) : sociosFiltrados.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center text-muted py-4">
                                        No se encontraron socios.
                                    </td>
                                </tr>

                            ) : (
                                sociosFiltrados.map(socio => (
                                    <tr key={socio._id}>

                                        <td>{socio.dni}</td>

                                        <td className="fw-semibold">
                                            {socio.nombres}
                                        </td>

                                        <td>{socio.telefono}</td>

                                        <td>{socio.direccion}</td>

                                        <td>
                                            {new Date(socio.fechaIncorporacion)
                                                .toLocaleDateString('es-PE')}
                                        </td>

                                        <td>
                                            <span className={`badge ${
                                                socio.estado === 'Activo'
                                                    ? 'bg-success'
                                                    : 'bg-secondary'
                                            }`}>
                                                {socio.estado}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="d-flex flex-wrap gap-1">

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => editarSocio(socio)}
                                                    title="Editar socio"
                                                >
                                                    <Pencil size={14} />
                                                    <span className="ms-1">Editar</span>
                                                </button>

                                                <button
                                                    type="button"
                                                    className={`btn btn-sm ${
                                                        socio.estado === 'Activo'
                                                            ? 'btn-outline-danger'
                                                            : 'btn-outline-success'
                                                    }`}
                                                    onClick={() => cambiarEstado(socio)}
                                                >
                                                    {socio.estado === 'Activo'
                                                        ? 'Desactivar'
                                                        : 'Activar'}
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
}

export default Socios;
