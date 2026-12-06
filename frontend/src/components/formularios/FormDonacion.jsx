import { useState } from 'react';
import { useErrorFormulario } from '../../hooks/useErrorFormulario.js';
import { fechaInput, hoyISO } from '../../utils/formato.js';
import Campo from '../ui/Campo.jsx';
import Boton from '../ui/Boton.jsx';

export const TIPOS_PRODUCTO = ['Granos y cereales', 'Enlatados', 'Lácteos', 'Aceites y grasas', 'Frutas y verduras', 'Panadería', 'Bebidas', 'Otros'];

const armar = (i) => ({
  nombre_donante: i?.nombre_donante ?? '',
  producto: i?.producto ?? '',
  tipo: i?.tipo ?? '',
  cantidad: i?.cantidad ?? '',
  fecha_vencimiento: fechaInput(i?.fecha_vencimiento),
  descripcion: i?.descripcion ?? '',
});

const FormDonacion = ({ inicial, onGuardar, etiqueta = 'Guardar', onCancelar }) => {
  const [form, setForm] = useState(armar(inicial));
  const [enviando, setEnviando] = useState(false);
  const { campos, aviso, limpiar, manejar, fijarCampos } = useErrorFormulario();

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validar = () => {
    const e = {};
    if (!form.nombre_donante.trim()) e.nombre_donante = 'El nombre del donante es obligatorio';
    if (!form.producto.trim()) e.producto = 'El producto es obligatorio';
    if (!form.tipo) e.tipo = 'Selecciona el tipo';
    const c = Number(form.cantidad);
    if (!Number.isInteger(c) || c < 1) e.cantidad = 'La cantidad debe ser un entero mayor a 0';
    if (!form.fecha_vencimiento) e.fecha_vencimiento = 'La fecha de vencimiento es obligatoria';
    else if (form.fecha_vencimiento < hoyISO()) e.fecha_vencimiento = 'No puede ser anterior a hoy';
    if (form.descripcion.length > 300) e.descripcion = 'Máximo 300 caracteres';
    return e;
  };

  const enviar = async (ev) => {
    ev.preventDefault();
    limpiar();
    const e = validar();
    if (Object.keys(e).length) {
      fijarCampos(e);
      return;
    }
    setEnviando(true);
    try {
      await onGuardar({
        nombre_donante: form.nombre_donante.trim(),
        producto: form.producto.trim(),
        tipo: form.tipo,
        cantidad: Number(form.cantidad),
        fecha_vencimiento: form.fecha_vencimiento,
        descripcion: form.descripcion.trim() || undefined,
      });
      if (!inicial) setForm(armar(null));
    } catch (error) {
      manejar(error);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      {aviso && <div className={`aviso aviso--${aviso.tipo}`} role="alert">{aviso.mensaje}</div>}
      <Campo label="Nombre del donante" nombre="nombre_donante" value={form.nombre_donante} onChange={cambiar} error={campos.nombre_donante} />
      <div className="form-grid">
        <Campo label="Producto" nombre="producto" value={form.producto} onChange={cambiar} error={campos.producto} />
        <Campo label="Tipo" nombre="tipo" as="select" value={form.tipo} onChange={cambiar} error={campos.tipo} opciones={[{ valor: '', texto: 'Selecciona…' }, ...TIPOS_PRODUCTO]} />
        <Campo label="Cantidad" nombre="cantidad" type="number" min="1" step="1" value={form.cantidad} onChange={cambiar} error={campos.cantidad} />
        <Campo label="Vencimiento" nombre="fecha_vencimiento" type="date" min={hoyISO()} value={form.fecha_vencimiento} onChange={cambiar} error={campos.fecha_vencimiento} />
      </div>
      <Campo label="Descripción (opcional)" nombre="descripcion" as="textarea" value={form.descripcion} onChange={cambiar} error={campos.descripcion} />
      <div className="modal__acciones" style={{ marginTop: 0 }}>
        {onCancelar && <Boton variante="secundario" onClick={onCancelar}>Cancelar</Boton>}
        <Boton type="submit" cargando={enviando}>{etiqueta}</Boton>
      </div>
    </form>
  );
};

export default FormDonacion;