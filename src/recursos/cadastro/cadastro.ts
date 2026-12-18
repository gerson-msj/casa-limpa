import Cabecalho, { incluirCabecalho } from "../../componentes/cabecalho";
import { incluirCarga } from "../../componentes/carga";
import { Dialogo, incluirDialogo } from "../../componentes/dialogo";
import { incluirMensagemErro, MensagemErro } from "../../componentes/mensagem-erro";
import { incluirSenha, Senha } from "../../componentes/senha";

type Cadastro = {
    nome?: string,
    senha?: string,
    confirmacaoSenha?: string
}

class ManipuladorCadastro {

    private nome!: HTMLInputElement
    private senha: Senha
    private confirmarSenha!: HTMLInputElement
    private cadastrar!: HTMLButtonElement
    private mensagemErro: MensagemErro
    private dialogo: Dialogo

    constructor(
        dialogo: Dialogo,
        senha: Senha,
        mensagemErro: MensagemErro
    ) {
        this.nome = document.querySelector("#nome-usuario")!
        this.senha = senha
        this.confirmarSenha = document.querySelector("#confirmacao-senha")!
        this.cadastrar = document.querySelector("#cadastrar")!
        this.mensagemErro = mensagemErro
        this.dialogo = dialogo
        this.definirComportamentos()
    }

    public get cadastro(): Cadastro {
        const obterValor = (campo: HTMLInputElement | Senha): string | undefined => {
            return campo.value.trim() !== "" ? campo.value.trim() : undefined
        }

        return {
            nome: obterValor(this.nome),
            senha: obterValor(this.senha),
            confirmacaoSenha: obterValor(this.confirmarSenha)
        }
    }

    public definirComportamentos(): void {
        this.cadastrar.disabled = true
        this.nome.focus()

        const reacaoBotaoCadastrar = () => {
            const c = this.cadastro
            this.cadastrar.disabled = !c.nome || !c.senha || !c.confirmacaoSenha
        }

        this.nome.addEventListener("input", () => reacaoBotaoCadastrar())
        this.senha.addEventListener("input", () => reacaoBotaoCadastrar())
        this.confirmarSenha.addEventListener("input", () => reacaoBotaoCadastrar())
    }
}

async function main(): Promise<boolean> {
    const [_cabecalho, dialogo, senha, mensagemErro] = await Promise.all([
        incluirCabecalho(),
        incluirDialogo(),
        incluirSenha(),
        incluirMensagemErro()
    ])

    const manipulador = new ManipuladorCadastro(dialogo, senha, mensagemErro)

    return true
}

await incluirCarga(main, "/cadastro")

const validadorVazio = (valor: string | undefined): boolean => !valor || valor.trim() === ""
const quantidadeCaracteres = (valor: string, min: number, max: number) => valor.length < min || valor.length > max
    
type Validador = (valor: string | undefined) => string | undefined

const validadoresNome: Validador[] = [
    // Vazio
    valor => validadorVazio(valor) ? "Informe o nome de usuário." : undefined,
    
    // Quantidade de caracteres
    valor => !!valor && quantidadeCaracteres(valor, 5, 20) ? "O nome de usuário deve ter de 5 a 20 caracteres" : undefined,

    // Combinação de caracteres
    valor => !!valor && /[^a-z0-9]/.test(valor) ? "O nome de usuário deve ter apenas letras minúsculas sem acentos, números ou espaços." : undefined
]






/**
 * | Quando | Mensagem de erro |
|---|---|
| O campo está vazio | “Informe o nome de usuário.” |
| O nome tem menos de 5 ou mais de 20 caracteres | “O nome de usuário deve ter de 5 a 20 caracteres.” |
| O nome contém caracteres fora de `a–z` e `0–9`, como maiúsculas, acentos ou espaços | “Use apenas letras minúsculas sem acentos ou números, sem espaços.” |
| O nome já está em uso | “Esse nome de usuário já está em uso. Escolha outro.” |
 */

