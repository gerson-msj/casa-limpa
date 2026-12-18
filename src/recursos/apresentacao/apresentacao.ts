import { incluirCabecalho } from "../../componentes/cabecalho";
import { incluirCarga } from "../../componentes/carga";
import { Rotas } from "../../servicos/http/rotas";
import type { sessaoResponse } from "../sessao/sessao.controller"

async function main(): Promise<boolean> {
    
    const autenticado = await verificarSessao()
    if(autenticado) {
        window.location.replace("/home")
        return false
    }
    
    await incluirCabecalho()

    const cadastrar = document.querySelector<HTMLButtonElement>("#cadastrar")!
    cadastrar.addEventListener("click", () => window.location.assign("/cadastro"))

    const il01 = document.querySelector<HTMLImageElement>("#il01")!
    await il01.decode()

    //await new Promise<void>(resolve => setTimeout(() => resolve(), 5000))
    //throw new Error("Erro");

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


await incluirCarga(main, "/")

