import { useEffect, useState } from 'react';
import { Scissors, Plus, RefreshCw, AlertCircle } from 'lucide-react';
import api from '../services/api';

const obtenerFechaLocal = () => {
    const f = new Date();
    return `${f.getFullYear()}-${String(f.getMonth()+1).padStart(2,'0')}-${String(f.getDate()).padStart(2,'0')}`;
};
const formato = n => Number(n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Esquila() {
    const [animales,setAnimales] = useState([]); const [esquilas,setEsquilas] = useState([]);
    const [cargando,setCargando] = useState(true); const [guardando,setGuardando] = useState(false);
    const [error,setError] = useState(''); const [mensaje,setMensaje] = useState('');
    const [formulario,setFormulario] = useState({ animal:'', fecha:obtenerFechaLocal(), pesoFibra:'', observaciones:'' });
    const cargarDatos = async () => {
        setCargando(true); setError('');
        try { const [a,e] = await Promise.all([api.get('/animales'),api.get('/esquilas')]); setAnimales(Array.isArray(a.data)?a.data:(a.data.animales||[])); setEsquilas(Array.isArray(e.data)?e.data:(e.data.esquilas||[])); }
        catch(err) { setError(err.response?.data?.mensaje || 'No se pudieron cargar los datos de esquila.'); }
        finally { setCargando(false); }
    };
    useEffect(()=>{ cargarDatos(); },[]);
    const cambio = e => setFormulario(prev=>({...prev,[e.target.name]:e.target.value}));
    const registrar = async e => {
        e.preventDefault(); setError(''); setMensaje('');
        if (!formulario.animal || !formulario.fecha || Number(formulario.pesoFibra)<=0) { setError('Completa los campos y registra un peso mayor que cero.'); return; }
        setGuardando(true);
        try { await api.post('/esquilas',{...formulario,pesoFibra:Number(formulario.pesoFibra)}); setMensaje('Esquila registrada y producción de fibra actualizada.'); setFormulario({animal:'',fecha:obtenerFechaLocal(),pesoFibra:'',observaciones:''}); await cargarDatos(); }
        catch(err) { setError(err.response?.data?.mensaje || 'No se pudo registrar la esquila.'); }
        finally { setGuardando(false); }
    };
    const resumen = { Ovino:{kg:0,n:0}, Alpaca:{kg:0,n:0}, SinClasificar:{kg:0,n:0} };
    esquilas.forEach(x=>{ const key=x.animal?.especie==='Ovino'?'Ovino':x.animal?.especie==='Alpaca'?'Alpaca':'SinClasificar'; resumen[key].kg+=Number(x.pesoFibra||0); resumen[key].n++; });
    const totalKg=esquilas.reduce((s,x)=>s+Number(x.pesoFibra||0),0);
    const activos=animales.filter(x=>x.estado==='Activo');
    return <div className="container-fluid py-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4"><div><h3 className="fw-bold mb-1">Registro de esquila</h3><p className="text-muted mb-0">Producción de fibra diferenciada por especie.</p></div><button className="btn btn-outline-secondary" onClick={cargarDatos} disabled={cargando}><RefreshCw size={16} className="me-2"/>Actualizar</button></div>
        {error&&<div className="alert alert-danger"><AlertCircle size={17} className="me-2"/>{error}</div>}{mensaje&&<div className="alert alert-success">{mensaje}</div>}
        <div className="row g-3 mb-4">
            {[['Producción ovina',resumen.Ovino.kg,'kg'],['Producción de alpaca',resumen.Alpaca.kg,'kg'],['Producción total',totalKg,'kg']].map(([t,v,u])=><div className="col-md-4" key={t}><div className="card border-0 shadow-sm h-100"><div className="card-body"><p className="text-muted mb-1">{t}</p><h3 className="fw-bold mb-0">{formato(v)} {u}</h3></div></div></div>)}
        </div>
        <div className="row g-3 mb-4"><div className="col-md-6"><div className="card border-0 shadow-sm"><div className="card-body"><h6 className="fw-bold">Esquilas de ovinos</h6><div>{resumen.Ovino.n} registros · {formato(resumen.Ovino.kg)} kg</div></div></div></div><div className="col-md-6"><div className="card border-0 shadow-sm"><div className="card-body"><h6 className="fw-bold">Esquilas de alpacas</h6><div>{resumen.Alpaca.n} registros · {formato(resumen.Alpaca.kg)} kg</div></div></div></div></div>
        {resumen.SinClasificar.n>0&&<div className="alert alert-warning">Hay {resumen.SinClasificar.n} esquilas sin especie asociada en el registro del animal; se muestran separadas.</div>}
        <div className="card border-0 shadow-sm mb-4"><div className="card-header bg-white py-3"><h5 className="fw-bold mb-0"><Plus size={18} className="me-2"/>Registrar nueva esquila</h5></div><div className="card-body"><form onSubmit={registrar}><div className="row g-3">
            <div className="col-md-4"><label className="form-label fw-semibold">Animal *</label><select className="form-select" name="animal" value={formulario.animal} onChange={cambio} required><option value="">Seleccione un animal</option>{activos.map(a=><option key={a._id} value={a._id}>{a.codigo} - {a.especie} - {a.raza}</option>)}</select></div>
            <div className="col-md-3"><label className="form-label fw-semibold">Fecha *</label><input className="form-control" type="date" name="fecha" value={formulario.fecha} max={obtenerFechaLocal()} onChange={cambio} required/></div>
            <div className="col-md-2"><label className="form-label fw-semibold">Peso (kg) *</label><input className="form-control" type="number" min="0.01" step="0.01" name="pesoFibra" value={formulario.pesoFibra} onChange={cambio} required/></div>
            <div className="col-md-3"><label className="form-label fw-semibold">Observaciones</label><input className="form-control" name="observaciones" value={formulario.observaciones} onChange={cambio}/></div>
            <div className="col-12 text-end"><button className="btn btn-primary px-4" disabled={guardando||activos.length===0}>{guardando?'Guardando...':'Registrar esquila'}</button></div>
        </div></form></div></div>
        <div className="card border-0 shadow-sm"><div className="card-header bg-white py-3"><h5 className="fw-bold mb-0">Historial de esquilas</h5></div><div className="table-responsive"><table className="table table-hover align-middle mb-0"><thead className="table-light"><tr><th>Fecha</th><th>Código</th><th>Especie</th><th>Raza</th><th className="text-end">Fibra obtenida</th></tr></thead><tbody>{cargando?<tr><td colSpan="5" className="text-center py-4">Cargando...</td></tr>:esquilas.length===0?<tr><td colSpan="5" className="text-center text-muted py-4">No existen esquilas registradas.</td></tr>:esquilas.map(x=><tr key={x._id}><td>{new Date(x.fecha).toLocaleDateString('es-PE')}</td><td className="fw-semibold">{x.animal?.codigo||'-'}</td><td>{x.animal?.especie||'Sin clasificar'}</td><td>{x.animal?.raza||'-'}</td><td className="text-end fw-semibold">{formato(x.pesoFibra)} kg</td></tr>)}</tbody></table></div></div>
    </div>;
}
export default Esquila;
