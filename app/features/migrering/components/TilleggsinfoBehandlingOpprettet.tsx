import {Table} from "@navikt/ds-react";
import TilleggsinfoWrap from "~/features/migrering/components/TilleggsinfoWrap";
import type {BehandlingOpprettetHendelseResponse} from "~/features/migrering/clients/hendelse-client.server";

export default function TilleggsinfoBehandlingOpprettet({data}: {
    data: BehandlingOpprettetHendelseResponse
}) {

    console.log("TilleggsinfoOpplysninger data", data);
    return (
        <TilleggsinfoWrap>
            <Table.Row>
                <Table.HeaderCell style={{verticalAlign: "top"}}>BehandlingId</Table.HeaderCell>
                <Table.DataCell>
                    {data.behandlingId}
                </Table.DataCell>
            </Table.Row>
        </TilleggsinfoWrap>
    );
}