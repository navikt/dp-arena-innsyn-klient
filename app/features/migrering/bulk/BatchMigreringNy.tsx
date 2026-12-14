import {
    hentMigreringsutvalg,
    type MigreringsutvalgResponse
} from "~/features/migrering/clients/migrering-client.server";
import {type ActionFunctionArgs, Await, Form, useLoaderData} from "react-router";
import {Suspense, useState} from "react";
import {useForm} from "@rvf/react-router";
import {validerStartBulkMigrering} from "~/utils/validering.util";
import {BodyShort, Box, Button, Checkbox, HStack, Link, VStack} from "@navikt/ds-react";
import {DataGrid} from "@navikt/ds-react/PREVIEW";
import {handleActions} from "~/features/handle-actions";
import {formaterTilNorskDato} from "~/utils/dato.utils";


export async function action({request, params}: ActionFunctionArgs) {
    return await handleActions(request, params);
}

export async function loader({request}: ActionFunctionArgs) {

    return {migreringsutvalg: hentMigreringsutvalg(request)};
}

export default function BatchMigreringNy() {
    const {migreringsutvalg} = useLoaderData<typeof loader>();
    const [valgteSaker, setValgteSaker] = useState<string[]>([]);

    const bulkMigreringForm = useForm({
        schema: validerStartBulkMigrering(),
        method: "post",
        defaultValues: {
            sakIdListe: [],
            simulering: undefined
        },
    });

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
                                    <DataGrid columns={kolonner} data={migreringsutvalg}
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
        id: "personId",
        header: "Person Id",
        bodyCell: (row) => <Link
            href={`/person/${row.personId}/saker`}>{row.personId}</Link>,
    },
    {
        id: "migreringsTidspunkt",
        header: "Migreringstidspunkt",
        bodyCell: (row) => <BodyShort>{formaterTilNorskDato(row.migreringsTidspunkt)}</BodyShort>,
    },

]satisfies (DataGrid.Columns<MigreringsutvalgResponse>[number] &
    ({ isSortable?: never } | { isSortable: boolean; id: keyof MigreringsutvalgResponse }))[];