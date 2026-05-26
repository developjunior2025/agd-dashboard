import { z } from 'zod'

export const RecepcionWMSSchema = z.object({
  pesoRecibido:  z.coerce.number().positive('El peso debe ser mayor a 0'),
  bultos:        z.coerce.number().int().positive('Los bultos deben ser mayor a 0'),
  operador:      z.string().min(2, 'Operador requerido'),
  tipoCarga:     z.string().min(1, 'Tipo de carga requerido'),
  observaciones: z.string().optional(),
  romana1:       z.coerce.number().nonnegative().optional().or(z.literal('')),
  romana2:       z.coerce.number().nonnegative().optional().or(z.literal('')),
})

export const CitaTOSSchema = z.object({
  expedienteId:  z.string().min(1, 'Expediente requerido'),
  buque:         z.string().min(2, 'Nombre de buque requerido'),
  fecha:         z.string().min(1, 'Fecha requerida'),
  hora:          z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:MM requerido'),
  muelle:        z.string().min(1, 'Muelle requerido'),
  tipoCarga:     z.string().min(1, 'Tipo de carga requerido'),
  contenedores:  z.coerce.number().int().nonnegative().optional().or(z.literal('')),
  observaciones: z.string().optional(),
})

export const SIDUNEATranscSchema = z.object({
  nroDeclaracion:     z.string().min(1, 'Número de declaración requerido'),
  pesoDeclarado:      z.coerce.number().positive('Peso declarado requerido'),
  bultos:             z.coerce.number().int().positive('Bultos requeridos'),
  valorCIF:           z.coerce.number().positive('Valor CIF requerido'),
  regimen:            z.string().min(1, 'Régimen aduanero requerido'),
  partidaArancelaria: z.string().min(4, 'Partida arancelaria: mínimo 4 caracteres'),
  paisOrigen:         z.string().min(2, 'País de origen requerido'),
  fechaDeclaracion:   z.string().min(1, 'Fecha de declaración requerida'),
})

// ── Pre-Arribo / Manifiesto ───────────────────────────────────────────────────
export const ManifiestoSchema = z.object({
  numeroBL:           z.string().min(1, 'Número de conocimiento de embarque requerido'),
  tipoBL:             z.enum(['master', 'house', 'directo'], { errorMap: () => ({ message: 'Tipo de BL requerido' }) }),
  buque:              z.string().min(2, 'Nombre de buque requerido'),
  naviera:            z.string().min(2, 'Naviera requerida'),
  fechaArriboEstimada:z.string().min(1, 'Fecha de arribo estimada requerida'),
  puerto:             z.string().min(2, 'Puerto requerido'),
  consignatario:      z.string().min(2, 'Consignatario requerido'),
  notificado:         z.string().min(2, 'Partido notificado requerido'),
  descripcionCarga:   z.string().min(4, 'Descripción de carga requerida'),
  contenedores:       z.coerce.number().int().positive('Cantidad de contenedores requerida'),
  pesoTotalKg:        z.coerce.number().positive('Peso total requerido'),
})

// ── DUA (Declaración Única Aduanera) ─────────────────────────────────────────
export const DUASchema = z.object({
  numeroDUA:          z.string().min(1, 'Número de DUA requerido'),
  regimen:            z.enum(['importacion_definitiva', 'deposito_aduanero', 'reexportacion', 'transito'], {
                        errorMap: () => ({ message: 'Régimen aduanero requerido' }),
                      }),
  partidaArancelaria: z.string().min(4, 'Partida arancelaria: mínimo 4 caracteres'),
  valorCIF:           z.coerce.number().positive('Valor CIF requerido'),
  valorFOB:           z.coerce.number().positive('Valor FOB requerido'),
  flete:              z.coerce.number().nonnegative('Flete requerido'),
  seguro:             z.coerce.number().nonnegative('Seguro requerido'),
  paisOrigen:         z.string().min(2, 'País de origen requerido'),
  agenteAduanal:      z.string().min(2, 'Agente aduanal requerido'),
  tributos:           z.coerce.number().nonnegative('Tributos requeridos'),
})

// ── Asignación de ubicación WMS ───────────────────────────────────────────────
export const UbicacionSchema = z.object({
  zona:     z.enum(['A', 'B', 'C'], { errorMap: () => ({ message: 'Zona requerida' }) }),
  rack:     z.coerce.number().int().min(1).max(10),
  nivel:    z.coerce.number().int().min(1).max(3),
  pos:      z.coerce.number().int().min(1).max(8),
})

// ── Entrega final ─────────────────────────────────────────────────────────────
export const EntregaSchema = z.object({
  receptor: z.object({
    nombre:   z.string().min(2, 'Nombre del receptor requerido'),
    cedula:   z.string().min(6, 'Cédula requerida'),
    relacion: z.string().min(2, 'Relación con el consignatario requerida'),
  }),
  transporte: z.object({
    placa:      z.string().min(5, 'Placa del vehículo requerida'),
    conductor:  z.string().min(2, 'Nombre del conductor requerido'),
  }),
  condicion:     z.enum(['buena', 'regular', 'dañada'], { errorMap: () => ({ message: 'Condición requerida' }) }),
  observaciones: z.string().optional(),
})
