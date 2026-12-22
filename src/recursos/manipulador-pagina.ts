type Construtores = Record<string, typeof HTMLElement>
type Elementos<T extends Construtores> = {
    [K in keyof T]: InstanceType<T[K]>
}

export default abstract class ManipuladorPagina<T extends Construtores> {

    protected readonly elementos: Elementos<T>

    constructor(tiposElementos: T) {
        this.elementos = Object.fromEntries(
            Object.entries(tiposElementos).map(([id, tipo]) => {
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

}