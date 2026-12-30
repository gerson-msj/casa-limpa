import type { Dialogo } from "../../componentes/dialogo";
import { Rotas } from "../../rotas";
import { Resposta } from "../../servicos/http.client.service";
import type { SessaoResponse } from "./sessao.controller";


export type Area = "livre" | "restrita"

/**
 * Valida a sessão atual e redireciona de acordo com a necessidade.
 * - Páginas da área Livre redirecionam para a **Home - Restrita** quando o usuário está logado.
 * - Páginas da área Restrita redirecionam para a **Apresentação - Livre** quando o usuário não está logado.
 * @param area Identifica a localização da página, sendo livre ou restrita.
 */
export async function validarSessaoCliente(area: Area, dialogo: Dialogo): Promise<boolean> {

    let autenticado: boolean | undefined

    await new Resposta<SessaoResponse>(dialogo, Rotas.apiSessao, {}, "GET", undefined, false)
        .sucesso(sessao => {
            autenticado = sessao?.autenticado
        })
        .executar()

    if (autenticado === undefined) {
        throw new Error("Não foi possível validar a sessão.")
    }

    if (area === "livre" && autenticado) {
        window.location.replace(Rotas.home)
        return false
    }

    if (area === "restrita" && !autenticado) {
        window.location.replace("/")
        return false
    }

    return true

}
