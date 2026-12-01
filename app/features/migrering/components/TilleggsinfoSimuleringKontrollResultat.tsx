import {CheckmarkHeavyIcon, XMarkIcon} from "@navikt/aksel-icons";
import {Box, Table} from "@navikt/ds-react";
import type {
    MigreringSimuleringKontrollResultatHendelseResponse
} from "~/features/migrering/clients/hendelse-client.server";
import  {OpplysningVerdi} from "~/features/migrering/components/OpplysningVerdi";

export default function TilleggsinfoSimuleringKontrollResultat({data}: {
    data: MigreringSimuleringKontrollResultatHendelseResponse
}) {
    const kontrollerteOpplysninger = data.ok === undefined ? [] : data.ok.concat(data.feilet ?? []);
    return (

        <Box padding={"space-32"} background={"neutral-moderate"} borderRadius={"12"} borderWidth={"1"}
             borderColor={"neutral-subtle"}>

            <Table size="small">
                <Table.Header>
                    <Table.Row>
                        <Table.HeaderCell scope="col">Ok</Table.HeaderCell>
                        <Table.HeaderCell scope="col">Navn</Table.HeaderCell>
                        <Table.HeaderCell scope="col">DP-Sak verdi</Table.HeaderCell>
                        <Table.HeaderCell scope="col">Arena verdi</Table.HeaderCell>


                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    {kontrollerteOpplysninger.map((opplysning, index) => (
                        <Table.Row key={index}>
                            <Table.HeaderCell>{opplysning.ok ?
                                <CheckmarkHeavyIcon title="a11y-title" fontSize="1.5rem" color={"green"}/> :
                                <XMarkIcon title="a11y-title" fontSize="1.5rem" color={"red"}/>}</Table.HeaderCell>
                            <Table.DataCell>{opplysning.navn}</Table.DataCell>
                            <Table.DataCell><OpplysningVerdi verdi={opplysning.dpSakVerdi}/></Table.DataCell>
                            <Table.DataCell><OpplysningVerdi verdi={opplysning.arenaVerdi}/></Table.DataCell>
                        </Table.Row>
                    ))}

                </Table.Body>
            </Table>
        </Box>

    );
}