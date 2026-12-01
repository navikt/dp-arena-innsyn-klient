import type {components} from "../../../../openapi/arena-migrering-typer";
import {Box, List, Table} from "@navikt/ds-react";
import TilleggsinfoWrap from "~/features/migrering/components/TilleggsinfoWrap";

export default function TilleggsinfoManglendeOpplysninger({data}: {
    data: components["schemas"]["MigreringManglendeOpplysningerHendelseResponse"]
}) {

    return (
        <Box padding={"space-32"} background={"neutral-moderate"} borderRadius={"12"} borderWidth={"1"}
             borderColor={"neutral-subtle"}>
            <TilleggsinfoWrap>
                {data.manglendeOpplysninger?.length === 0 || data.manglendeOpplysninger == null ? null : (
                    <Table.Row>
                        <Table.HeaderCell style={{verticalAlign: "top"}}>Manglende opplysninger</Table.HeaderCell>
                        <Table.DataCell>
                            <List as="ul" size={"small"}>
                                {data.manglendeOpplysninger?.map((opplysning, index) => (
                                    <List.Item key={index} title={opplysning.navn}>
                                        {opplysning.uuid}
                                    </List.Item>
                                ))}
                            </List>
                        </Table.DataCell>
                    </Table.Row>
                )}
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
        </Box>
    );
}