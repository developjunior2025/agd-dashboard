// ── Reloj de abandono legal ───────────────────────────────────────────────────
// Ley Orgánica de Aduanas Venezuela: 30 días en zona primaria → abandono legal

export function diasEnZonaPrimaria(fechaIngreso) {
  if (!fechaIngreso) return 0
  const ms = Date.now() - new Date(fechaIngreso).getTime()
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)))
}

export function estadoAbandono(dias) {
  if (dias >= 30) return { nivel: 'critico',   color: 'red',    mensaje: 'Abandono legal consumado', restantes: 0 }
  if (dias >= 20) return { nivel: 'alerta',    color: 'orange', mensaje: `${30 - dias} días para abandono`, restantes: 30 - dias }
  if (dias >= 15) return { nivel: 'aviso',     color: 'yellow', mensaje: `${30 - dias} días restantes`, restantes: 30 - dias }
  return               { nivel: 'normal',     color: 'gray',   mensaje: `${dias} días en patio`, restantes: 30 - dias }
}
