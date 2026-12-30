import type { Cobertura } from "../componentes/cobertura"
import type { Dialogo } from "../componentes/dialogo"
import type { Rota } from "../rotas"
import { Resposta, type Method } from "../servicos/http.client.service"

/**
 * Tipo da relação contendo os construtores dos elementos,
 * identificados pelo Id.
 */
type CtorElementos = Record<string, typeof HTMLElement>

/**
 * Tipo da relação constendo as instâncias dos elementos,
 * identificados pelo Id.
 */
type Elementos<T extends CtorElementos> = {
    [K in keyof T]: InstanceType<T[K]>
}

/**
 * Manipulador de páginas.
 * 
 * Fornece acesso aos elementos da página e a requisições HTTP.
 * 
 * Informe o tipo da relação de contrutores de elementos da página.
 */
export default abstract class ManipuladorPagina<T extends CtorElementos> {

    protected readonly elementos: Elementos<T>

    /**
     * Realiza a busca das instâncias dos elementos na página,
     * de acordo com a relação de elementos informada.
     * 
     * Disponibiliza os elementos em this.elementos.
     * @param dialogo Instância do Dialogo.
     * @param construtoresElementos Relação de construtores dos elementos.
     * @param cobertura Componente de cobertura de processamento, opcional.
     */
    constructor(
        protected readonly dialogo: Dialogo,
        construtoresElementos: T,
        protected readonly cobertura?: Cobertura
    ) {
        this.elementos = Object.fromEntries(
            Object.entries(construtoresElementos).map(([id, tipo]) => {
                const el = document.getElementById(id)

                if (!(el instanceof tipo)) {
                    throw new Error(
                        `Elemento inexistente ou incompatível: ${id}`
                    )
                }

                return [id, el]
            })
        ) as Elementos<T>
    }

    private readonly antesDeSair = (evento: BeforeUnloadEvent): void => {
        evento.preventDefault()
    }

    protected protegerSaida(ativar: boolean): void {
        if (ativar) {
            window.addEventListener("beforeunload", this.antesDeSair)
        } else {
            window.removeEventListener("beforeunload", this.antesDeSair)
        }
    }

    protected atualizarContador(textArea: HTMLTextAreaElement, paragrafo: HTMLParagraphElement): void {
        const limite = textArea.maxLength.toLocaleString("pt-BR")
        const total = textArea.value.length.toLocaleString("pt-BR")
        paragrafo.textContent = `${total} / ${limite} caracteres`
    }

    protected requisicao<TResposta = undefined>(
        rota: Rota,
        parametros: Record<string, string> = {},
        metodo: Method = "GET",
        corpo?: object,
        apresentarMensagens: boolean = true
    ): Resposta<TResposta> {
        return new Resposta<TResposta>(
            this.dialogo,
            rota,
            parametros,
            metodo,
            corpo,
            apresentarMensagens,
            this.cobertura
        )
    }

}
