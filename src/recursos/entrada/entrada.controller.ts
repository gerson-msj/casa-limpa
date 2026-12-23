import type { Sessao } from "../../dados";
import { criarCookie, lerJson, respostaErro, type AcaoHttp } from "../../servicos/http.server.service";
import { httpStatus, type ErroHttp } from "../../servicos/http.contracts";
import { abrirSessao } from "../sessao/sessao.server.service";
import { obterUsuarioPorNomeUsuario } from "../usuario/usuario.repository";
import type { ModeloEntrada, PedidoEntrada } from "./entrada";

export const postEntrada: AcaoHttp = async (request) => {
    const { modelo } = await lerJson<PedidoEntrada>(request)
    const resultado = await realizarEntrada(modelo)

    if ("erro" in resultado) {
        return respostaErro(resultado.erro, httpStatus.requisicaoInvalida)
    }

    criarCookie(request, resultado.sessao)
    return new Response(null, { status: httpStatus.semConteudo })
}

type ResultadoEntrada =
    | { sessao: Sessao }
    | { erro: ErroHttp }

async function realizarEntrada(modelo: ModeloEntrada): Promise<ResultadoEntrada> {
    const erro: ErroHttp = { message: "Nome de usuário ou senha inválidos." }

    if (modelo.nomeUsuario.trim() === "" || modelo.senha === "") return { erro }

    const usuario = await obterUsuarioPorNomeUsuario(modelo.nomeUsuario)
    if (!usuario) return { erro }

    if (!Bun.password.verifySync(modelo.senha, usuario.senha)) return { erro }

    const sessao = await abrirSessao(usuario.id)
    return { sessao }
}