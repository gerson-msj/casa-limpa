import type { Sessao } from "../../dados";
import { criarCookie, lerJson, respostaErro } from "../../servicos/http.server.service";
import { httpStatus } from "../../servicos/http.status";
import { abrirSessao } from "../sessao/sessao.server.service";
import { obterUsuarioPorNomeUsuario } from "../usuario/usuario.repository";
import { type ModeloEntrada, type PedidoEntrada, type RespostaEntrada } from "./entrada";

export async function postEntrada(request: Bun.BunRequest): Promise<Response> {

    try {
        const { modelo } = await lerJson<PedidoEntrada>(request)

        const { sessao, erro } = await realizarEntrada(modelo)

        if (erro) {
            const resposta: RespostaEntrada = { erro: erro }
            return Response.json(resposta, { status: httpStatus.requisicaoInvalida })
        }

        criarCookie(request, sessao!)
        return new Response(null, { status: httpStatus.semConteudo })
    } catch (error) {
        console.error(error)
        return respostaErro("Não foi possível realizar a entrada.", httpStatus.erroInterno)
    }
}

async function realizarEntrada(modelo: ModeloEntrada): Promise<{ sessao?: Sessao, erro?: string }> {
    const erro = "Nome de usuário ou senha inválidos."

    if (modelo.nomeUsuario.trim() === "" || modelo.senha === "") return { erro }

    const usuario = await obterUsuarioPorNomeUsuario(modelo.nomeUsuario)
    if (!usuario) return { erro }

    if (!Bun.password.verifySync(modelo.senha, usuario.senha)) return { erro }

    const sessao = await abrirSessao(usuario.id)
    return { sessao }
}