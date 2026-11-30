import type {components} from "../../../../openapi/arena-migrering-typer";
import {List, Table} from "@navikt/ds-react";
import TilleggsinfoWrap from "~/features/migrering/components/TilleggsinfoWrap";
import type {
    MigreringSimuleringKontrollResultatHendelseResponse,
    MigreringSimuleringResultatHendelseResponse
} from "~/features/migrering/clients/hendelse-client.server";

export default function TilleggsinfoSimuleringKontrollResultat({data}: {
    data: MigreringSimuleringKontrollResultatHendelseResponse
}) {

    return (
        <TilleggsinfoWrap>
            {data.ok?.length === 0 || data.ok == null ? null : (
                <Table.Row>
                    <Table.HeaderCell style={{verticalAlign: "top"}}>Ok</Table.HeaderCell>
                    <Table.DataCell>
                        <List as="ul" size={"small"}>
                            {data.ok?.map((opplysning, index) => (
                                <List.Item key={index} title={opplysning.navn}>
                                    {opplysning.uuid}
                                </List.Item>
                            ))}
                        </List>
                    </Table.DataCell>
                </Table.Row>
            )}
            {data.feilet?.length === 0 || data.feilet == null ? null : (
                <Table.Row>
                    <Table.HeaderCell style={{verticalAlign: "top"}}>Feilet</Table.HeaderCell>
                    <Table.DataCell>
                        <List as="ul" size={"small"}>
                            {data.feilet?.map((opplysning, index) => (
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