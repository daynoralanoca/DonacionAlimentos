export const ok = (res, data = null, message = undefined, status = 200) =>
  res.status(status).json({ ok: true, data, ...(message && { message }) });

export const creado = (res, data = null, message = undefined) => ok(res, data, message, 201);