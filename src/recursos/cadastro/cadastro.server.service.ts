import { db, type Sessao, type Usuario } from "../../dados";
import { criarSessao } from "../sessao/sessao.repository";
import { abrirSessao } from "../sessao/sessao.server.service";
import { criarUsuario, obterUsuarioPorNomeUsuario } from "../usuario/usuario.repository";
import type { CadastroModel, CadastroRequest, ErroCadastro } from "./cadastro.contracts";
import { validarCadastro } from "./cadastro.validacao";

type resultadoRealizarCadastro = {
    sessao?: Sessao,
    erroCadastro?: ErroCadastro
}

export async function realizarCadastro(cadastro: CadastroModel): Promise<resultadoRealizarCadastro> {

    const erroCadastro = await validarCadastroCompleto(cadastro)
    if (erroCadastro) {
        return { erroCadastro }
    }

    const usuario: Usuario = {
        id: Bun.randomUUIDv7(),
        nomeUsuario: cadastro.nomeUsuario,
        senha: Bun.password.hashSync(cadastro.senha)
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

async function validarCadastroCompleto(cadastro: CadastroModel)
    : Promise<ErroCadastro | undefined> {

    const erroCadastro = validarCadastro(cadastro)
    if (erroCadastro) {
        return erroCadastro
    }

    const usuario = await obterUsuarioPorNomeUsuario(cadastro.nomeUsuario)
    if (usuario) {
        const erroCadastro: ErroCadastro = {
            nomeUsuario: ["Esse nome de usuário já está em uso. Escolha outro."]
        }
        return erroCadastro
    }

    return undefined
}