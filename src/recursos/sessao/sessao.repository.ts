import { db, type Sessao } from "../../dados";

export async function obterSessao(id: string): Promise<Sessao | undefined> {
    const rs = await db.execute(
        "SELECT Id, DhInicio, DhValidade, IpSessao, IdUsuario FROM Sessoes WHERE Id = :id",
        { id }
    )
    const row = rs.rows[0]

    if(!row) {
        return undefined
    }

    return {
        id: row.Id as string,
        dhInicio: new Date(row.DhInicio as string),
        dhValidade: new Date(row.DhValidade as string),
        ipSessao: row.IpSessao as string,
        idUsuario: row.IdUsuario as string
    }
}


