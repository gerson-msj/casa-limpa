import type { Transaction } from "@libsql/client"
import { db, type Usuario } from "../../dados"

export async function obterUsuarioPorNomeUsuario(nomeUsuario: string): Promise<Usuario | undefined> {
    const resultado = await db.execute({
        sql: "SELECT Id, NomeUsuario, Senha FROM Usuarios WHERE NomeUsuario = :nomeUsuario",
        args: { nomeUsuario }
    })
    const usuario = resultado.rows[0]

    if (!usuario) return undefined

    return {
        id: usuario.Id as string,
        nomeUsuario: usuario.NomeUsuario as string,
        senha: usuario.Senha as string
    }
}

export async function criarUsuario(usuario: Usuario, tx?: Transaction): Promise<void> {
    const { id, nomeUsuario, senha } = usuario

    await (tx ?? db).execute({
        sql: "INSERT INTO Usuarios (Id, NomeUsuario, Senha) VALUES (:id, :nomeUsuario, :senha)",
        args: { id, nomeUsuario, senha }
    })
}
