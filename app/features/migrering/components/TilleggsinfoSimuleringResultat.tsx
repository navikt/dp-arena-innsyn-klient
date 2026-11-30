import {List, Table, VStack} from "@navikt/ds-react";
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
                            {data.simulerteOpplysninger?.map((opplysning, index) => {
                                const verdi = opplysning.verdi;
                                let v = undefined;
                                if (verdi === undefined || verdi === null) {
                                } else if (verdi.datatype === "periode") {
                                } else if (verdi.datatype === "barn") {
                                } else if (verdi.datatype === "boolsk") {
                                    v = verdi.verdi ? "Ja" : "Nei";
                                } else {
                                    v = verdi.verdi;
                                }
                                return (
                                    <List.Item key={index} title={opplysning.navn + " (" + opplysning.uuid + ")"}>
                                        {v}
                                    </List.Item>
                                )
                            })}
                        </List>
                    </Table.DataCell>
                </Table.Row>
            )}
        </TilleggsinfoWrap>
    );
}