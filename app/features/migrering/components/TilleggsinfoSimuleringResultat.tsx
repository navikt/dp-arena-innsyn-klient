import {Box, VStack} from "@navikt/ds-react";
import type {
    MigreringSimuleringResultatHendelseResponse,
    TypetOpplysningVerdiResponse
} from "~/features/migrering/clients/hendelse-client.server";
import {DataGrid} from "@navikt/ds-react/PREVIEW";
import {OpplysningTypetVerdi} from "~/features/migrering/components/OpplysningVerdi";


export default function TilleggsinfoSimuleringResultat({data}: {
    data: MigreringSimuleringResultatHendelseResponse
}) {

    const simulerteOpplysninger = data.simulerteOpplysninger ?? [];
    const rader = simulerteOpplysninger.map((opplysning) => {
        return {
            navn: opplysning.navn,
            uuid: opplysning.uuid,
            verdi: opplysning.verdi,
        } as SimuleringOpplysningData;
    });
    const kolonner = [
        {
            id: "uuid",
            header: "UUID",
            bodyCell: (row) => row.uuid,
            isSortable: false,
            width: {defaultValue: 200, resizeMin: 150},
        },
        {
            id: "navn",
            header: "Navn",
            bodyCell: (row) => row.navn,
            isSortable: true,
            width: {defaultValue: 300, resizeMin: 200},
        },
        {
            id: "verdi",
            header: "Verdi",
            bodyCell: (row) => <OpplysningTypetVerdi verdi={row.verdi}/>,
            isSortable: false,
            width: {autoResizeOnce: true}
        }
    ]satisfies (DataGrid.Columns<SimuleringOpplysningData>[number] &
        ({ isSortable?: never } | { isSortable: boolean; id: keyof SimuleringOpplysningData }))[];
    return (
        <Box padding={"space-32"} background={"neutral-moderate"} borderRadius={"12"} borderWidth={"1"}
             borderColor={"neutral-subtle"}>

            <VStack height="60vh">
                <DataGrid columns={kolonner} data={rader} getRowId={(row) => row.uuid}>
                    <DataGrid.Table layout="fixed"/>
                </DataGrid>
            </VStack>
        </Box>

    );
}

type SimuleringOpplysningData = {
    navn: string,
    uuid: string,
    verdi: TypetOpplysningVerdiResponse,
}