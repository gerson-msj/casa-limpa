import type { Row } from "@libsql/client";
import { db, type Item } from "../../dados";

export async function obterItemPorNomeNormalizado(idUsuario: string, nomeNormalizado: string): Promise<Item | undefined> {
    const rs = await db.execute(
        `SELECT Id, Nome, NomeNormalizado, IdUsuario
         FROM Itens
         WHERE IdUsuario = :idUsuario AND NomeNormalizado = :nomeNormalizado`,
        { idUsuario, nomeNormalizado }
    )

    return map(rs.rows[0])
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
