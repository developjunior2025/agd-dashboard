/**
 * EmptyState — componente de estado vacío con icono, título y descripción.
 * Muestra mensajes contextuales cuando no hay datos que renderizar.
 */
export function EmptyState({ icon: Icon, titulo, descripcion, accion = null }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
      {Icon && <Icon size={36} className="text-muted-foreground/40" />}
      <div>
        <p className="text-sm font-semibold text-foreground">{titulo}</p>
        {descripcion && <p className="mt-1 text-xs text-muted-foreground max-w-xs mx-auto">{descripcion}</p>}
      </div>
      {accion}
    </div>
  )
}
