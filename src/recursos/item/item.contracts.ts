const estados = {
    semRegistros: "Sem registros",
    conhecendoRitmo: "Conhecendo o ritmo",
    limpo: "Limpeza recente",
    normal: "No ritmo habitual",
    proximoDeUmaLimpeza: "Limpeza em breve",
    limpezaSugerida: "Limpeza sugerida"
} as const

type Estado = keyof typeof estados

export type ModeloItem = {
    id: string,
    nome: string,
    nomeNormalizado: string,
    anotacaoPermanente: string | null,

    estado?: Estado,
    ultimaLimpeza?: string
    proximaLimpeza?: string
}

export type ModeloObterItens = {

}

export type RespostaListarItens = {
    itens: ModeloItem[]
}
