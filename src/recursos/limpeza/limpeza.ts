import Cabecalho, { incluirCabecalho } from "../../componentes/cabecalho"
import { iniciarPagina } from "../../componentes/carga"
import { Cobertura, incluirCobertura } from "../../componentes/cobertura"
import { incluirData, type Data } from "../../componentes/data"
import { incluirDialogo } from "../../componentes/dialogo"
import type { Dialogo } from "../../componentes/dialogo"
import { Rotas } from "../../rotas"
import { obterParametroRota } from "../../servicos/http.client.service"
import { httpStatus } from "../../servicos/http.contracts"
import type { ModeloItem } from "../item/item.contracts"
import ManipuladorPagina from "../manipulador-pagina"
import { validarSessaoCliente } from "../sessao/sessao.client.service"

const tipos = {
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
}

export type PedidoLimpeza = {
    modeloLimpeza: ModeloLimpeza
}

class Limpeza extends ManipuladorPagina<typeof tipos> {

    private estadoAnotacaoPermanente = false
    private readonly dataInicial: string
    private idItem?: string

    constructor(
        private readonly cabecalho: Cabecalho,
        dialogo: Dialogo,
        private readonly data: Data,
        cobertura: Cobertura
    ) {
        super(dialogo, tipos, cobertura)
        this.dataInicial = data.value
        this.definirComportamentos()
        this.atualizarEstadoBotoes()
    }

    private definirComportamentos() {
        const { anotacao, contadorAnotacao, anotacaoPermanente, contadorAnotacaoPermanente } = this.elementos

        const configurarAnotacao = (a: HTMLTextAreaElement, c: HTMLParagraphElement) => {
            a.oninput = () => {
                this.atualizarContador(a, c)
                this.atualizarEstadoBotoes()
            }
            this.atualizarContador(a, c)
        }

        this.cabecalho.aoVoltar = () => this.voltar()
        this.data.oninput = () => this.atualizarEstadoBotoes()
        configurarAnotacao(anotacao, contadorAnotacao)
        configurarAnotacao(anotacaoPermanente, contadorAnotacaoPermanente)

        this.elementos.alternarAnotacaoPermanente.onclick = () => this.editarAnotacaoPermanente(!this.estadoAnotacaoPermanente)
        this.elementos.cancelar.onclick = () => this.cancelar()
        this.elementos.registrarLimpeza.onclick = () => this.registrarLimpeza()
    }

    private async voltar(): Promise<void> {
        if (this.houveAlteracao) {
            const resultado = await this.dialogo.exibir({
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
            const data = new Date(`${this.data.value}T00:00:00`).toLocaleDateString("pt-BR", { dateStyle: "long" })
            const nome = this.elementos.nome.innerHTML
            const resultado = await this.dialogo.exibir({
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
        const modelo: ModeloLimpeza = {
            idItem: this.idItem!,
            data: this.data.value,
            anotacao: obterTexto(this.elementos.anotacao),
            anotacaoPermanente: obterTexto(this.elementos.anotacaoPermanente)
        }
        const pedido: PedidoLimpeza = {
            modeloLimpeza: modelo
        }
        
    }

    private cancelar(): void {
        const { anotacao, contadorAnotacao } = this.elementos
        this.data.value = this.dataInicial
        anotacao.value = ""
        this.atualizarContador(anotacao, contadorAnotacao)
        this.editarAnotacaoPermanente(false)
    }

    private get houveAlteracao(): boolean {
        const { anotacao, anotacaoPermanente } = this.elementos
        return this.data.value !== this.dataInicial
            || anotacao.value !== anotacao.defaultValue
            || anotacaoPermanente.value !== anotacaoPermanente.defaultValue
    }

    private atualizarEstadoBotoes(): void {
        const houveAlteracao = this.houveAlteracao
        this.elementos.registrarLimpeza.disabled = !this.data.valida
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

        await this.requisicao<ModeloItem>(Rotas.apiItemId, { id: this.idItem })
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

await iniciarPagina(async () => {
    await validarSessaoCliente("restrita")

    const [cabecalho, dialogo, data, cobertura] = await Promise.all([
        incluirCabecalho(),
        incluirDialogo(),
        incluirData(),
        incluirCobertura()
    ])

    const limpeza = new Limpeza(cabecalho, dialogo, data, cobertura)
    await limpeza.consultarItem()
}, Rotas.limpeza, () => {
    document.querySelector<Data>("data-casa")?.focus()
})
