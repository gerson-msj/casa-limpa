const estados = {
    semRegistros: "Sem registros",
    conhecendoRitmo: "Conhecendo o ritmo",
    limpo: "Limpeza recente",
    normal: "No ritmo habitual",
    proximoDeUmaLimpeza: "Limpeza em breve",
    limpezaSugerida: "Limpeza sugerida"
} as const

export type ItemEstado = keyof typeof estados

export type ModeloObterItem = {
    id: string,
    nome: string,
    nomeNormalizado: string,
    anotacaoPermanente: string | null
}

export type ModeloObterItens = ModeloObterItem & {
    estado: ItemEstado,
    ultimaLimpeza?: string
    proximaLimpeza?: string
}

export type RespostaListarItens = {
    itens: ModeloObterItens[]
}
