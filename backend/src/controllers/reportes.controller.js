import * as donacionModel from '../models/donacion.model.js';
import * as entregaModel from '../models/entrega.model.js';
import * as beneficiarioModel from '../models/beneficiario.model.js';
import * as solicitudModel from '../models/solicitud.model.js';

const envolver = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (error) {
    next(error);
  }
};

export const resumen = envolver(async (req, res) => {
  await donacionModel.marcarVencidas();
  const [inventario, entregas, familias_activas, solicitudes, pendientes] = await Promise.all([
    donacionModel.inventario(),
    entregaModel.totales(),
    beneficiarioModel.contarActivos(),
    solicitudModel.contarPorEstado(),
    donacionModel.listar({ estado: 'pendiente_recepcion' })
  ]);
  res.json({
    ok: true,
    data: {
      productos_en_inventario: inventario.length,
      unidades_disponibles: inventario.reduce((suma, item) => suma + item.cantidad_disponible, 0),
      por_vencer: inventario.filter((item) => item.alerta === 'por_vencer').length,
      vencidos: inventario.filter((item) => item.alerta === 'vencido').length,
      donaciones_pendientes_recepcion: pendientes.length,
      familias_activas,
      solicitudes,
      entregas
    }
  });
});

export const porVencer = envolver(async (req, res) => {
  await donacionModel.marcarVencidas();
  const alertas = await donacionModel.alertas();
  res.json({
    ok: true,
    data: {
      dias_alerta: Number(process.env.DIAS_ALERTA_VENCIMIENTO) || 7,
      por_vencer: alertas.filter((item) => item.alerta === 'por_vencer'),
      vencidos: alertas.filter((item) => item.alerta === 'vencido')
    }
  });
});

export const entregasPorMes = envolver(async (req, res) => {
  res.json({ ok: true, data: await entregaModel.entregasPorMes() });
});