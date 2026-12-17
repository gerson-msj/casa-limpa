import { incluirCabecalho } from "../../componentes/cabecalho";
import { incluirCarga } from "../../componentes/carga";
import { incluirDialogo } from "../../componentes/dialogo";

async function main(): Promise<boolean> {
    return true
}

const [carga, cabecalho, dialogo] = await Promise.all([
    incluirCarga(main),
    incluirCabecalho(), 
    incluirDialogo()
])

