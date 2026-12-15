import Componente from "./componente";

export default class Carga extends Componente {
    constructor() {
        super("carga");
    }
}

export async function  incluirCarga(main: () => Promise<boolean>): Promise<void> {
    customElements.define("carga-casa", Carga)
    const cargaCasa = document.querySelector("carga-casa") as Carga
    await cargaCasa.carregamento

    const carga = document.querySelector<HTMLDivElement>("#carga")!
    const erroCarga = document.querySelector<HTMLDivElement>("#erroCarga")!
    const pagina = document.querySelector<HTMLDivElement>("[data-carga]")!

    try {
        const resultadoMain = await main()
        if (resultadoMain) {
            carga.classList.add("nao-exibir")
            pagina.style.display = "block"
        }
    } catch (error) {
        console.error(error)
        carga.classList.add("nao-exibir")
        erroCarga.classList.remove("nao-exibir")
    }
}