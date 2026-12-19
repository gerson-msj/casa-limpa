import { Rotas } from "../../servicos/http/rotas";
import type { sessaoResponse } from "./sessao.controller";

/**
 * Valida a sessão atual e redireciona de acordo com a necessidade.
 * - Páginas da área Livre redirecionam para a **Home - Restrita** quando o usuário está logado.
 * - Páginas da área Restrita redirecionam para a **Apresentação - Livre** quando o usuário não está logado.
 * @param area Identifica a localização da página, sendo livre ou restrita.
 */
export async function validarSessao(area: "livre" | "restrita"): Promise<void> {
    const autenticado = await verificarAutenticacao()

    if(area == "livre" && autenticado) {
        window.location.replace("/home")
    }

    if(area == "restrita" && !autenticado) {
        window.location.replace("/")
    }
}

async function verificarAutenticacao(): Promise<boolean> {
    const response = await fetch(Rotas.sessao)
    if (!response.ok) {
        throw new Error(`Falha ao verificar a autenticação da sessão: ${response.status}`);
    }
    const data = await response.json() as sessaoResponse
    return data.autenticado
}

