import nodemailer from 'nodemailer';

const escapar = (texto = '') =>
  String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const crearTransporte = () => {
  if (!process.env.MAIL_HOST) return null;
  const port = Number(process.env.MAIL_PORT) || 587;
  return nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port,
    secure: port === 465,
    auth: process.env.MAIL_USER ? { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS } : undefined,
  });
};

const transporte = crearTransporte();

const enviar = async ({ to, subject, text, html }) => {
  const from = process.env.MAIL_FROM || 'Banco Alimentario <no-responder@bancoalimentario.org>';
  if (!transporte) {
    console.log(`\n--- CORREO SIMULADO (SMTP no configurado) ---\nDe: ${from}\nPara: ${to}\nAsunto: ${subject}\n\n${text}\n---------------------------------------------\n`);
    return { simulado: true };
  }
  return transporte.sendMail({ from, to, subject, text, html });
};

export const enviarCorreoRechazo = (correo, nombre, motivo) =>
  enviar({
    to: correo,
    subject: 'Respuesta a tu solicitud de apoyo - Banco Alimentario',
    text: `Hola ${nombre},\n\nRevisamos tu solicitud de apoyo y por ahora no pudimos aprobarla.\n\nMotivo:\n${motivo}\n\nSi tu situación cambia, puedes postular nuevamente.\n\nBanco Alimentario`,
    html: `<p>Hola ${escapar(nombre)},</p><p>Revisamos tu solicitud de apoyo y por ahora no pudimos aprobarla.</p><p><strong>Motivo:</strong><br>${escapar(motivo)}</p><p>Si tu situación cambia, puedes postular nuevamente.</p><p>Banco Alimentario</p>`,
  });

export const enviarPasswordTemporal = (correo, nombre, passwordTemporal) =>
  enviar({
    to: correo,
    subject: 'Tu contraseña temporal - Banco Alimentario',
    text: `Hola ${nombre},\n\nTu contraseña temporal es: ${passwordTemporal}\n\nInicia sesión con ella y cámbiala lo antes posible.\n\nBanco Alimentario`,
    html: `<p>Hola ${escapar(nombre)},</p><p>Tu contraseña temporal es: <strong>${escapar(passwordTemporal)}</strong></p><p>Inicia sesión con ella y cámbiala lo antes posible.</p><p>Banco Alimentario</p>`,
  });