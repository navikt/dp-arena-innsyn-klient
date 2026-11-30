import type {components} from "../../../../openapi/arena-migrering-typer";
import {HGrid, List, Table} from "@navikt/ds-react";
import TilleggsinfoWrap from "~/features/migrering/components/TilleggsinfoWrap";
import type {MigreringSimuleringResultatHendelseResponse} from "~/features/migrering/clients/hendelse-client.server";

export default function TilleggsinfoSimuleringResultat({data}: {
    data: MigreringSimuleringResultatHendelseResponse
}) {

    return (
        <TilleggsinfoWrap>
            {data.simulerteOpplysninger?.length === 0 || data.simulerteOpplysninger == null ? null : (
                <Table.Row>
                    <Table.HeaderCell style={{verticalAlign: "top"}}>Opplysninger</Table.HeaderCell>
                    <Table.DataCell>
                        <List as="ul" size={"small"}>
                            {data.simulerteOpplysninger?.map((opplysning, index) => (
                                console.log("opplysning", opplysning),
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