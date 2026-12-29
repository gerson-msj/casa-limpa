import { Rotas } from "../rotas";
import Componente from "./componente";
import type { Dialogo } from "./dialogo";

export default class Cabecalho extends Componente {

    private titulo!: HTMLHeadingElement
    private minhaConta!: HTMLButtonElement
    private voltar!: HTMLButtonElement
    private sair!: HTMLButtonElement
    
    private dialogo: Dialogo | null = null
    private emSaida: boolean = false
    
    private valorTitulo: string | null = null
    private valorVoltar: string | null = null

    private possuiMinhaConta: boolean = false
    private possuiVoltar: boolean = false

    public aoVoltar?: () => void

    constructor() {
        super("cabecalho");
    }

    protected override async inicializacao(): Promise<void> {

        this.valorTitulo = this.getAttribute("titulo")
        this.valorVoltar = this.getAttribute("voltar")

        this.possuiMinhaConta = this.hasAttribute("minha-conta")
        this.possuiVoltar = this.hasAttribute("voltar")

        this.titulo = this.querySelector<HTMLHeadingElement>("[data-titulo]")!
        this.minhaConta = this.querySelector<HTMLButtonElement>("[data-minha-conta]")!
        this.voltar = this.querySelector<HTMLButtonElement>("[data-voltar]")!
        this.sair = this.querySelector<HTMLButtonElement>("[data-sair]")!

        this.definirComportamento()
    }

    private definirComportamento() {
        if (this.valorTitulo) {
            this.titulo.textContent = this.valorTitulo
        }

        this.minhaConta.hidden = !this.possuiMinhaConta
        this.minhaConta.addEventListener("click", () => {
            alert("Minha Conta")
        })

        this.voltar.hidden = !this.possuiVoltar
        this.voltar.addEventListener("click", () => {
            if (this.aoVoltar) {
                this.aoVoltar()
                return
            }

            window.location.assign(this.valorVoltar ?? "/")
        })

        this.sair.hidden = !this.dialogo
        this.sair.addEventListener("click", () => {
            this.realizarSaida().catch(erro => console.error("Falha ao processar a saída:", erro))
        })
    }

    public permitirSaida(dialogo: Dialogo): void {
        this.dialogo = dialogo
        this.sair.hidden = false
    }

    private async realizarSaida(): Promise<void> {
        if (!this.dialogo || this.emSaida) {
            return
        }

        this.emSaida = true

        try {
            const resultadoDialogo = await this.dialogo.exibir({
                mensagem: "<h3>Deseja mesmo sair?</h3>",
                cancelar: "Não, quero ficar.",
                ok: "Sim, vou sair.",
                corCancelar: "secundario",
                corOk: "primario"
            })

            if (resultadoDialogo === "ok") {
                await this.encerrarSessao()
            }
        } finally {
            this.emSaida = false
        }
    }

    private async encerrarSessao() {
        try {
            const resposta = await fetch(Rotas.apiSessao, { method: "DELETE" })
            if (resposta.ok) {
                window.location.replace("/")
            } else {
                throw new Error(resposta.status.toString());
            }
        } catch (error) {
            console.log("Falha ao sair: ", error)
            await this.dialogo?.exibir({
                titulo: "Não foi possível confirmar o encerramento da sessão.",
                mensagem: "Sua sessão pode continuar ativa neste dispositivo.<br/>Tente sair novamente.",
                ok: "Ok",
                corDialogo: "destrutivo",
                corOk: "primario",
                bloquearDispensar: true
            })
        }
    }
}

export async function incluirCabecalho(): Promise<Cabecalho> {
    const nomeElemento = "cabecalho-casa"
    customElements.define(nomeElemento, Cabecalho)
    const elemento = document.querySelector(nomeElemento) as Cabecalho
    await elemento.carregamento
    return elemento
}
