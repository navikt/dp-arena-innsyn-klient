import type {components} from "../../../../openapi/arena-migrering-typer";
import {List, Table} from "@navikt/ds-react";
import TilleggsinfoWrap from "~/features/migrering/components/TilleggsinfoWrap";
import type {ForslagTilBehandlingsresultatHendelseResponse} from "~/features/migrering/clients/hendelse-client.server";

export default function TilleggsinfoForslagTilBehandlingsresultat({data}: {
    data: ForslagTilBehandlingsresultatHendelseResponse
}) {

    console.log("TilleggsinfoOpplysninger data", data);
    return (
        <TilleggsinfoWrap>
            {data.opplysninger?.length === 0 || data.opplysninger == null ? null : (
                <Table.Row>
                    <Table.HeaderCell style={{verticalAlign: "top"}}>Opplysninger</Table.HeaderCell>
                    <Table.DataCell>
                        <List as="ul" size={"small"}>
                            {data.opplysninger?.map((opplysning, index) => (
                                <List.Item key={index} title={opplysning.navn}>
                                    {opplysning.uuid}
                                </List.Item>
                            ))}
                        </List>
                    </Table.DataCell>
                </Table.Row>
            )}
        </TilleggsinfoWrap>
    );
}