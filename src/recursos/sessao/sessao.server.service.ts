import type { Transaction } from "@libsql/client"
import { db, ehUuidV7, type Sessao } from "../../dados"
import { atualizarSessao, criarSessao, obterSessaoPorUsuario, removerSessaoPorId } from "./sessao.repository"

export async function abrirSessao(
    idUsuario: string,
    tx?: Transaction
): Promise<Sessao> {
    const transacao = tx ?? await db.transaction("write")

    try {
        const existente = await obterSessaoPorUsuario(idUsuario, transacao)
        const dhInicio = new Date()
        const duracaoDias = Number(Bun.env.DURACAO_SESSAO_DIAS)
        const dhValidade = new Date(dhInicio)
        dhValidade.setUTCDate(dhValidade.getUTCDate() + duracaoDias)
        const sessao: Sessao = {
            id: Bun.randomUUIDv7(),
            dhInicio,
            dhValidade,
            idUsuario
        }

        if (existente) {
            await atualizarSessao(sessao, transacao)
        } else {
            await criarSessao(sessao, transacao)
        }

        if (tx === undefined) {
            await transacao.commit()
        }

        return sessao
    } finally {
        if (tx === undefined) {
            transacao.close()
        }
    }
}

export async function encerrarSessao(id: string | null): Promise<void> {
    if (!id || !ehUuidV7(id)) return

    try {
        await removerSessaoPorId(id)
    } catch (erro) {
        console.error("Erro ao remover sessão da base de dados:", erro)
    }
}
