/**
 * ### Campos
 * *lista com os nomes dos campos*
 * 
 * `as const` preserva o texto exato de cada posição como tipo literal
 * e faz o TS tratar a lista como somente leitura.
 */
const campos = [
    "nomeUsuario",
    "senha",
    "confirmacaoSenha"
] as const

/**
 * ### Campo
 * *Lista de literais com os nomes dos campos*
 * 
 * `typeof campos` obtém o tipo da lista.
 * `[number]` reúne os tipos de todas as posições em uma união de literais.
 */
type campoCadastro = (typeof campos)[number];

/**
 * ### Campos Modelo
 * *objeto com atributos baseados no nome de cada campo com o valor em string de cada campo*
 * 
 * Cria um objeto em que cada campo é tanto a chave quanto o valor.
 * A asserção indica ao TS que cada valor tem o mesmo tipo literal da chave.
 */
export const camposCadastro = Object.fromEntries(campos.map(campo => [campo, campo])) as { [C in campoCadastro]: C };

/**
 * ### Modelo
 * *objeto com todos os campos*
 * 
 * Todos os campos são obrigatórios e cada valor é uma string.
 */
export type CadastroModel = Record<campoCadastro, string>

/**
 * ### Modelo de validação
 * *Lista com os campos e suas mensagens de erro*
 * 
 * Os campos são opcionais. Cada campo presente tem uma lista de mensagens de erro.
 */
export type CadastroValidacao = Partial<Record<campoCadastro, string[]>>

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