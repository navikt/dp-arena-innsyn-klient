import {Box, CopyButton, Detail, HStack, Label, Table, VStack} from "@navikt/ds-react";
import type {MigreringSimuleringResultatHendelseResponse} from "~/features/migrering/clients/hendelse-client.server";
import {OpplysningTypetVerdi} from "~/features/migrering/components/OpplysningVerdi";

export default function TilleggsinfoSimuleringResultat({data}: {
    data: MigreringSimuleringResultatHendelseResponse
}) {

    const simulerteOpplysninger = data.simulerteOpplysninger ?? [];
    return (
        <Box padding={"space-32"} background={"neutral-moderate"} borderRadius={"12"} borderWidth={"1"}
             borderColor={"neutral-subtle"}>
            <Table size="small">
                <Table.Header>
                    <Table.Row>
                        <Table.HeaderCell scope="col">Navn (Id)</Table.HeaderCell>
                        <Table.HeaderCell scope="col">Verdi</Table.HeaderCell>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    {simulerteOpplysninger.map((opplysning, index) => {
                        return (
                            <Table.Row key={index}>
                                <Table.HeaderCell>
                                    <VStack>
                                        <Label>{opplysning.navn}</Label>
                                        <Detail>
                                            <HStack gap={"space-6"} align={"center"}>
                                                {opplysning.uuid}
                                                <CopyButton copyText={opplysning.uuid || ""} size={"xsmall"}/>
                                            </HStack>
                                        </Detail>
                                    </VStack>
                                </Table.HeaderCell>
                                <Table.DataCell>
                                    <OpplysningTypetVerdi verdi={opplysning.verdi}/>
                                </Table.DataCell>
                            </Table.Row>
                        );
                    })}
                </Table.Body>
            </Table>
        </Box>
        // <TilleggsinfoWrap>
        //     {data.simulerteOpplysninger?.length === 0 || data.simulerteOpplysninger == null ? null : (
        //         <Table.Row>
        //             <Table.HeaderCell style={{verticalAlign: "top"}}>Opplysninger</Table.HeaderCell>
        //             <Table.DataCell>
        //                 <List as="ul" size={"small"}>
        //                     {data.simulerteOpplysninger?.map((opplysning, index) => {
        //                         const verdi = opplysning.verdi;
        //                         let v = undefined;
        //                         if (verdi === undefined || verdi === null) {
        //                         } else if (verdi.datatype === "periode") {
        //                         } else if (verdi.datatype === "barn") {
        //                         } else if (verdi.datatype === "boolsk") {
        //                             v = verdi.verdi ? "Ja" : "Nei";
        //                         } else {
        //                             v = verdi.verdi;
        //                         }
        //                         return (
        //                             <List.Item key={index} title={opplysning.navn + " (" + opplysning.uuid + ")"}>
        //                                 {v}
        //                             </List.Item>
        //                         )
        //                     })}
        //                 </List>
        //             </Table.DataCell>
        //         </Table.Row>
        //     )}
        // </TilleggsinfoWrap>
    );
}