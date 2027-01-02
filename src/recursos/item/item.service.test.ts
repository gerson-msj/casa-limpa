import { describe, expect, test } from "bun:test"
import type { ItemEstado } from "./item.contracts"
import { descobrirEstado } from "./item.service"

type CasoEstado = [intervaloMedio: number, diasTranscorridos: number, estadoEsperado: ItemEstado]

describe("Descoberta do estado", () => {
    const casos: CasoEstado[] = [
        [1, 0, "limpo"],
        [1, 1, "limpezaSugerida"],
        [1, 2, "limpezaSugerida"],

        [2, 0, "limpo"],
        [2, 1, "proximoDeUmaLimpeza"],
        [2, 2, "limpezaSugerida"],
        [2, 3, "limpezaSugerida"],

        [3, 0, "limpo"],
        [3, 1, "limpo"],
        [3, 2, "proximoDeUmaLimpeza"],
        [3, 3, "limpezaSugerida"],
        [3, 4, "limpezaSugerida"],

        [4, 0, "limpo"],
        [4, 1, "limpo"],
        [4, 2, "normal"],
        [4, 3, "proximoDeUmaLimpeza"],
        [4, 4, "limpezaSugerida"],
        [4, 5, "limpezaSugerida"],

        [7, 0, "limpo"],
        [7, 3, "limpo"],
        [7, 4, "normal"],
        [7, 5, "normal"],
        [7, 6, "proximoDeUmaLimpeza"],
        [7, 7, "limpezaSugerida"],
        [7, 8, "limpezaSugerida"],

        [30, 0, "limpo"],
        [30, 14, "limpo"],
        [30, 15, "normal"],
        [30, 23, "normal"],
        [30, 24, "proximoDeUmaLimpeza"],
        [30, 29, "proximoDeUmaLimpeza"],
        [30, 30, "limpezaSugerida"],
        [30, 31, "limpezaSugerida"],

        [90, 0, "limpo"],
        [90, 29, "limpo"],
        [90, 30, "normal"],
        [90, 79, "normal"],
        [90, 80, "proximoDeUmaLimpeza"],
        [90, 89, "proximoDeUmaLimpeza"],
        [90, 90, "limpezaSugerida"],
        [90, 120, "limpezaSugerida"],
    ]

    test.each(casos)(
        "Intervalo de %i dia(s), dia %i → %s",
        (intervaloMedio, diasTranscorridos, estadoEsperado) => {
            expect(descobrirEstado(intervaloMedio, diasTranscorridos)).toBe(estadoEsperado)
        }
    )
})
