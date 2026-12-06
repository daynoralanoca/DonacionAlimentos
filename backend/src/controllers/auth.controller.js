const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const { JWT_SECRET } = require('../config/env');
const asyncHandler = require('../utils/asyncHandler');
const { crearError } = require('../utils/errores');
const { texto, correo: validarCorreo } = require('../utils/validar');
const { enviarCorreo } = require('../utils/mailer');

const COLUMNAS_PUBLICAS = 'id, usuario, nombre, apellido, correo, rol, foto';

const firmarToken = (usuario) => jwt.sign({ id: usuario.id }, JWT_SECRET, { expiresIn: '7d' });

const datosPublicos = ({ id, usuario, nombre, apellido, correo, rol, foto }) => ({
  id, usuario, nombre, apellido, correo, rol, foto,
});

// Estadísticas del perfil: aporte del donante durante el año en curso
const obtenerEstadisticas = async (usuarioId) => {
  const { rows } = await query(
    `SELECT
       (SELECT COUNT(*)::int FROM donaciones
         WHERE usuario_id = $1 AND EXTRACT(YEAR FROM creado_en) = EXTRACT(YEAR FROM now())) AS donaciones,
       (SELECT COALESCE(SUM(cantidad), 0)::int FROM donaciones
         WHERE usuario_id = $1 AND EXTRACT(YEAR FROM creado_en) = EXTRACT(YEAR FROM now())) AS unidades,
       (SELECT COUNT(DISTINCT e.beneficiario_id)::int
          FROM entrega_items ei
          JOIN entregas e ON e.id = ei.entrega_id
          JOIN donaciones d ON d.id = ei.donacion_id
         WHERE d.usuario_id = $1 AND EXTRACT(YEAR FROM e.fecha) = EXTRACT(YEAR FROM now())) AS familias`,
    [usuarioId]
  );
  return rows[0];
};

// El "usuario" se genera a partir del correo (juan@mail.com -> juan, juan2, ...)
const generarUsuario = async (correo) => {
  const base = correo.split('@')[0].toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 30) || 'usuario';
  let candidato = base;
  let contador = 1;
  while ((await query('SELECT 1 FROM usuarios WHERE usuario = $1', [candidato])).rowCount) {
    contador += 1;
    candidato = `${base}${contador}`;
  }
  return candidato;
};

const registro = asyncHandler(async (req, res) => {
  const nombre = texto(req.body.nombre, 'nombre', 2);
  const apellido = texto(req.body.apellido, 'apellido', 2);
  const correo = validarCorreo(req.body.correo);
  const password = texto(req.body.password, 'contraseña', 6);

  const existe = await query('SELECT 1 FROM usuarios WHERE correo = $1', [correo]);
  if (existe.rowCount) throw crearError(409, 'Ya existe una cuenta con ese correo');

  const usuario = await generarUsuario(correo);
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await query(
    `INSERT INTO usuarios (usuario, nombre, apellido, correo, password_hash)
     VALUES ($1, $2, $3, $4, $5) RETURNING ${COLUMNAS_PUBLICAS}`,
    [usuario, nombre, apellido, correo, hash]
  );
  res.status(201).json({
    token: firmarToken(rows[0]),
    usuario: datosPublicos(rows[0]),
    estadisticas: await obtenerEstadisticas(rows[0].id),
  });
});

const login = asyncHandler(async (req, res) => {
  const credencial = texto(req.body.usuario, 'usuario').toLowerCase();
  const password = texto(req.body.password, 'contraseña');

  const { rows } = await query(
    'SELECT * FROM usuarios WHERE lower(usuario) = $1 OR lower(correo) = $1',
    [credencial]
  );
  const encontrado = rows[0];
  if (!encontrado || !(await bcrypt.compare(password, encontrado.password_hash))) {
    throw crearError(401, 'Usuario o contraseña incorrectos');
  }
  res.json({
    token: firmarToken(encontrado),
    usuario: datosPublicos(encontrado),
    estadisticas: await obtenerEstadisticas(encontrado.id),
  });
});

// Las contraseñas se guardan cifradas (hash) y no se pueden leer: se envía una contraseña temporal al correo
const olvideContrasena = asyncHandler(async (req, res) => {
  const correo = validarCorreo(req.body.correo);
  const { rows } = await query('SELECT id, nombre, usuario FROM usuarios WHERE correo = $1', [correo]);

  if (rows[0]) {
    const temporal = crypto.randomBytes(5).toString('hex');
    await query('UPDATE usuarios SET password_hash = $1 WHERE id = $2', [await bcrypt.hash(temporal, 10), rows[0].id]);
    await enviarCorreo({
      para: correo,
      asunto: 'Recupera el acceso a Alimenta y Comparte',
      texto: `Hola ${rows[0].nombre},\n\nTu usuario es: ${rows[0].usuario}\nTu contraseña temporal es: ${temporal}\n\nInicia sesión y guárdala en un lugar seguro.\n\nAlimenta y Comparte`,
    });
  }
  // Misma respuesta exista o no el correo (no revela qué correos están registrados)
  res.json({ mensaje: 'Si el correo está registrado, te enviamos las instrucciones para ingresar.' });
});

const yo = asyncHandler(async (req, res) => {
  res.json({ usuario: datosPublicos(req.usuario), estadisticas: await obtenerEstadisticas(req.usuario.id) });
});

module.exports = { registro, login, olvideContrasena, yo, obtenerEstadisticas, datosPublicos };
