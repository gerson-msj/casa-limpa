import { Rotas } from "../../servicos/http/rotas";
import type { sessaoResponse } from "../sessao/sessao.controller"

const carga = document.querySelector<HTMLDivElement>("#carga")!
const erroCarga = document.querySelector<HTMLDivElement>("#erroCarga")!
const pagina = document.querySelector<HTMLDivElement>("#pagina")!
const cadastrar = document.querySelector<HTMLButtonElement>("#cadastrar")!
cadastrar.addEventListener("click", () => window.location.assign("/cadastro"))

try {
    const encerrarCarga = await main()
    if(encerrarCarga) {
        carga.classList.add("nao-exibir")
        pagina.classList.remove("nao-exibir")
    }
} catch (error) {
    console.error(error)
    carga.classList.add("nao-exibir")
    erroCarga.classList.remove("nao-exibir")
}

async function main(): Promise<boolean> {
    const autenticado = await verificarSessao()
    if(autenticado) {
        window.location.replace("/home")
        return false
    }

    return true
}

async function verificarSessao(): Promise<boolean> {
    const response = await fetch(Rotas.sessao)
    if (!response.ok) {
        throw new Error(response.status.toString());
    }
    const data = await response.json() as sessaoResponse
    return data.autenticado
}

