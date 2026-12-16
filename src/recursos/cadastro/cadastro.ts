import { incluirCabecalho } from "../../componentes/cabecalho";
import { incluirDialogo } from "../../componentes/dialogo";

const [_, dialogo] = await Promise.all([incluirCabecalho(), incluirDialogo()])

/** Diálogo */

document.querySelector<HTMLButtonElement>("#abrir")?.addEventListener("click", () => exibir())

await exibir()

async function exibir() {
    const result = await dialogo.exibir({
        mensagem: "<b>Teste</b>",
        titulo: "título",
        ok: "Sim",
        corOk: "primario",
        cancelar: "Não",
        corCancelar: "destrutivo"
    })

    console.log("result:", result)
}





