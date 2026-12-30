import type { Transaction } from "@libsql/client";
import { db } from "../../dados";
import type { ModeloLimpeza } from "./limpeza";

export async function incluirLimpeza(modelo: ModeloLimpeza, tx?: Transaction): Promise<string> {

    const id = Bun.randomUUIDv7()

    await (tx ?? db).execute({
        sql: `INSERT INTO Limpezas (Id, IdItem, Data, Anotacao)
              VALUES (:id, :idItem, :data, :anotacao)`,
        args: {
            id,
            idItem: modelo.idItem,
            data: modelo.data,
            anotacao: modelo.anotacao ?? null
        }
    })

    return id
}