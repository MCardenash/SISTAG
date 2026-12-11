
import { useState, useEffect } from 'react';
import api from '../services/api';

function Ganado() {
    const [animales, setAnimales] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');
    const [modoEdicion, setModoEdicion] = useState(false);
    const [animalEditando, setAnimalEditando] = useState(null);

    const formularioInicial = {
        codigo: '',
        especie: 'Ovino',
        raza: '',
        sexo: 'Hembra',
        nacimiento: ''
    };

    const [formulario, setFormulario] = useState(formularioInicial);

    // CARGAR ANIMALES DESDE MONGODB
    const cargarAnimales = async () => {
        try {
            setError('');
            const respuesta = await api.get('/animales');
            setAnimales(respuesta.data);
        } catch (error) {
            setError(
                error.response?.data?.mensaje ||
                'No se pudieron consultar los animales. Verifique la conexión.'
            );
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarAnimales();
    }, []);

    // MANEJAR CAMBIOS DEL FORMULARIO
    const manejarCambio = (e) => {
        const { name, value } = e.target;

        if (name === 'especie') {
            setFormulario({
                ...formulario,
                especie: value,
                raza: ''
            });
        } else {
            setFormulario({
                ...formulario,
                [name]: value
            });
        }
    };

    // CALCULAR EDAD
    const calcularEdad = (fechaNacimiento) => {
        const nacimiento = new Date(fechaNacimiento);
        const hoy = new Date();

        let edad = hoy.getFullYear() - nacimiento.getFullYear();

        const diferenciaMeses = hoy.getMonth() - nacimiento.getMonth();

        if (
            diferenciaMeses < 0 ||
            (diferenciaMeses === 0 && hoy.getDate() < nacimiento.getDate())
        ) {
            edad--;
        }

        return edad;
    };

    // OBTENER CATEGORÍA
    const obtenerCategoria = (edad) => {
        if (edad < 1) return 'Cría';
        if (edad < 2) return 'Joven';
        return 'Adulto';
    };

    // LIMPIAR FORMULARIO
    const limpiarFormulario = () => {
        setFormulario(formularioInicial);
        setModoEdicion(false);
        setAnimalEditando(null);
    };

    // REGISTRAR O ACTUALIZAR ANIMAL
    const registrarAnimal = async (e) => {
        e.preventDefault();
        setError('');

        const codigo = formulario.codigo.trim().toUpperCase();
        const raza = formulario.raza.trim();

        if (!codigo || !raza || !formulario.nacimiento) {
            setError('Completa todos los campos obligatorios.');
            return;
        }

        const nacimiento = new Date(`${formulario.nacimiento}T00:00:00`);

        if (Number.isNaN(nacimiento.getTime()) || nacimiento > new Date()) {
            setError('La fecha de nacimiento no es válida.');
            return;
        }

        const datosAnimal = {
            ...formulario,
            codigo,
            raza
        };

        try {
            setGuardando(true);

            if (modoEdicion) {
                await api.put(`/animales/${animalEditando}`, datosAnimal);
                alert('Animal actualizado correctamente.');
            } else {
                await api.post('/animales', datosAnimal);
                alert('Animal registrado correctamente.');
            }

            limpiarFormulario();
            await cargarAnimales();

        } catch (error) {
            setError(
                error.response?.data?.mensaje ||
                'No se pudo guardar el animal.'
            );
        } finally {
            setGuardando(false);
        }
    };

    // CARGAR DATOS PARA EDITAR
    const editarAnimal = (animal) => {
        setFormulario({
            codigo: animal.codigo,
            especie: animal.especie,
            raza: animal.raza,
            sexo: animal.sexo,
            nacimiento: new Date(animal.nacimiento)
                .toISOString()
                .split('T')[0]
        });

        setAnimalEditando(animal._id);
        setModoEdicion(true);

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // CAMBIAR ESTADO DEL ANIMAL
    const cambiarEstado = async (animal, nuevoEstado) => {
        const confirmar = window.confirm(
            `¿Deseas cambiar el estado del animal ${animal.codigo} a ${nuevoEstado}?`
        );

        if (!confirmar) return;

        try {
            setError('');

            await api.patch(`/animales/${animal._id}/estado`, {
                estado: nuevoEstado
            });

            await cargarAnimales();

            alert('Estado del animal actualizado correctamente.');

        } catch (error) {
            setError(
                error.response?.data?.mensaje ||
                'No se pudo actualizar el estado del animal.'
            );
        }
    };

    // FILTRAR ANIMALES
    const animalesFiltrados = animales.filter((animal) =>
        `${animal.codigo} ${animal.especie} ${animal.raza} ${animal.estado}`
            .toLowerCase()
            .includes(busqueda.toLowerCase())
    );

    // RESUMEN DE ANIMALES ACTIVOS
    const animalesActivos = animales.filter(
        (animal) => animal.estado === 'Activo'
    );

    const totalOvinos = animalesActivos.filter(
        (animal) => animal.especie === 'Ovino'
    ).length;

    const totalAlpacas = animalesActivos.filter(
        (animal) => animal.especie === 'Alpaca'
    ).length;

    return (
        <div className="ganado-container">

            <div className="page-header">
                <div>
                    <h2>Gestión de Ganado</h2>
                    <p>Registro y control de ovinos y alpacas.</p>
                </div>
            </div>

            {/* RESUMEN */}
            <div className="ganado-resumen">
                <div className="ganado-card">
                    <h3>{animalesActivos.length}</h3>
                    <p>Animales activos</p>
                </div>

                <div className="ganado-card">
                    <h3>{totalOvinos}</h3>
                    <p>Ovinos activos</p>
                </div>

                <div className="ganado-card">
                    <h3>{totalAlpacas}</h3>
                    <p>Alpacas activas</p>
                </div>
            </div>

            {/* FORMULARIO */}
            <div className="ganado-formulario">
                <h3>
                    {modoEdicion ? 'Actualizar animal' : 'Registrar nuevo animal'}
                </h3>

                <form onSubmit={registrarAnimal}>
                    <div className="form-grid">

                        <div className="form-field">
                            <label>Especie *</label>
                            <select
                                name="especie"
                                value={formulario.especie}
                                onChange={manejarCambio}
                                required
                            >
                                <option value="Ovino">Ovino</option>
                                <option value="Alpaca">Alpaca</option>
                            </select>
                        </div>

                        <div className="form-field">
                            <label>Código de identificación *</label>
                            <input
                                name="codigo"
                                value={formulario.codigo}
                                onChange={manejarCambio}
                                placeholder={
                                    formulario.especie === 'Ovino'
                                        ? 'Ej. OVI-001'
                                        : 'Ej. ALP-001'
                                }
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label>Raza *</label>
                            <select
                                name="raza"
                                value={formulario.raza}
                                onChange={manejarCambio}
                                required
                            >
                                <option value="">Seleccionar raza</option>

                                {formulario.especie === 'Ovino' ? (
                                    <>
                                        <option value="Criolla">Criolla</option>
                                        <option value="Corriedale">Corriedale</option>
                                        <option value="Hampshire Down">Hampshire Down</option>
                                        <option value="Junín">Junín</option>
                                        <option value="Otra">Otra</option>
                                    </>
                                ) : (
                                    <>
                                        <option value="Huacaya">Huacaya</option>
                                        <option value="Suri">Suri</option>
                                    </>
                                )}
                            </select>
                        </div>

                        <div className="form-field">
                            <label>Sexo *</label>
                            <select
                                name="sexo"
                                value={formulario.sexo}
                                onChange={manejarCambio}
                                required
                            >
                                <option value="Hembra">Hembra</option>
                                <option value="Macho">Macho</option>
                            </select>
                        </div>

                        <div className="form-field">
                            <label>Fecha de nacimiento *</label>
                            <input
                                type="date"
                                name="nacimiento"
                                value={formulario.nacimiento}
                                onChange={manejarCambio}
                                max={new Date().toISOString().split('T')[0]}
                                required
                            />
                        </div>

                    </div>

                    {error && (
                        <div className="alert alert-danger mt-3">
                            {error}
                        </div>
                    )}

                    <div className="d-flex gap-2 mt-3">
                        <button
                            type="submit"
                            className="btn-registrar"
                            disabled={guardando}
                        >
                            {guardando
                                ? 'Guardando...'
                                : modoEdicion
                                    ? 'Actualizar animal'
                                    : 'Registrar animal'}
                        </button>

                        {modoEdicion && (
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={limpiarFormulario}
                            >
                                Cancelar
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* INVENTARIO */}
            <div className="ganado-listado">

                <div className="listado-header">
                    <h3>Inventario de animales</h3>

                    <input
                        type="text"
                        placeholder="Buscar por código, especie o raza..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </div>

                {cargando ? (
                    <p>Cargando inventario de animales...</p>
                ) : (
                    <div className="tabla-contenedor">
                        <table className="tabla-ganado">
                            <thead>
                                <tr>
                                    <th>Código</th>
                                    <th>Especie</th>
                                    <th>Raza</th>
                                    <th>Sexo</th>
                                    <th>Edad</th>
                                    <th>Categoría</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {animalesFiltrados.length > 0 ? (
                                    animalesFiltrados.map((animal) => {
                                        const edad = calcularEdad(animal.nacimiento);

                                        return (
                                            <tr key={animal._id}>
                                                <td>{animal.codigo}</td>
                                                <td>{animal.especie}</td>
                                                <td>{animal.raza}</td>
                                                <td>{animal.sexo}</td>
                                                <td>{edad} años</td>
                                                <td>{obtenerCategoria(edad)}</td>
                                                <td>{animal.estado}</td>
                                                <td>
                                                    <div className="d-flex flex-wrap gap-1">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-primary"
                                                            onClick={() => editarAnimal(animal)}
                                                        >
                                                            Editar
                                                        </button>

                                                        {animal.estado === 'Activo' && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-sm btn-outline-warning"
                                                                    onClick={() => cambiarEstado(animal, 'Vendido')}
                                                                >
                                                                    Vendido
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    className="btn btn-sm btn-outline-danger"
                                                                    onClick={() => cambiarEstado(animal, 'Fallecido')}
                                                                >
                                                                    Fallecido
                                                                </button>
                                                            </>
                                                        )}

                                                        {animal.estado !== 'Activo' && (
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-outline-success"
                                                                onClick={() => cambiarEstado(animal, 'Activo')}
                                                            >
                                                                Reactivar
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="8">
                                            No hay animales registrados.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>
    );
}

export default Ganado;
