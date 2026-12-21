import type { Row, Transaction } from "@libsql/client";
import { db, type Sessao } from "../../dados";

export async function obterSessaoPorId(id: string): Promise<Sessao | undefined> {
    const rs = await db.execute(
        "SELECT Id, DhInicio, DhValidade, IdUsuario FROM Sessoes WHERE Id = :id",
        { id }
    )

    return map(rs.rows[0])
}


export async function obterSessaoPorUsuario(idUsuario: string, tx?: Transaction): Promise<Sessao | undefined> {
    const rs = await (tx ?? db).execute({
        sql: "SELECT Id, DhInicio, DhValidade, IdUsuario FROM Sessoes WHERE IdUsuario = :idUsuario",
        args: { idUsuario }
    })

    return map(rs.rows[0])
}

export async function criarSessao(sessao: Sessao, tx?: Transaction): Promise<void> {
    await (tx ?? db).execute({
        sql: `INSERT INTO Sessoes (Id, DhInicio, DhValidade, IdUsuario)
              VALUES (:id, :dhInicio, :dhValidade, :idUsuario)`,
        args: parametrosSessao(sessao)
    })
}

export async function atualizarSessao(sessao: Sessao, tx?: Transaction): Promise<void> {
    await (tx ?? db).execute({
        sql: `UPDATE Sessoes
              SET Id = :id, DhInicio = :dhInicio, DhValidade = :dhValidade
              WHERE IdUsuario = :idUsuario`,
        args: parametrosSessao(sessao)
    })
}

export async function removerSessaoPorId(id: string): Promise<void> {
    await db.execute("DELETE FROM Sessoes WHERE Id = :id", { id })
}

function parametrosSessao(sessao: Sessao) {
    return {
        id: sessao.id,
        dhInicio: sessao.dhInicio.toISOString(),
        dhValidade: sessao.dhValidade.toISOString(),
        idUsuario: sessao.idUsuario
    }
}

function map(row: Row | undefined): Sessao | undefined {
    if(!row) {
        return undefined
    }

    return {
        id: row.Id as string,
        dhInicio: new Date(row.DhInicio as string),
        dhValidade: new Date(row.DhValidade as string),
        idUsuario: row.IdUsuario as string
    }
}

