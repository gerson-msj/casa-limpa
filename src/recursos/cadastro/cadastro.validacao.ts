import type { CadastroModel, CadastroValidacao } from "./cadastro.contracts";

export function validarCadastro(cadastro: CadastroModel): CadastroValidacao | undefined {

    const { nomeUsuario, senha, confirmacaoSenha } = cadastro
    const validacao: CadastroValidacao = {}

    if (nomeUsuario.length < 5 || nomeUsuario.length > 20) {
        validacao.nomeUsuario = ["O nome de usuário deve ter de 5 a 20 caracteres."]
    } else if (/[^a-z0-9-]/.test(nomeUsuario)) {
        validacao.nomeUsuario = ["Use apenas letras minúsculas sem acentos, números ou hífens, sem espaços."]
    }

    if (senha.length < 5 || senha.length > 64) {
        validacao.senha = ["A senha deve ter de 5 a 64 caracteres."]
    } else if (confirmacaoSenha !== senha) {
        validacao.confirmacaoSenha = ["As senhas não coincidem."]
    }

    return Object.keys(validacao).length > 0 ? validacao : undefined
}
