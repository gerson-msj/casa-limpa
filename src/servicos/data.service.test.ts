import { describe, expect, test } from "bun:test"
import { proximaLimpezaAproximada } from "./data.service"

type CasoProximaLimpeza = [
    diasRestantes: number,
    textoEsperado: string | undefined
]

describe("Próxima limpeza aproximada", () => {
    const casos: CasoProximaLimpeza[] = [
        [-30, "Quando for conveniente"],
        [-1, "Quando for conveniente"],
        [0, "Quando for conveniente"],

        [1, "Amanhã"],

        [2, "Em dois dias"],

        [3, "Em poucos dias"],
        [4, "Em poucos dias"],

        [5, "Em alguns dias"],
        [6, "Em alguns dias"],

        [7, "Em cerca de uma semana"],
        [8, "Em cerca de uma semana"],
        [9, "Em cerca de uma semana"],
        [10, "Em cerca de uma semana"],

        [11, undefined],
        [90, undefined]
    ]

    test.each(casos)(
        "%i dia(s) restante(s) → %s",
        (diasRestantes, textoEsperado) => {
            expect(proximaLimpezaAproximada(diasRestantes)).toBe(textoEsperado)
        }
    )
})