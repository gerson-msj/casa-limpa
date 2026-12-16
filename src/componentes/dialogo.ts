
type CorDialogo = "primario" | "secundario" | "destrutivo"

type DialogoConfig = {
    mensagem: string
    titulo?: string,
    ok?: string,
    cancelar?: string,
    corDialogo?: CorDialogo,
    corOk?: CorDialogo,
    corCancelar?: CorDialogo,
    permitirDispensar?: boolean
}

type ResultadoDialogo = "ok" | "cancelar"

const dialog = document.querySelector<HTMLDialogElement>(".dialogo")!
const botoes = dialog.querySelector<HTMLDivElement>(".botoes-dialogo")!
const titulo = dialog.querySelector<HTMLHeadingElement>(".titulo-dialogo")!
const conteudo = dialog.querySelector<HTMLDivElement>(".conteudo-dialogo")!
const cancelar = document.querySelector<HTMLButtonElement>("#cancelar-dialogo")!
const ok = document.querySelector<HTMLButtonElement>("#ok-dialogo")!

ok.addEventListener("click", () => {
    dialog.close("ok")
})

cancelar.addEventListener("click", () => {
    dialog.close("cancelar")
})

dialog.addEventListener("close", () => {
    dialogoAberto = false
    promiseDialog?.resolve(dialog.returnValue === "ok" ? "ok" : "cancelar")
})

let promiseDialog: PromiseWithResolvers<ResultadoDialogo> | undefined
let dialogoAberto = false

function configurarBackdrop(permitirDispensar?: boolean): void {
    if (permitirDispensar === true) {
        dialog.closedBy = "any"
        dialog.classList.add("backdrop-clicavel")
    } else {
        dialog.closedBy = "none"
        dialog.classList.remove("backdrop-clicavel")
    }
}

function configurarTitulo(texto?: string): void {
    if (!!texto) {
        titulo.style.display = "block"
        titulo.innerText = texto
        dialog.removeAttribute("aria-label")
        dialog.setAttribute("aria-labelledby", "titulo-dialogo")
    } else {
        titulo.style.display = "none"
        dialog.removeAttribute("aria-labelledby")
        dialog.setAttribute("aria-label", "Diálogo")
    }
}

function configurarBotao(botao: HTMLButtonElement, texto: string | undefined, textoPadrao: string, cor?: CorDialogo): void {
    if (texto !== undefined) {
        botao.style.display = ""
        botao.innerText = texto || textoPadrao
    } else {
        botao.style.display = "none"
    }

    botao.classList.remove("primario", "secundario", "destrutivo")
    if (cor) {
        botao.classList.add(cor)
    }
}

function exibirDialogo(config: DialogoConfig): Promise<ResultadoDialogo> | undefined {
    if (dialogoAberto) return

    configurarBackdrop(config.permitirDispensar)
    configurarTitulo(config.titulo)
    dialog.classList.remove("primario", "secundario", "destrutivo")
    if (config.corDialogo) {
        dialog.classList.add(config.corDialogo)
    }
    conteudo.innerHTML = config.mensagem
    configurarBotao(ok, config.ok, "Ok", config.corOk)
    configurarBotao(cancelar, config.cancelar, "Cancelar", config.corCancelar)
    botoes.style.display = config.ok === undefined && config.cancelar === undefined ? "none" : ""

    promiseDialog = Promise.withResolvers<ResultadoDialogo>()
    dialog.returnValue = "cancelar"
    dialog.showModal()
    dialogoAberto = true
    return promiseDialog.promise
}
