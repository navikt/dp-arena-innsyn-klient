import type {components} from "../../../../openapi/arena-migrering-typer";
import {Box, VStack} from "@navikt/ds-react";
import {DataGrid} from "@navikt/ds-react/PREVIEW";

export default function TilleggsinfoManglendeOpplysninger({data}: {
    data: components["schemas"]["MigreringManglendeOpplysningerHendelseResponse"]
}) {

    const manglendeOpplysninger = data.manglendeOpplysninger ?? [];
    const rader = manglendeOpplysninger.map((opplysning) => {
        return {
            navn: opplysning.navn,
            uuid: opplysning.uuid,
        } as ManglendeOpplysningData;
    });
    const kolonner = [
        {
            id: "uuid",
            header: "UUID",
            bodyCell: (row) => row.uuid,
            isSortable: false,
            width: {autoResizeOnce: true},
        },
        {
            id: "navn",
            header: "Navn",
            bodyCell: (row) => row.navn,
            isSortable: true,
            width: {autoResizeOnce: true},
        }
    ]satisfies (DataGrid.Columns<ManglendeOpplysningData>[number] &
        ({ isSortable?: never } | { isSortable: boolean; id: keyof ManglendeOpplysningData }))[];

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

type ManglendeOpplysningData = {
    navn: string,
    uuid: string,
}