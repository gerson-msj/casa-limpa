import { describe, expect, test } from "bun:test"
import { obterSessaoPorId } from "./src/recursos/sessao/sessao.repository"
import { calcularIntervaloMedio, gerarDataHoraUtc, variacaoDatas } from "./src/servicos/data.service"
import { listarItens } from "./src/recursos/item/item.service"

describe("itens", () => {
    test("Obter itens", async () => {
        const idUsuario = "01a29556-02d4-70d2-977b-757b3935fcec"
        const itens = await listarItens(idUsuario)
        expect(itens).toBeArray()
    })
})

describe("dados", () => {
    test("leitura sem dados", async () => {
        const sessao = await obterSessaoPorId("abc")
        expect(sessao).toBeUndefined()
    }),
        test("leitura com dados", async () => {
            const sessao = await obterSessaoPorId("01a26f7f-7ef0-76fe-922f-ccbdc4f7fcd5")
            console.log("Sessão:", sessao)
            expect(sessao).not.toBeUndefined()
        }),
        test("Gerar UUIDv7", () => {
            const id = Bun.randomUUIDv7()
            console.log("UUIDv7:", id)
            expect(id).toBeString()
        }),
        test("Gerar Data e Hora", () => {
            const dias = 365
            const dh = gerarDataHoraUtc(dias)
            const result = new Date(dh)
            console.log("Data e Hora:", dh, result)
            expect(result).toBeDate()
        })
})

describe("datas", () => {
    test("variacao de datas", () => {
        const datainicial = "2024-01-31"
        const dataFinal = "2024-03-01"
        const result = variacaoDatas(datainicial, dataFinal)
        console.log("Variação:", result)
        expect(result).not.toBeUndefined()
    }),
        test("Variação média", () => {
            const datas = ["2026-01-01", "2026-01-10", "2026-01-26"]
            const media = calcularIntervaloMedio(datas)
            console.log("Resultado variação média:", media)
            expect(media).toBe(13)
        })
})