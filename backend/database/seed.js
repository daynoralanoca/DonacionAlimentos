import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { pool } from '../src/config/db.js';

const carpeta = path.dirname(fileURLToPath(import.meta.url));

const aplicarEsquema = async () => {
  const sql = fs.readFileSync(path.join(carpeta, 'schema.sql'), 'utf8');
  await pool.query(sql);
};

const insertar = async (texto, filas) => {
  for (const fila of filas) await pool.query(texto, fila);
};

const sembrar = async () => {
  await pool.query('TRUNCATE entregas, beneficiarios, solicitudes, donaciones, usuarios, sedes, datos_curiosos RESTART IDENTITY CASCADE');

  const cuentas = [
    ['Administrador', 'General', 'admin', 'admin@bancoalimentario.org', 'Admin123*', 'administrador'],
    ['Valeria', 'Soto', 'voluntario1', 'voluntario1@correo.com', 'Volun123*', 'voluntario'],
    ['Andrés', 'Paredes', 'voluntario2', 'voluntario2@correo.com', 'Volun123*', 'voluntario'],
    ['Carlos', 'Mendoza', 'donador1', 'donador1@correo.com', 'Donador123*', 'donador'],
    ['Lucía', 'Fernández', 'donador2', 'donador2@correo.com', 'Donador123*', 'donador'],
    ['Mariana', 'Rojas', 'donador3', 'donador3@correo.com', 'Donador123*', 'donador']
  ];
  const filasUsuarios = [];
  for (const [nombre, apellido, usuario, correo, clave, rol] of cuentas) {
    filasUsuarios.push([nombre, apellido, usuario, correo, await bcrypt.hash(clave, 10), rol]);
  }
  await insertar(
    'INSERT INTO usuarios (nombre, apellido, usuario, correo, password_hash, rol) VALUES ($1, $2, $3, $4, $5, $6)',
    filasUsuarios
  );

  await insertar(
    `INSERT INTO donaciones (donante_id, nombre_donante, producto, tipo, cantidad, cantidad_disponible, unidad, fecha_vencimiento, descripcion, estado, registrada_por)
     VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_DATE + $8::int, $9, $10, $11)`,
    [
      [4, 'Carlos Mendoza', 'Arroz', 'grano', 100, 80, 'kg', 120, 'Arroz blanco en bolsas de 1 kg', 'disponible', 2],
      [5, 'Lucía Fernández', 'Aceite', 'aceite', 40, 30, 'litros', 200, 'Aceite vegetal en botellas de 1 litro', 'disponible', 2],
      [6, 'Mariana Rojas', 'Leche', 'lácteo', 60, 45, 'litros', 4, 'Leche entera pasteurizada', 'disponible', 3],
      [4, 'Carlos Mendoza', 'Fideos', 'pasta', 80, 80, 'paquetes', 90, 'Fideos tallarín de 500 g', 'disponible', 3],
      [5, 'Lucía Fernández', 'Lentejas', 'legumbre', 50, 40, 'kg', 6, 'Lentejas secas seleccionadas', 'disponible', 2],
      [6, 'Mariana Rojas', 'Atún', 'enlatado', 120, 100, 'latas', -12, 'Atún en aceite, lata de 170 g', 'disponible', 3],
      [4, 'Carlos Mendoza', 'Pan', 'panadería', 30, 20, 'unidades', 2, 'Pan de molde del día', 'disponible', 2],
      [5, 'Lucía Fernández', 'Frutas', 'fruta', 25, 25, 'kg', -3, 'Manzanas y plátanos maduros', 'disponible', 3],
      [6, 'Mariana Rojas', 'Enlatados variados', 'enlatado', 70, 70, 'latas', 400, 'Choclo, arvejas y duraznos en lata', 'pendiente_recepcion', null],
      [4, 'Carlos Mendoza', 'Harina', 'harina', 90, 90, 'kg', 300, 'Harina de trigo de 1 kg', 'pendiente_recepcion', null]
    ]
  );

  await insertar(
    `INSERT INTO solicitudes (usuario_id, nombre, direccion, correo, condiciones, miembros_familia, ingreso_mensual, alimentos_necesarios, estado, motivo_rechazo, voluntario_id, revisada_por, revisada_en)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CASE WHEN $12::int IS NULL THEN NULL ELSE now() - interval '14 days' END)`,
    [
      [4, 'Rosa Quispe', 'Calle Los Pinos', 'rosa.quispe@correo.com', 'Madre soltera sin empleo fijo', 5, 900, 'Arroz, aceite y leche', 'pendiente', null, null, null],
      [5, 'Julián Mamani', 'Av. Las Flores', 'julian.mamani@correo.com', 'Adulto mayor a cargo de sus nietos', 4, 700, 'Fideos, lentejas y pan', 'pendiente', null, null, null],
      [6, 'María Condori', 'Calle del Sol', 'maria.condori@correo.com', 'Jefa de hogar desempleada', 6, 600, 'Arroz, aceite y atún', 'aprobada', null, 2, 1],
      [5, 'Pedro Flores', 'Calle Mercedes', 'pedro.flores@correo.com', 'Vive solo', 1, 3500, 'Alimentos variados', 'rechazada', 'El ingreso mensual declarado supera el límite para recibir ayuda alimentaria.', null, 1]
    ]
  );

  await insertar(
    `INSERT INTO beneficiarios (nombre, direccion, correo, miembros_familia, ingreso_mensual, condiciones, activo, solicitud_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      ['María Condori', 'Calle del Sol', 'maria.condori@correo.com', 6, 600, 'Jefa de hogar desempleada', true, 3],
      ['Familia Choque', 'Av. Central', 'familia.choque@correo.com', 5, 800, 'Sin vivienda propia', true, null],
      ['Familia Ticona', 'Calle Esperanza', 'familia.ticona@correo.com', 4, 650, 'Padre con trabajo temporal', true, null],
      ['Elena Vargas', 'Av. del Parque', 'elena.vargas@correo.com', 3, 500, 'Adulta mayor con dos nietos', true, null],
      ['Familia Apaza', 'Calle San Martín', 'familia.apaza@correo.com', 7, 950, 'Familia numerosa', true, null]
    ]
  );

  await insertar(
    `INSERT INTO entregas (beneficiario_id, donacion_id, voluntario_id, solicitud_id, cantidad, observacion, fecha_entrega)
     VALUES ($1, $2, $3, $4, $5, $6, now() - ($7::int * interval '1 day'))`,
    [
      [1, 1, 2, null, 20, 'Primera entrega', 38],
      [2, 2, 3, null, 10, 'Entrega en sede', 30],
      [3, 6, 2, null, 20, 'Entrega a domicilio', 21],
      [5, 5, 2, null, 10, 'Entrega de seguimiento', 10],
      [4, 3, 3, null, 15, 'Entrega semanal', 5],
      [2, 7, 3, null, 10, 'Pan del día', 2]
    ]
  );

  await insertar(
    'INSERT INTO sedes (nombre, direccion, horario, telefono) VALUES ($1, $2, $3, $4)',
    [
      ['Sede Central', 'Calle Bolívar 120', 'Lunes a viernes, 8:00 a 17:00', '555-0101'],
      ['Sede Norte', 'Av. Libertad 450', 'Lunes a sábado, 9:00 a 16:00', '555-0102'],
      ['Sede Sur', 'Calle Los Álamos 800', 'Martes a domingo, 10:00 a 18:00', '555-0103']
    ]
  );

  await insertar(
    'INSERT INTO datos_curiosos (texto) VALUES ($1)',
    [
      ['Aproximadamente un tercio de los alimentos producidos en el mundo se desperdicia.'],
      ['Donar alimentos próximos a vencer puede evitar toneladas de desperdicio cada año.'],
      ['Las legumbres como las lentejas aportan proteína y se conservan por mucho tiempo.'],
      ['Una comida compartida mejora el ánimo de quien la da y de quien la recibe.'],
      ['El pan del día puede congelarse y conservar su calidad por semanas.'],
      ['Con un kilo de arroz se pueden preparar cerca de diez porciones.'],
      ['El voluntariado fortalece los lazos entre vecinos y comunidades.'],
      ['Las latas bien selladas pueden conservar alimentos por más de dos años.']
    ]
  );
};

const ejecutar = async () => {
  try {
    await aplicarEsquema();
    console.log('Esquema aplicado');
    if (!process.argv.includes('--esquema')) {
      await sembrar();
      console.log('Datos de ejemplo cargados');
      console.log('admin / Admin123* | voluntario1 y voluntario2 / Volun123* | donador1, donador2 y donador3 / Donador123*');
    }
  } catch (error) {
    console.error('Error en la base de datos:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

ejecutar();