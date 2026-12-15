import {BodyLong, Box, Button, Modal} from "@navikt/ds-react";
import MigreringshendelserTrekkspill from "~/features/migrering/components/MigreringshendelserTrekkspill";
import {useParams} from "react-router";


export default function MigreringshendelserDialog() {
    const { migreringId } = useParams();

    const onClose = () => {
        window.history.back();
    }
    return (
        <Modal
            open={true}
            onClose={onClose}
            header={{heading: "Migreringshendelser"}}
            size={"medium"}
            width={"100%"}
        >
            <Modal.Body>
                <BodyLong>Migrerings-ID: {migreringId}</BodyLong>
                <Box height={"80vh"} overflow={"auto"}>

                    {migreringId && (
                        <MigreringshendelserTrekkspill migreringId={migreringId}/>
                    )}
                </Box>
            </Modal.Body>
            <Modal.Footer>
                <Button type="button" onClick={onClose}>Lukk</Button>
            </Modal.Footer>
        </Modal>
    );
}