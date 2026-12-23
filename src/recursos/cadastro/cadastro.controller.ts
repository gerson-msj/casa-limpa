import { criarCookie, lerJson, type AcaoHttp } from "../../servicos/http.server.service";
import { httpStatus, type ErroHttp } from "../../servicos/http.contracts";
import type { ErroCadastro, ModeloCadastro, PedidoCadastro } from "./cadastro";
import { db, type Sessao, type Usuario } from "../../dados";
import { criarUsuario, obterUsuarioPorNomeUsuario } from "../usuario/usuario.repository";
import { abrirSessao } from "../sessao/sessao.server.service";
import { validarCadastro } from "./cadastro.validacao";

export const postCadastro: AcaoHttp = async (request) => {
    const cadastroRequest = await lerJson<PedidoCadastro>(request)
    const resultado = await realizarCadastro(cadastroRequest.modeloCadastro)
    if ("erro" in resultado) {
        return Response.json(resultado.erro, { status: httpStatus.requisicaoInvalida })
    }

    criarCookie(request, resultado.sessao)
    return new Response(null, { status: httpStatus.semConteudo })
}

type ResultadoCadastro =
    | { sessao: Sessao }
    | { erro: ErroHttp }

export async function realizarCadastro(modeloCadastro: ModeloCadastro): Promise<ResultadoCadastro> {

    const campos = await validarCadastroCompleto(modeloCadastro)
    if (campos) {
        return { erro: { message: "Não foi possível concluir o cadastro.", details: campos } }
    }

    const usuario: Usuario = {
        id: Bun.randomUUIDv7(),
        nomeUsuario: modeloCadastro.nomeUsuario,
        senha: Bun.password.hashSync(modeloCadastro.senha)
    }

    const tx = await db.transaction("write")
    try {
        await criarUsuario(usuario, tx)
        const sessao = await abrirSessao(usuario.id, tx)
        await tx.commit()
        return { sessao }
    } finally {
        tx.close()
    }
}

async function validarCadastroCompleto(modeloCadastro: ModeloCadastro)
    : Promise<ErroCadastro | undefined> {

    const erroCadastro = validarCadastro(modeloCadastro)
    if (erroCadastro) {
        return erroCadastro
    }

    const usuario = await obterUsuarioPorNomeUsuario(modeloCadastro.nomeUsuario)
    if (usuario) {
        const erroCadastro: ErroCadastro = {
            nomeUsuario: ["Esse nome de usuário já está em uso. Escolha outro."]
        }
        return erroCadastro
    }

    return undefined
}
