import {Box, Button, Checkbox, HStack, Link, VStack} from "@navikt/ds-react";
import {DataGrid} from "@navikt/ds-react/PREVIEW";
import {type ActionFunctionArgs, Await, Form, useActionData, useLoaderData} from "react-router";
import {
    hentMigreringsutvalg,
    type MigreringsutvalgResponse,
    type StartMigreringResponse
} from "~/features/migrering/clients/migrering-client.server";
import {Suspense, useState} from "react";
import {useForm} from "@rvf/react-router";
import {validerStartBulkMigrering} from "~/utils/validering.util";
import {handleActions} from "~/features/handle-actions";

export async function action({request, params}: ActionFunctionArgs) {
console.log(`action: ${JSON.stringify(params)}`);
    return await handleActions(request, params);
}

export async function loader({params, request}: ActionFunctionArgs) {

    return {migreringsutvalg: hentMigreringsutvalg(request)};
}

export default function BatchMigrering() {
    const {migreringsutvalg} = useLoaderData<typeof loader>();
    const [valgteSaker, setValgteSaker] = useState<string[]>([]);
    const migreringDataResponse = useActionData<typeof action>();

    const migreringData = Array.isArray(migreringDataResponse) ? migreringDataResponse : undefined;
    const bulkMigreringForm = useForm({
        schema: validerStartBulkMigrering(),
        method: "post",
        defaultValues: {
            sakIdListe: [],
            simulering: undefined
        },
    });


    console.log(`migreringData: ${JSON.stringify(migreringDataResponse)}`);
    console.log(bulkMigreringForm.formState.isValid)
    return (
        <Suspense fallback={<div>Laster data...</div>}>
            <Await resolve={migreringsutvalg}>
                {(migreringsutvalg) => (

                    <Form  {...bulkMigreringForm.getFormProps()}>

                        <input hidden={true} readOnly={true} name="_action" value="migrer-sak-bulk"/>
                        {valgteSaker.map((sakId) => (
                            <input
                                key={sakId}
                                hidden={true}
                                readOnly={true}
                                name="sakIdListe"
                                value={sakId}
                            />
                        ))}
                        <Box padding={"space-32"}
                             background={"neutral-moderate"}
                             borderRadius={"12"} borderWidth={"1"}
                             borderColor={"neutral-subtle"}
                        >
                            <VStack gap={"space-32"} padding={"space-16"}>
                                <HStack justify={"end"} align={"center"}>
                                    <Box paddingInline="space-16">
                                        <Checkbox name="simulering" value="true" defaultChecked={true}>
                                            Simuler migrering
                                        </Checkbox>
                                    </Box>
                                    <Button type="submit"
                                            size={"small"}
                                            loading={bulkMigreringForm.formState.submitStatus === 'submitting'}
                                    >
                                        Start bulk migrering ({valgteSaker.length})
                                    </Button>
                                </HStack>
                                <VStack height="60vh">
                                    <DataGrid columns={kolonner} data={data(migreringsutvalg, migreringData ?? [])}
                                              getRowId={(row) => row.sakId.toString()}
                                              isLoading={migreringsutvalg === undefined}
                                              selection={{
                                                  mode: "multiple",
                                                  onSelectedRowIdsChange: (selectedRowIds) => {
                                                      setValgteSaker([...selectedRowIds]);
                                                      console.log(`Valgte saker: ${JSON.stringify(selectedRowIds)}`);
                                                  }
                                              }}
                                    >
                                        <DataGrid.Table layout="fixed"
                                                        loadingContent={{variant: "content", content: "Laster data..."}}
                                                        selectionTrigger="row"

                                        />
                                    </DataGrid>
                                </VStack>
                            </VStack>
                        </Box>
                    </Form>
                )}
            </Await>
        </Suspense>
    );
}

type BatchMigreringData = {
    sakId: number,
    personId: string,
    migreringId: string | undefined,
    migreringsTidspunkt: string | undefined,
    opprettet: string | undefined,
    status: string | undefined,
    opprettetAv: string | undefined,
    simulering: boolean | undefined,
}

function data(utvalg: MigreringsutvalgResponse[], migreringer: StartMigreringResponse[]): BatchMigreringData[] {
    return utvalg.map((sak) => {
        const migrering = migreringer.find((m) => m.sakId === sak.sakId);
        return {
            sakId: sak.sakId,
            personId: sak.personId,
            migreringId: migrering?.migreringId,
            migreringsTidspunkt: migrering?.migreringsTidspunkt,
            opprettet: migrering?.opprettetTidspunkt,
            status: migrering?.status,
            opprettetAv: migrering?.initiertAv,
            simulering: migrering?.simulering,
        } as unknown as BatchMigreringData;
    });

}

const kolonner = [
    {
        id: "sakId",
        header: "Sak Id",
        bodyCell: (row) => <Link
            href={`/migrering/person/${row.personId}/saker/${row.sakId}/migreringer`}>{row.sakId}</Link>,
        isSortable: true,
        width: {defaultValue: 200, resizeMin: 150},
    },
    {
        id: "migreringId",
        header: "Migrering Id",
        bodyCell: (row) => row.migreringId ?? "-",
    },
    {
        id: "migreringsTidspunkt",
        header: "Migreringstidspunkt",
        bodyCell: (row) => row.migreringsTidspunkt ?? "-",
    },
    {
        id: "opprettet",
        header: "Opprettet",
        bodyCell: (row) => row.opprettet ?? "-",
    },
    {
        id: "status",
        header: "Status",
        bodyCell: (row) => row.status ?? "-",
    },
    {
        id: "opprettetAv",
        header: "Opprettet av",
        bodyCell: (row) => row.opprettetAv ?? "-",
    },
    {
        id: "simulering",
        header: "Simulering",
        bodyCell: (row) => row.simulering === undefined ? "-" : row.simulering ? "Ja" : "Nei",
    },
]satisfies (DataGrid.Columns<BatchMigreringData>[number] &
    ({ isSortable?: never } | { isSortable: boolean; id: keyof BatchMigreringData }))[];