import {describe, expect, test} from "bun:test"
import { obterSessaoPorId } from "./src/recursos/sessao/sessao.repository"
import { gerarDataHoraUtc } from "./src/dados"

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
    test("Hash BCrypt", () => {
        const senha = "gerson"
        const hash = Bun.password.hashSync(senha)
        const valido = Bun.password.verifySync(senha, hash)
        console.log("Hash BCrypt:", {
            senha,
            hash
        })
        expect(valido).toBeTrue
    }),
    test("Gerar Data e Hora", () => {
        const dias = 365
        const dh = gerarDataHoraUtc(dias)
        const result = new Date(dh)
        console.log("Data e Hora:", dh, result)
        expect(result).toBeDate()
    })
})