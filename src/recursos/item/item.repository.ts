import type { Row, Transaction } from "@libsql/client";
import { db, type Item } from "../../dados";
import { normalizarTexto } from "../../servicos/html.service";
import type { ModeloObterItens } from "./item.contracts";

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

    const rs = await db.execute({
        sql: `
            WITH cteLimpezas AS (
                SELECT
                    l.IdItem,
                    l.Data,
                    ROW_NUMBER() OVER (
                        PARTITION BY l.IdItem
                        ORDER BY l.Data DESC
                    ) AS linha
                FROM Limpezas AS l
            )
            SELECT
                i.Id,
                i.Nome,
                i.NomeNormalizado,
                i.AnotacaoPermanente,
                i.IdUsuario,
                l.Data as DataLimpeza
            FROM 
                Itens AS i
                LEFT JOIN cteLimpezas AS l
                    ON l.IdItem = i.Id
                    AND l.linha <= 5
            WHERE
                IdUsuario = :idUsuario
        `,
        args: { idUsuario }
    })

    const map = rs.rows.reduce<Map<string, ResultadoObterItens>>(
        (itens, row) => {
            const key = row.Id as string
            let item = itens.get(key)
            if (!item) {
                item = {
                    id: key,
                    nome: row.Nome as string,
                    nomeNormalizado: row.NomeNormalizado as string,
                    anotacaoPermanente: row.AnotacaoPermanente as string | null,
                    idUsuario: row.IdUsuario as string,
                    datasLimpeza: []
                }
            }

            const dataLimpeza = row.DataLimpeza as string | null
            if (dataLimpeza !== null) {
                item.datasLimpeza.push(dataLimpeza)
            }

            itens.set(key, item)
            return itens
        },
        new Map<string, ResultadoObterItens>()
    )

    return [...map.values()]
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
