const campos = [
    "nomeUsuario", 
    "senha", 
    "confirmacaoSenha"
] as const

type campo = (typeof campos)[number];

export type CadastroModel = Record<campo, string>
export type CadastroValidacao = Partial<Record<campo, string[]>>

export type CadastroRequest = {
    cadastro: CadastroModel
}

type CadastroResponseError = {
    message: string,
    validacoes: CadastroValidacao
}

export type CadastroResponse = {
    error: CadastroResponseError | undefined
}