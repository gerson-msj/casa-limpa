import Componente from "./componente"

const coresDialogo = ["primario", "secundario", "destrutivo"] as const

type DialogoConfig = {
    mensagem: string
    titulo?: string,
    ok?: string,
    cancelar?: string,
    corDialogo?: CorDialogo,
    corOk?: CorDialogo,
    corCancelar?: CorDialogo,
    bloquearDispensar?: boolean
}

type ResultadoDialogo = "ok" | "cancelar"

type CorDialogo = (typeof coresDialogo)[number]

export class Dialogo extends Componente {

    private promiseDialog: PromiseWithResolvers<ResultadoDialogo> | undefined
    private dialog!: HTMLDialogElement
    private botoes!: HTMLDivElement
    private titulo!: HTMLHeadingElement
    private conteudo!: HTMLDivElement
    private cancelar!: HTMLButtonElement
    private ok!: HTMLButtonElement

    constructor() {
        super("dialogo");
    }

    protected override async inicializacao(): Promise<void> {
        this.dialog = this.root.querySelector<HTMLDialogElement>(".dialogo")!
        this.botoes = this.dialog.querySelector<HTMLDivElement>(".botoes-dialogo")!
        this.titulo = this.dialog.querySelector<HTMLHeadingElement>(".titulo-dialogo")!
        this.conteudo = this.dialog.querySelector<HTMLDivElement>(".conteudo-dialogo")!
        this.cancelar = this.dialog.querySelector<HTMLButtonElement>("#cancelar-dialogo")!
        this.ok = this.dialog.querySelector<HTMLButtonElement>("#ok-dialogo")!

        this.ok.addEventListener("click", () => this.dialog.close("ok"))
        this.cancelar.addEventListener("click", () => this.dialog.close("cancelar"))

        this.dialog.addEventListener("close", () => {
            const resultado = this.promiseDialog
            this.promiseDialog = undefined
            resultado?.resolve(this.dialog.returnValue === "ok" ? "ok" : "cancelar")
        })
    }

    public async exibir(config: DialogoConfig): Promise<ResultadoDialogo> {
        await this.carregamento
        if (this.promiseDialog) {
            throw new Error("Já existe um diálogo aberto.")
        }

        this.configurarBackdrop(config.bloquearDispensar)
        this.configurarTitulo(config.titulo)
        this.dialog.classList.remove(...coresDialogo)
        if (config.corDialogo) {
            this.dialog.classList.add(config.corDialogo)
        }
        this.conteudo.innerHTML = config.mensagem
        this.configurarBotao(this.ok, config.ok, "Ok", config.corOk)
        this.configurarBotao(this.cancelar, config.cancelar, "Cancelar", config.corCancelar)
        this.botoes.style.display = config.ok === undefined && config.cancelar === undefined ? "none" : ""

        const resultado = Promise.withResolvers<ResultadoDialogo>()
        this.dialog.returnValue = "cancelar"
        this.promiseDialog = resultado
        try {
            this.dialog.showModal()
        } catch (erro) {
            this.promiseDialog = undefined
            throw erro
        }
        return resultado.promise
    }

    private configurarBackdrop(bloquearDispensar?: boolean): void {
        if (bloquearDispensar === true) {
            this.dialog.closedBy = "none"
            this.dialog.classList.remove("backdrop-clicavel")
        } else {
            this.dialog.closedBy = "any"
            this.dialog.classList.add("backdrop-clicavel")
        }
    }

    private configurarTitulo(texto?: string): void {
        if (!!texto) {
            this.titulo.style.display = "block"
            this.titulo.innerText = texto
            this.dialog.removeAttribute("aria-label")
            this.dialog.setAttribute("aria-labelledby", this.titulo.id)
        } else {
            this.titulo.style.display = "none"
            this.dialog.removeAttribute("aria-labelledby")
            this.dialog.setAttribute("aria-label", "Diálogo")
        }
    }

    private configurarBotao(botao: HTMLButtonElement, texto: string | undefined, textoPadrao: string, cor?: CorDialogo): void {
        if (texto !== undefined) {
            botao.style.display = ""
            botao.innerText = texto || textoPadrao
        } else {
            botao.style.display = "none"
        }

        botao.classList.remove(...coresDialogo)
        if (cor) {
            botao.classList.add(cor)
        }
    }
}

export async function incluirDialogo(): Promise<Dialogo> {
    customElements.define("dialogo-casa", Dialogo)
    const dialogo = document.querySelector("dialogo-casa") as Dialogo
    await dialogo.carregamento
    return dialogo
}
