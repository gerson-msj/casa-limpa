import Cabecalho, { incluirCabecalho } from "../../componentes/cabecalho";
import { incluirCarga } from "../../componentes/carga";
import { Dialogo, incluirDialogo } from "../../componentes/dialogo";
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
    private mensagemErro!: HTMLDivElement
    private dialogo: Dialogo

    constructor(dialogo: Dialogo, senha: Senha) {
        this.nome = document.querySelector("#nome-usuario")!
        this.senha = senha
        this.confirmarSenha = document.querySelector("#confirmacao-senha")!
        this.cadastrar = document.querySelector("#cadastrar")!
        this.mensagemErro = document.querySelector(".mensagem-erro")!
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
    const [_cabecalho, dialogo, senha] = await Promise.all([
        incluirCabecalho(),
        incluirDialogo(),
        incluirSenha()
    ])

    const handle = new ManipuladorCadastro(dialogo, senha)

    return true
}

await incluirCarga(main)

