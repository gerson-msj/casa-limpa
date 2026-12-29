import { incluirCabecalho } from "../../componentes/cabecalho"
import { iniciarPagina } from "../../componentes/carga"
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

class Limpeza extends ManipuladorPagina<typeof tipos> {

    private estadoAnotacaoPermanente = false
    private readonly dataInicial: string

    constructor(
        dialogo: Dialogo,
        private readonly data: Data
    ) {
        super(dialogo, tipos)
        this.dataInicial = data.value
        this.definirComportamentos()
    }

    private definirComportamentos() {
        const { anotacao, contadorAnotacao, anotacaoPermanente, contadorAnotacaoPermanente } = this.elementos

        const configurarAnotacao = (a: HTMLTextAreaElement, c: HTMLParagraphElement) => {
            a.oninput = () => {
                this.atualizarContador(a, c)
                this.atualizarEstadoBotaoCancelar()
            }
            this.atualizarContador(a, c)
        }

        this.data.oninput = () => this.atualizarEstadoBotaoCancelar()
        configurarAnotacao(anotacao, contadorAnotacao)
        configurarAnotacao(anotacaoPermanente, contadorAnotacaoPermanente)

        this.elementos.alternarAnotacaoPermanente.onclick = () => this.editarAnotacaoPermanente(!this.estadoAnotacaoPermanente)
        this.elementos.cancelar.onclick = () => this.cancelar()
    }

    private cancelar(): void {
        const { anotacao, contadorAnotacao } = this.elementos
        this.data.value = this.dataInicial
        anotacao.value = ""
        this.atualizarContador(anotacao, contadorAnotacao)
        this.editarAnotacaoPermanente(false)
    }

    private atualizarEstadoBotaoCancelar(): void {
        const { anotacao, anotacaoPermanente, cancelar } = this.elementos
        cancelar.disabled = this.data.value === this.dataInicial
            && anotacao.value === anotacao.defaultValue
            && anotacaoPermanente.value === anotacaoPermanente.defaultValue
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
        this.atualizarEstadoBotaoCancelar()
    }

    public async consultarItem(): Promise<void> {
        const idItem = obterParametroRota(Rotas.limpeza, "idItem")
        if (!idItem) {
            window.location.replace(Rotas.home)
            return
        }

        await this.requisicao<ModeloItem>(Rotas.apiItemId, { id: idItem })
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

    const [_cabecalho, dialogo, data] = await Promise.all([
        incluirCabecalho(),
        incluirDialogo(),
        incluirData()
    ])

    const limpeza = new Limpeza(dialogo, data)
    await limpeza.consultarItem()
}, Rotas.limpeza, () => {
    document.querySelector<Data>("data-casa")?.focus()
})
