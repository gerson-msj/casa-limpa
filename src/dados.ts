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

const formatoDataBrasilia = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo"
})

export function obterDataHoje(): string {
    return formatoDataBrasilia.format(new Date())
}

export function ehData(valor: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(valor) || valor.startsWith("0000-")) return false

    const data = new Date(valor)
    return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === valor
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
