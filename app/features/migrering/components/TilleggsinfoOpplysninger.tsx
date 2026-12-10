import type {components} from "../../../../openapi/arena-migrering-typer";
import {Box, VStack} from "@navikt/ds-react";
import {DataGrid} from "@navikt/ds-react/PREVIEW";
import type {TypetOpplysningVerdiResponse} from "~/features/migrering/clients/hendelse-client.server";
import {OpplysningTypetVerdi} from "~/features/migrering/components/OpplysningVerdi";

export default function TilleggsinfoOpplysninger({data}: {
    data: components["schemas"]["MigreringOpplysningerHendelseResponse"]
}) {

    const opplysninger = data.opplysninger ?? [];
    const rader = opplysninger.map((opplysning) => {
        return {
            navn: opplysning.navn,
            uuid: opplysning.uuid,
            verdi: opplysning.verdi,
        } as OpplysningData;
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
    ]satisfies (DataGrid.Columns<OpplysningData>[number] &
        ({ isSortable?: never } | { isSortable: boolean; id: keyof OpplysningData }))[];

    return (
        <Box padding={"space-32"}
             background={"neutral-moderate"}
             borderRadius={"12"} borderWidth={"1"}
             borderColor={"neutral-subtle"}
        >
            <VStack height="60vh">
                <DataGrid columns={kolonner} data={rader} getRowId={(row) => row.uuid}>
                    <DataGrid.Table layout="fixed"/>
                </DataGrid>
            </VStack>
        </Box>
    );
}

type OpplysningData = {
    navn: string,
    uuid: string,
    verdi: TypetOpplysningVerdiResponse,
}