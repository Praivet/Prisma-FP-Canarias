import type { InputHTMLAttributes } from 'react'

import buscar from '../../assets/icons/buscar.svg'

function CabeceraBuscar(props: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <label className="flex items-center gap-6 rounded-full bg-white max-lg:w-full py-2.5 pr-[18px] pl-[18px] text-base leading-6 font-semibold text-verde-oscuro">
            <input
                type="search"
                placeholder="Buscar"
                aria-label="Buscar"
                className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-verde-oscuro lg:w-32 lg:flex-none lg:focus:w-48"
                {...props}
            />
            <img src={buscar} alt="" className="size-[18px]" />
        </label>
    )
}

export default CabeceraBuscar
