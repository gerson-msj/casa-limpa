import { iniciarPagina } from "../../componentes/carga"
import { incluirData, Data } from "../../componentes/data"
import { incluirMensagemErro, MensagemErro } from "../../componentes/mensagem-erro"
import { Rotas } from "../../rotas"
import { obterParametroRota } from "../../servicos/http.client.service"
import { httpStatus, type ErroHttp } from "../../servicos/http.contracts"
import type { ModeloObterItens } from "../item/item.contracts"
import ManipuladorPagina from "../manipulador-pagina"

const tipos = {
    data: Data,
    mensagemErro: MensagemErro,
    nome: HTMLHeadingElement,
    anotacao: HTMLTextAreaElement,
    contadorAnotacao: HTMLParagraphElement,
    blocoAnotacaoPermanente: HTMLDivElement,
    anotacaoPermanente: HTMLTextAreaElement,
    contadorAnotacaoPermanente: HTMLParagraphElement,
    alternarAnotacaoPermanente: HTMLButtonElement,
    cancelar: HTMLButtonElement,
    registrarLimpeza: HTMLButtonElement
}

export type ModeloLimpeza = {
    idItem: string
    data: string
    anotacao?: string
    anotacaoPermanente?: string
    anotacaoPermanenteAlterada?: boolean
}

export type PedidoIncluirLimpeza = {
    modeloLimpeza: ModeloLimpeza
}

export type RespostaIncluirLimpeza = {
    erro?: ErroHttp
}

class Limpeza extends ManipuladorPagina<typeof tipos> {

    private estadoAnotacaoPermanente = false
    private readonly dataInicial: string
    private idItem?: string

    constructor() {
        super(tipos)
        this.dataInicial = this.elementos.data.value
        this.definirComportamentos()
        this.atualizarEstadoBotoes()
    }

    private definirComportamentos() {
        const { anotacao, contadorAnotacao, anotacaoPermanente, contadorAnotacaoPermanente } = this.elementos

        const configurarAnotacao = (a: HTMLTextAreaElement, c: HTMLParagraphElement) => {
            a.oninput = () => {
                this.elementos.mensagemErro.removerErroCampo(a.id)
                this.atualizarContador(a, c)
                this.atualizarEstadoBotoes()
            }
            this.atualizarContador(a, c)
        }

        this.elementos.cabecalho.aoVoltar = () => this.voltar()
        this.elementos.data.oninput = () => {
            this.elementos.mensagemErro.removerErroCampo("data")
            this.atualizarEstadoBotoes()
        }
        configurarAnotacao(anotacao, contadorAnotacao)
        configurarAnotacao(anotacaoPermanente, contadorAnotacaoPermanente)

        this.elementos.alternarAnotacaoPermanente.onclick = () => this.editarAnotacaoPermanente(!this.estadoAnotacaoPermanente)
        this.elementos.cancelar.onclick = () => this.cancelar()
        this.elementos.registrarLimpeza.onclick = () => this.registrarLimpeza()
    }

    private async voltar(): Promise<void> {
        if (this.houveAlteracao) {
            const resultado = await this.elementos.dialogo.exibir({
                titulo: "Voltar para a página inicial",
                mensagem: "Deseja voltar?<br>As alterações não salvas serão perdidas.",
                cancelar: "Continuar editando",
                ok: "Voltar",
                corCancelar: "secundario",
                corOk: "destrutivo"
            })
            if (resultado !== "ok") {
                return
            }
        }

        this.protegerSaida(false)
        window.location.assign(Rotas.home)
    }

    private async registrarLimpeza(): Promise<void> {
        
        if (!this.houveAlteracao) {
            const data = new Date(`${this.elementos.data.value}T00:00:00`).toLocaleDateString("pt-BR", { dateStyle: "long" })
            const nome = this.elementos.nome.innerHTML
            const resultado = await this.elementos.dialogo.exibir({
                titulo: "Registrar limpeza",
                mensagem: `Deseja registrar a limpeza de “${nome}” com a data de ${data}?`,
                cancelar: "Cancelar",
                ok: "Registrar limpeza",
                corCancelar: "secundario",
                corOk: "primario"
            })
            if (resultado !== "ok") {
                return
            }
        }

        const obterTexto = (elemento: HTMLTextAreaElement) => elemento.value.trim() !== "" ? elemento.value.trim() : undefined
        const anotacaoPermanente = obterTexto(this.elementos.anotacaoPermanente)
        const modelo: ModeloLimpeza = {
            idItem: this.idItem!,
            data: this.elementos.data.value,
            anotacao: obterTexto(this.elementos.anotacao),
            anotacaoPermanente: anotacaoPermanente,
            anotacaoPermanenteAlterada: anotacaoPermanente !== this.elementos.anotacaoPermanente.defaultValue
        }
        const pedido: PedidoIncluirLimpeza = {
            modeloLimpeza: modelo
        }

        this.elementos.mensagemErro.removerErros()
        await this.requisicao(Rotas.apiLimpeza, {}, "POST", pedido)
            .sucesso(async () => {
                await this.elementos.dialogo.exibir({
                    mensagem: "A limpeza foi registrada!",
                    ok: "Ok"
                })
                this.protegerSaida(false)
                window.location.assign(Rotas.home)
            })
            .erro([httpStatus.requisicaoInvalida], erro => {
                const { idItem, ...campos } = erro.details ?? {}
                this.elementos.mensagemErro.incluirErrosCampo(campos)
                idItem?.forEach(mensagem => this.elementos.mensagemErro.incluirErroMensagem(mensagem))
                if (!idItem?.length && !Object.keys(campos).length) {
                    this.elementos.mensagemErro.incluirErroMensagem(erro.message)
                }
            })
            .executar()
    }

    private cancelar(): void {
        this.elementos.mensagemErro.removerErros()
        const { anotacao, contadorAnotacao } = this.elementos
        this.elementos.data.value = this.dataInicial
        anotacao.value = ""
        this.atualizarContador(anotacao, contadorAnotacao)
        this.editarAnotacaoPermanente(false)
    }

    private get houveAlteracao(): boolean {
        const { anotacao, anotacaoPermanente } = this.elementos
        return this.elementos.data.value !== this.dataInicial
            || anotacao.value !== anotacao.defaultValue
            || anotacaoPermanente.value !== anotacaoPermanente.defaultValue
    }

    private atualizarEstadoBotoes(): void {
        const houveAlteracao = this.houveAlteracao
        this.elementos.registrarLimpeza.disabled = !this.elementos.data.valida
        this.elementos.cancelar.disabled = !houveAlteracao
        this.protegerSaida(houveAlteracao)
    }

    private editarAnotacaoPermanente(editando: boolean): void {
        const {
            blocoAnotacaoPermanente,
            alternarAnotacaoPermanente,
            anotacaoPermanente,
            contadorAnotacaoPermanente
        } = this.elementos

        this.estadoAnotacaoPermanente = editando
        blocoAnotacaoPermanente.hidden = !editando
        alternarAnotacaoPermanente.textContent = editando ? "Cancelar edição da anotação" : "Adicionar anotação"

        if (editando) {
            anotacaoPermanente.focus()
        } else {
            anotacaoPermanente.value = anotacaoPermanente.defaultValue
            this.elementos.mensagemErro.removerErroCampo("anotacaoPermanente")
        }

        this.atualizarContador(anotacaoPermanente, contadorAnotacaoPermanente)
        this.atualizarEstadoBotoes()
    }

    public async consultarItem(): Promise<void> {
        this.idItem = obterParametroRota(Rotas.limpeza, "idItem")
        if (!this.idItem) {
            window.location.replace(Rotas.home)
            return
        }

        await this.requisicao<ModeloObterItens>(Rotas.apiItemId, { id: this.idItem })
            .sucesso(item => {
                if (item) {
                    this.elementos.nome.textContent = item.nome
                    this.elementos.anotacaoPermanente.defaultValue = item.anotacaoPermanente ?? ""
                    this.editarAnotacaoPermanente(false)
                }
            })
            .erro([httpStatus.naoEncontrado], () => {
                window.location.replace(Rotas.home)
            })
            .executar()
    }
}

await iniciarPagina(
    "restrita",
    async () => {
        await Promise.all([
            incluirData(),
            incluirMensagemErro()
        ])
        const limpeza = new Limpeza()
        await limpeza.consultarItem()
    },
    Rotas.limpeza
)
