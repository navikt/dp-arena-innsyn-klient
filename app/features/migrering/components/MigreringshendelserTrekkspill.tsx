import {Accordion, Box, Heading} from "@navikt/ds-react";
import {Migreringshendelse} from "~/features/migrering/components/Migreringshendelse";
import {useMigreringshendelser} from "~/features/migrering/use-migreringshendelser";


export default function MigreringshendelserTrekkspill({migreringId}: { migreringId: string }) {
    const {connected, hendelser, feil} = useMigreringshendelser(migreringId);
    return (
        <Box as="section" aria-label="Hendelser" background={"neutral-soft"}
             borderColor="neutral-subtle"
             padding="space-16"
             borderWidth="1"
             borderRadius="12">

            <Heading size="small" level="3">
                Status
            </Heading>
            <p role="status">{connected ? "Lytter etter hendelser." : "Kobler til hendelsesstrømmen."}</p>
            {feil && <p role="alert">{feil}</p>}
            {hendelser.length === 0 ? (
                <p>Ingen hendelser mottatt ennå.</p>
            ) : (
                <Accordion size="small">
                    {hendelser.map((hendelse, index) => (
                        <Migreringshendelse
                            key={`${migreringId}:${hendelse.id ?? `uten-id-${index}`}`}
                            hendelse={hendelse}
                        />
                    ))}
                </Accordion>
            )}

         </Box>
    );
}