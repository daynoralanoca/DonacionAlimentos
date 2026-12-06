CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  apellido VARCHAR(80) NOT NULL DEFAULT '',
  usuario VARCHAR(60) NOT NULL UNIQUE,
  correo VARCHAR(120) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  rol VARCHAR(20) NOT NULL DEFAULT 'donador' CHECK (rol IN ('donador', 'voluntario', 'administrador')),
  foto_url TEXT,
  creado_en TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS donaciones (
  id SERIAL PRIMARY KEY,
  donante_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  nombre_donante VARCHAR(120) NOT NULL,
  producto VARCHAR(120) NOT NULL,
  tipo VARCHAR(40) NOT NULL DEFAULT 'general',
  cantidad INTEGER NOT NULL CHECK (cantidad >= 0),
  cantidad_disponible INTEGER NOT NULL CHECK (cantidad_disponible >= 0),
  unidad VARCHAR(30) NOT NULL DEFAULT 'unidades',
  fecha_vencimiento DATE NOT NULL,
  descripcion TEXT,
  estado VARCHAR(25) NOT NULL DEFAULT 'pendiente_recepcion' CHECK (estado IN ('pendiente_recepcion', 'disponible', 'agotada', 'vencida')),
  registrada_por INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT now(),
  CHECK (cantidad_disponible <= cantidad)
);

CREATE TABLE IF NOT EXISTS solicitudes (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  nombre VARCHAR(120) NOT NULL,
  direccion VARCHAR(160) NOT NULL,
  correo VARCHAR(120) NOT NULL,
  condiciones TEXT,
  miembros_familia INTEGER NOT NULL DEFAULT 1 CHECK (miembros_familia >= 0),
  ingreso_mensual NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (ingreso_mensual >= 0),
  alimentos_necesarios TEXT,
  estado VARCHAR(20) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aprobada', 'rechazada', 'atendida')),
  motivo_rechazo TEXT,
  voluntario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  revisada_por INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT now(),
  revisada_en TIMESTAMP
);

CREATE TABLE IF NOT EXISTS beneficiarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  direccion VARCHAR(160) NOT NULL,
  correo VARCHAR(120),
  miembros_familia INTEGER NOT NULL DEFAULT 1 CHECK (miembros_familia >= 0),
  ingreso_mensual NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (ingreso_mensual >= 0),
  condiciones TEXT,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  solicitud_id INTEGER REFERENCES solicitudes(id) ON DELETE SET NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS entregas (
  id SERIAL PRIMARY KEY,
  beneficiario_id INTEGER NOT NULL REFERENCES beneficiarios(id),
  donacion_id INTEGER NOT NULL REFERENCES donaciones(id),
  voluntario_id INTEGER NOT NULL REFERENCES usuarios(id),
  solicitud_id INTEGER REFERENCES solicitudes(id) ON DELETE SET NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  observacion TEXT,
  fecha_entrega TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sedes (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  direccion VARCHAR(160) NOT NULL,
  horario VARCHAR(120) NOT NULL,
  telefono VARCHAR(30)
);

CREATE TABLE IF NOT EXISTS datos_curiosos (
  id SERIAL PRIMARY KEY,
  texto TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_donaciones_fecha_vencimiento ON donaciones (fecha_vencimiento);
CREATE INDEX IF NOT EXISTS idx_entregas_beneficiario_fecha ON entregas (beneficiario_id, fecha_entrega);