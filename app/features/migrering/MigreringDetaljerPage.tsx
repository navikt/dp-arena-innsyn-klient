import {Box, Detail, HGrid, Label, Page, VStack} from "@navikt/ds-react";
import {type ActionFunctionArgs, useLoaderData} from "react-router";
import {handleActions} from "~/features/handle-actions";
import {formaterTilNorskDato} from "~/utils/dato.utils";
import invariant from "tiny-invariant";
import {hentMigrering} from "~/features/migrering/clients/migrering-client.server";
import MigreringStatusTag from "~/features/migrering/components/MigreringStatusTag";
import MigreringshendelserTrekkspill from "~/features/migrering/components/MigreringshendelserTrekkspill";


export async function action({request, params}: ActionFunctionArgs) {
    return await handleActions(request, params);
}

export async function loader({params, request}: ActionFunctionArgs) {
    invariant(params.migreringId, "migreringId is required");

    const migrering = await hentMigrering(request, params.migreringId);

    return {
        migrering
    }
}

export default function MigreringDetaljerPage() {

    const {migrering} = useLoaderData<typeof loader>();

    return (
        <Page.Block className={"card p-4"}>
            <VStack gap={"space-16"}>
                detaljer
                <Box background={"neutral-soft"}
                     borderColor="brand-blue"
                     padding="space-16"
                     borderWidth="2"
                     borderRadius="12">
                    <HGrid columns={4} gap={"space-16"}>
                        <VStack gap={"space-4"} align={"start"}>
                            <Label>Sak Id</Label>
                            <Detail>{migrering.sakId}</Detail>
                        </VStack>
                        <VStack gap={"space-4"} align={"start"}>
                            <Label>Migrering Id</Label>
                            <Detail>{migrering.migreringId}</Detail>
                        </VStack>
                        <VStack gap={"space-4"} align={"start"}>
                            <Label>Inititert Av</Label>
                            <Detail>{migrering.initiertAv}</Detail>
                        </VStack>
                        <VStack gap={"space-4"} align={"start"}>
                            <Label>Migrerings Tidspunkt</Label>
                            <Detail>{formaterTilNorskDato(migrering.migreringsTidspunkt, false)}</Detail>
                        </VStack>
                        <VStack gap={"space-4"} align={"start"}>
                            <Label>Migrering opprettet</Label>
                            <Detail>{formaterTilNorskDato(migrering.opprettetTidspunkt, true)}</Detail>
                        </VStack>
                        <VStack gap={"space-4"} align={"start"}>
                            <Label>Simulering</Label>
                            {migrering.simulering ? "Ja" : "Nei"}
                        </VStack>
                        <VStack gap={"space-4"} align={"start"}>
                            <Label>Status</Label>
                            <MigreringStatusTag status={migrering.status}/>
                        </VStack>
                    </HGrid>
                </Box>
                <MigreringshendelserTrekkspill migreringId={migrering.migreringId }/>
            </VStack>
        </Page.Block>
    )
}