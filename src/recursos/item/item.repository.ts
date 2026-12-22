import type { Row } from "@libsql/client";
import { db, type Item } from "../../dados";
import { normalizarTexto } from "../../servicos/html.service";

export async function obterItemPorNomeNormalizado(idUsuario: string, nome: string): Promise<Item | undefined> {
    
    const nomeNormalizado = normalizarTexto(nome)
    const rs = await db.execute(
        `SELECT Id, Nome, NomeNormalizado, IdUsuario
         FROM Itens
         WHERE IdUsuario = :idUsuario AND NomeNormalizado = :nomeNormalizado`,
        { idUsuario, nomeNormalizado }
    )

    return map(rs.rows[0])
}

export async function incluirItem(idUsuario: string, nome: string): Promise<string> {
    const id = Bun.randomUUIDv7()
    const nomeNormalizado = normalizarTexto(nome)

    await db.execute(
        `INSERT INTO Itens (Id, IdUsuario, Nome, NomeNormalizado)
         VALUES (:id, :idUsuario, :nome, :nomeNormalizado)`,
        { id, idUsuario, nome, nomeNormalizado }
    )

    return id
}

function map(row: Row | undefined): Item | undefined {
    if (!row) {
        return undefined
    }

    return {
        id: row.Id as string,
        nome: row.Nome as string,
        nomeNormalizado: row.NomeNormalizado as string,
        idUsuario: row.IdUsuario as string
    }
}
