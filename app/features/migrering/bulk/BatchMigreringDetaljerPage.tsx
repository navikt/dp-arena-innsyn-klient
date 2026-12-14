import {
    hentMigreringerForBulk,
    type StartMigreringResponse
} from "~/features/migrering/clients/migrering-client.server";
import {type ActionFunctionArgs, useLoaderData} from "react-router";
import {BodyShort, Box, HStack, Link, VStack} from "@navikt/ds-react";
import {DataGrid} from "@navikt/ds-react/PREVIEW";
import invariant from "tiny-invariant";
import {formaterTilNorskDato} from "~/utils/dato.utils";
import MigreringStatusTag from "~/features/migrering/components/MigreringStatusTag";


export async function loader({params, request}: ActionFunctionArgs) {

    invariant(params.bulkId, "bulkId is required");
    const bulkId = params.bulkId;
    return {migreringer: await hentMigreringerForBulk(request, bulkId)};
}

export default function BatchMigreringList() {
    const {migreringer} = useLoaderData<typeof loader>();

    return (
        <Box padding={"space-32"}
             background={"neutral-moderate"}
             borderRadius={"12"} borderWidth={"1"}
             borderColor={"neutral-subtle"}
        >
            <VStack gap={"space-32"} padding={"space-16"}>
                <HStack justify={"end"} align={"center"}>
                    <BodyShort>{migreringer.length} migreringer</BodyShort>
                </HStack>
                <VStack height="60vh">
                    <DataGrid columns={kolonner} data={migreringer}
                              getRowId={(row) => row.sakId.toString()}

                    >
                        <DataGrid.Table layout="fixed"
                                        loadingContent={{variant: "content", content: "Laster data..."}}
                                        selectionTrigger="row"

                        />
                    </DataGrid>
                </VStack>
            </VStack>
        </Box>

    );
}


const kolonner = [
    {
        id: "status",
        header: "Status",
        bodyCell: (row) => <MigreringStatusTag status={row.status}/>,
        width: {defaultValue: 150},
    },
    {
        id: "migreringId",
        header: "Migrering Id",
        bodyCell: (row) => <Link
            href={`/migrering/person/${row.personId}/saker/${row.sakId}/migreringer/${row.migreringId}`}>{row.migreringId}</Link>,
        width: {autoResizeOnce: true},
    },
    {
        id: "sakId",
        header: "Sak Id",
        bodyCell: (row) => <Link
            href={`/migrering/person/${row.personId}/saker/${row.sakId}/migreringer`}>{row.sakId}</Link>,
        isSortable: true,
        width: {autoResizeOnce: true},
    },
    {
        id: "migreringsTidspunkt",
        header: "Migreringstidspunkt",
        bodyCell: (row) => <BodyShort>{formaterTilNorskDato(row.migreringsTidspunkt)}</BodyShort>,
        width: {autoResizeOnce: true},
    },
    {
        id: "opprettet",
        header: "Opprettet",
        bodyCell: (row) => <BodyShort>{formaterTilNorskDato(row.opprettetTidspunkt, true)}</BodyShort>,
        width: {autoResizeOnce: true},
    },
    {
        id: "opprettetAv",
        header: "Opprettet av",
        bodyCell: (row) => row.initiertAv ?? "-",
        width: {autoResizeOnce: true},
    },
    {
        id: "simulering",
        header: "Simulering",
        bodyCell: (row) => row.simulering === undefined ? "-" : row.simulering ? "Ja" : "Nei",
        width: {autoResizeOnce: true},
    },
]satisfies (DataGrid.Columns<StartMigreringResponse>[number] &
    ({ isSortable?: never } | { isSortable: boolean; id: keyof StartMigreringResponse }))[];