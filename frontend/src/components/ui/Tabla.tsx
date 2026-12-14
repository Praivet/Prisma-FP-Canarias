import type { ReactNode } from 'react'

export interface Columna<T> {
    titulo: string
    celda: (fila: T) => ReactNode
}

interface TablaProps<T> {
    columnas: Columna<T>[]
    filas: T[]
    clave: (fila: T) => number | string
    // With onSeleccionar the rows can be chosen with the mouse or with Enter (Figma "Fila seleccionada").
    seleccionada?: number | string | null
    onSeleccionar?: (fila: T) => void
}

// The list style of the Figma screens: grey head row and rounded rows, the chosen one in light green.
function Tabla<T>({ columnas, filas, clave, seleccionada, onSeleccionar }: TablaProps<T>) {
    return (
        <table className="w-full table-fixed border-separate border-spacing-y-2 text-sm leading-5">
            <thead className="text-left text-neutro-500">
                <tr>
                    {columnas.map((columna) => (
                        <th
                            key={columna.titulo}
                            className={`bg-fondo px-2 py-3 font-normal first:rounded-l-[10px] first:pl-4 last:rounded-r-[10px] last:pr-4`}
                        >
                            {columna.titulo}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody className="text-verde-oscuro">
                {filas.map((fila) => {
                    const id = clave(fila)
                    const activa = id === seleccionada
                    return (
                        <tr
                            key={id}
                            tabIndex={onSeleccionar ? 0 : undefined}
                            aria-selected={onSeleccionar ? activa : undefined}
                            onClick={onSeleccionar && (() => onSeleccionar(fila))}
                            onKeyDown={onSeleccionar && ((event) => event.key === 'Enter' && onSeleccionar(fila))}
                            className={`${onSeleccionar ? 'cursor-pointer outline-none hover:bg-fondo focus-visible:ring-2 focus-visible:ring-verde' : ''} ${activa ? 'bg-verde-claro font-semibold text-verde' : ''}`}
                        >
                            {columnas.map((columna) => (
                                <td
                                    key={columna.titulo}
                                    className={`truncate border-y px-2 py-3 first:rounded-l-[10px] first:border-l first:pl-4 last:rounded-r-[10px] last:border-r last:pr-4 ${activa ? 'border-verde-seleccion' : 'border-transparent'}`}
                                >
                                    {columna.celda(fila)}
                                </td>
                            ))}
                        </tr>
                    )
                })}
            </tbody>
        </table>
    )
}

export default Tabla
