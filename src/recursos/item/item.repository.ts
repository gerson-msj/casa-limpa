import type { Row, Transaction } from "@libsql/client";
import { db, type Item } from "../../dados";
import { normalizarTexto } from "../../servicos/html.service";

export async function obterItemPorNomeNormalizado(idUsuario: string, nome: string): Promise<Item | undefined> {

    const nomeNormalizado = normalizarTexto(nome)
    const rs = await db.execute(
        `SELECT Id, Nome, NomeNormalizado, AnotacaoPermanente, IdUsuario
         FROM Itens
         WHERE IdUsuario = :idUsuario AND NomeNormalizado = :nomeNormalizado`,
        { idUsuario, nomeNormalizado }
    )

    return map(rs.rows[0])
}

export async function obterItemPorId(idUsuario: string, id: string): Promise<Item | undefined> {
    const rs = await db.execute(
        `SELECT Id, Nome, NomeNormalizado, AnotacaoPermanente, IdUsuario
         FROM Itens
         WHERE IdUsuario = :idUsuario AND Id = :id`,
        { idUsuario, id }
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

type ResultadoObterItens = Item & {
    datasLimpeza: string[]
}
export async function obterItens(idUsuario: string): Promise<ResultadoObterItens[]> {

    // json_group_array reúne as datas de cada item em um único array JSON,
    // mantendo uma linha por item. Sem limpezas, retorna o texto "[]".
    // JSON.parse converte esse texto em um array de strings na aplicação.
    //
    // Na subconsulta, DESC com LIMIT 5 seleciona as cinco datas mais recentes.
    // Em json_group_array, ASC organiza essas datas da mais antiga à mais recente
    // para calcularIntervaloMedio. A última limpeza fica no fim do array.
    // Na consulta externa, o rowid automático indica a ordem de inserção dos itens.
    const rs = await db.execute({
        sql: `
            SELECT
                i.Id,
                i.Nome,
                i.NomeNormalizado,
                i.AnotacaoPermanente,
                i.IdUsuario,
                (
                    SELECT json_group_array(Data ORDER BY Data ASC)
                    FROM (
                        SELECT l.Data
                        FROM Limpezas AS l
                        WHERE l.IdItem = i.Id
                        ORDER BY l.Data DESC
                        LIMIT 5
                    )
                ) AS DatasLimpeza
            FROM Itens AS i
            WHERE i.IdUsuario = :idUsuario
            ORDER BY i.rowid ASC
        `,
        args: { idUsuario }
    })

    return rs.rows.map(row => ({
        ...map(row)!,
        datasLimpeza: JSON.parse(row.DatasLimpeza as string) as string[]
    }))
}

export async function atualizarItem(idUsuario: string, item: Item, tx?: Transaction): Promise<void> {
    await (tx ?? db).execute({
        sql: `
            UPDATE Itens SET 
                Nome = :nome,
                NomeNormalizado = :nomeNormalizado,
                AnotacaoPermanente = :anotacaoPermanente
            WHERE 
                Id = :id AND
                IdUsuario = :idUsuario`,
        args: {
            nome: item.nome,
            nomeNormalizado: normalizarTexto(item.nome),
            anotacaoPermanente: item.anotacaoPermanente ?? null,
            id: item.id,
            idUsuario: idUsuario
        }
    })
}

function map(row: Row | undefined): Item | undefined {
    if (!row) {
        return undefined
    }

    return {
        id: row.Id as string,
        nome: row.Nome as string,
        nomeNormalizado: row.NomeNormalizado as string,
        anotacaoPermanente: row.AnotacaoPermanente as string | null,
        idUsuario: row.IdUsuario as string
    }
}
