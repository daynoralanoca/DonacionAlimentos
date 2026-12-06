import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { enviarPasswordTemporal } from './mail.service.js';

const COLUMNAS_PUBLICAS = 'id, nombre, apellido, usuario, correo, rol, foto_url, creado_en';

export const firmarToken = (usuario) =>
  jwt.sign(
    { id: usuario.id, rol: usuario.rol, nombre: usuario.nombre },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || '8h' },
  );

const generarUsuarioUnico = async (correo) => {
  const base = correo.split('@')[0].replace(/[^a-z0-9._-]/g, '') || 'usuario';
  let candidato = base;
  let n = 0;
  while ((await query('SELECT 1 FROM usuarios WHERE LOWER(usuario) = $1', [candidato])).rowCount) {
    n += 1;
    candidato = `${base}${n}`;
  }
  return candidato;
};

const generarPasswordTemporal = () => {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz';
  const numeros = '23456789';
  const todo = letras + numeros;
  const elegir = (set) => set[crypto.randomInt(set.length)];
  const caracteres = [elegir(letras), elegir(numeros), ...Array.from({ length: 8 }, () => elegir(todo))];
  for (let i = caracteres.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(i + 1);
    [caracteres[i], caracteres[j]] = [caracteres[j], caracteres[i]];
  }
  return caracteres.join('');
};

export const registrar = async ({ nombre, apellido, correo, password }) => {
  const correoNormalizado = correo.trim().toLowerCase();
  const existe = await query('SELECT 1 FROM usuarios WHERE LOWER(correo) = $1', [correoNormalizado]);
  if (existe.rowCount) throw new AppError('Ya existe una cuenta con ese correo', 409);

  const usuario = await generarUsuarioUnico(correoNormalizado);
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await query(
    `INSERT INTO usuarios (nombre, apellido, usuario, correo, password_hash, rol)
     VALUES ($1, $2, $3, $4, $5, 'donador')
     RETURNING ${COLUMNAS_PUBLICAS}`,
    [nombre.trim(), apellido.trim(), usuario, correoNormalizado, hash],
  );
  return { token: firmarToken(rows[0]), usuario: rows[0] };
};

export const iniciarSesion = async ({ usuario, password }) => {
  const identificador = usuario.trim().toLowerCase();
  const { rows } = await query(
    `SELECT ${COLUMNAS_PUBLICAS}, password_hash FROM usuarios
     WHERE LOWER(correo) = $1 OR LOWER(usuario) = $1 LIMIT 1`,
    [identificador],
  );
  const encontrado = rows[0];
  const valido = encontrado ? await bcrypt.compare(password, encontrado.password_hash) : false;
  if (!valido) throw new AppError('Usuario o contraseña incorrectos', 401);

  const { password_hash, ...publico } = encontrado;
  return { token: firmarToken(publico), usuario: publico };
};

export const obtenerPerfil = async (id) => {
  const { rows } = await query(`SELECT ${COLUMNAS_PUBLICAS} FROM usuarios WHERE id = $1`, [id]);
  if (!rows[0]) throw new AppError('Usuario no encontrado', 404);
  return rows[0];
};

export const cambiarRol = async (id, nuevoRol) => {
  const actual = await obtenerPerfil(id);
  if (actual.rol === 'administrador') {
    throw new AppError('El administrador no puede cambiar de rol', 403);
  }
  if (!['donador', 'voluntario'].includes(nuevoRol)) {
    throw new AppError("El rol debe ser 'voluntario' o 'donador'", 400);
  }
  const { rows } = await query(
    `UPDATE usuarios SET rol = $1 WHERE id = $2 RETURNING ${COLUMNAS_PUBLICAS}`,
    [nuevoRol, id],
  );
  return { token: firmarToken(rows[0]), usuario: rows[0] };
};

export const recuperarPassword = async (correo) => {
  const { rows } = await query(
    'SELECT id, nombre, correo, password_hash FROM usuarios WHERE LOWER(correo) = $1',
    [correo.trim().toLowerCase()],
  );
  const encontrado = rows[0];
  if (!encontrado) return;

  const temporal = generarPasswordTemporal();
  const hash = await bcrypt.hash(temporal, 10);
  await query('UPDATE usuarios SET password_hash = $1 WHERE id = $2', [hash, encontrado.id]);
  try {
    await enviarPasswordTemporal(encontrado.correo, encontrado.nombre, temporal);
  } catch (error) {
    await query('UPDATE usuarios SET password_hash = $1 WHERE id = $2', [encontrado.password_hash, encontrado.id]);
    console.error('No se pudo enviar el correo de recuperación:', error.message);
  }
};