import {Box, Button, CopyButton, Modal} from "@navikt/ds-react";
import {type LoaderFunctionArgs, useLoaderData} from "react-router";
import invariant from "tiny-invariant";
import {hentMelding} from "~/features/migrering/clients/melding-client.server";


export async function loader({request, params}: LoaderFunctionArgs) {
    invariant(params.meldingId, "meldingId is required");
    const meldingId = params.meldingId;

    if (!meldingId) {
        return new Response("Missing meldingId", {status: 400});
    }

    const melding = await hentMelding(request, meldingId);

    return {melding};

}

export default function MigreringshendelseRawVisningDialog() {
    const {melding} = useLoaderData<typeof loader>();

    const onClose = () => {
        window.history.back();
    }
    return (

        <Modal
            open={true}
            header={{heading: "Raw melding"}}
            size={"medium"}
            width={"100%"}
            onClose={onClose}
        >
            <Modal.Body>
                <CopyButton copyText={JSON.stringify(melding, null, 2)} text={"Kopier melding"}
                            activeText={"Kopiert!"}/>
                <Box padding={"space-32"} background={"neutral-moderate"} borderRadius={"12"} borderWidth={"1"}
                     borderColor={"neutral-subtle"} as={"pre"} style={{
                    whiteSpace: "pre-wrap",
                    fontSize: "0.75rem",
                    fontFamily: "monospace",
                }}>
                    {JSON.stringify(melding, null, 2)}
                </Box>


            </Modal.Body>
            <Modal.Footer>

                <Button
                    type="button"
                    variant="secondary"
                    onClick={onClose}
                >
                    Lukk
                </Button>

            </Modal.Footer>
        </Modal>
    );
}