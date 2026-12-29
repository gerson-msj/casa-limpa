export type ModeloItem = {
    id: string,
    nome: string,
    nomeNormalizado: string,
    anotacaoPermanente: string | null,
}

export type RespostaListarItens = {
    itens: ModeloItem[]
}
