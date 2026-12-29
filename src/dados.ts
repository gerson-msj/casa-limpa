import { createClient, type Client } from "@libsql/client"

export const db: Client = createClient({
    url: Bun.env.DATABASE_URL || "file:./casa-limpa.db",
    authToken: Bun.env.DATABASE_AUTH_TOKEN ?? undefined
})

export function gerarDataHoraUtc(dias = 0): string {
    const data = new Date()
    data.setUTCDate(data.getUTCDate() + dias)
    return data.toISOString()
}

export function ehUuidV7(valor: string): boolean {
    const formato = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    return formato.test(valor)
}

export type Usuario = {
    id: string,
    nomeUsuario: string,
    senha: string
}

export type Sessao = {
    id: string,
    dhInicio: Date,
    dhValidade: Date,
    idUsuario: string
}

export type Item = {
    id: string,
    nome: string,
    nomeNormalizado: string,
    anotacaoPermanente: string | null,
    idUsuario: string
}

export type Limpeza = {
    id: string,
    data: string,
    anotacao: string | null,
    idItem: string,
}
