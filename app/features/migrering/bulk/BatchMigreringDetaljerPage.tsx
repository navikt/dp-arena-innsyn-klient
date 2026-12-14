import {
    hentMigreringerForBulk,
    type StartMigreringResponse
} from "~/features/migrering/clients/migrering-client.server";
import {type LoaderFunctionArgs, useLoaderData, useNavigation, useRevalidator, useSearchParams} from "react-router";
import {useEffect, useEffectEvent, useState} from "react";
import {BodyShort, Box, Chips, HStack, Label, Link, ProgressBar, Tag, VStack} from "@navikt/ds-react";
import {DataGrid} from "@navikt/ds-react/PREVIEW";
import invariant from "tiny-invariant";
import {formaterTilNorskDato} from "~/utils/dato.utils";
import MigreringStatusTag from "~/features/migrering/components/MigreringStatusTag";
import MigreringshendelserTrekkspill from "~/features/migrering/components/MigreringshendelserTrekkspill";

const oppdateringsintervallMs = 1_000;

export async function loader({params, request}: LoaderFunctionArgs) {

    invariant(params.bulkId, "bulkId is required");
    const bulkId = params.bulkId;
    return {bulkId, migreringer: await hentMigreringerForBulk(request, bulkId)};
}

export default function BatchMigreringList() {
    const {bulkId, migreringer} = useLoaderData<typeof loader>();
    const {revalidate, state} = useRevalidator();
    const navigation = useNavigation();
    const [searchParams, setSearchParams] = useSearchParams();
    const [valgStatus, setValgStatus] = useState<string | undefined>(undefined);
    const batchErFerdig = migreringer.length > 0 && migreringer.every(
        ({status}) => status === "BEKREFTET" || status === "AVBRUTT",
    );
    const oppdaterBatch = useEffectEvent(() => {
        if (!batchErFerdig && state === "idle" && navigation.state === "idle") {
            void revalidate();
        }
    });

    useEffect(() => {
        setValgStatus(searchParams.get("status") ?? undefined);

        if (batchErFerdig) {
            return;
        }

        const intervall = window.setInterval(oppdaterBatch, oppdateringsintervallMs);
        return () => window.clearInterval(intervall);
    }, [bulkId, batchErFerdig, searchParams]);

    const fremdrift = (migreringer.filter(({status}) => status !== "STARTET").length / migreringer.length) * 100;
    return (
        <Box padding={"space-32"}
             background={"neutral-moderate"}
             borderRadius={"12"} borderWidth={"1"}
             borderColor={"neutral-subtle"}
        >
            <VStack gap={"space-32"} padding={"space-16"}>
                <VStack gap={"space-12"}>
                    <HStack gap={"space-16"} align={"end"} justify={"space-between"}>
                        <HStack gap={"space-8"} >
                            <Label>Initiert av:</Label>
                            <BodyShort>{migreringer[0]?.initiertAv ?? "-"}</BodyShort>
                            {migreringer[0]?.simulering &&
                                <Box  paddingInline="space-12">
                                    <Tag
                                        size={"small"}
                                        variant={"moderate"}
                                        data-color={"warning"}
                                    >
                                        Simulering
                                    </Tag>
                                </Box>
                            }
                        </HStack>
                        <HStack gap={"space-16"} align={"center"} justify={"end"}>
                            <Chips size="medium">
                                <Chips.Toggle
                                    checkmark={false}
                                    selected={valgStatus === "STARTET"}
                                    onClick={() => {
                                        setValgStatus("STARTET")
                                        setSearchParams({status: "STARTET"})
                                    }}
                                    data-color={"info"}
                                >
                                    {`STARTET (${migreringer.filter(({status}) => status === "STARTET").length})`}
                                </Chips.Toggle>
                                <Chips.Toggle
                                    checkmark={false}
                                    selected={valgStatus === "BEKREFTET"}
                                    onClick={() => {
                                        setValgStatus("BEKREFTET")
                                        setSearchParams({status: "BEKREFTET"})
                                    }}
                                    data-color={"success"}
                                >
                                    {`BEKREFTET (${migreringer.filter(({status}) => status === "BEKREFTET").length})`}
                                </Chips.Toggle>

                                <Chips.Toggle
                                    checkmark={false}
                                    selected={valgStatus === "AVBRUTT"}
                                    onClick={() => {
                                        setValgStatus("AVBRUTT")
                                        setSearchParams({status: "AVBRUTT"})
                                    }}
                                    data-color={"danger"}
                                >
                                    {`AVBRUTT (${migreringer.filter(({status}) => status === "AVBRUTT").length})`}
                                </Chips.Toggle>
                                <Chips.Toggle
                                    checkmark={false}
                                    selected={valgStatus === undefined}
                                    onClick={() => {
                                        setValgStatus(undefined)
                                        setSearchParams({})
                                    }}
                                    data-color={"neutral"}
                                >
                                    {`ALLE (${migreringer.length})`}
                                </Chips.Toggle>
                            </Chips>
                        </HStack>
                    </HStack>

                    <ProgressBar size={"small"} value={fremdrift} aria-labelledby="loading"/>
                    <VStack align={"end"}  gap={"space-0"}>
                        <BodyShort size={"small"}>Fremdrift: {fremdrift.toFixed(0)}%</BodyShort>
                    </VStack>
                </VStack>
                <VStack height="60vh">
                    <DataGrid columns={kolonner}
                              data={migreringer.filter(({status}) => valgStatus === undefined ? true : status === valgStatus)}
                              getRowId={(row) => row.sakId.toString()}

                    >
                        <DataGrid.Table<typeof migreringer[number]> layout="fixed"
                                                                    loadingContent={{
                                                                        variant: "content",
                                                                        content: "Laster data..."
                                                                    }}
                                                                    detailsPanel={{
                                                                        getContent: (row) => (
                                                                            <Box margin={"space-16"}>
                                                                                <MigreringshendelserTrekkspill
                                                                                    migreringId={row.migreringId}/>
                                                                            </Box>
                                                                        ),
                                                                    }}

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
        width: {autoResizeOnce: true},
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
    // {
    //     id: "opprettetAv",
    //     header: "Opprettet av",
    //     bodyCell: (row) => row.initiertAv ?? "-",
    //     width: {autoResizeOnce: true},
    // },
    // {
    //     id: "simulering",
    //     header: "Simulering",
    //     bodyCell: (row) => row.simulering === undefined ? "-" : row.simulering ? "Ja" : "Nei",
    //     width: {autoResizeOnce: true},
    // },
]satisfies (DataGrid.Columns<StartMigreringResponse>[number] &
    ({ isSortable?: never } | { isSortable: boolean; id: keyof StartMigreringResponse }))[];