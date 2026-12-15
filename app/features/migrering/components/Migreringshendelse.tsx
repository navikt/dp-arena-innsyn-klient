import {Accordion, BodyShort, Box, Button, Detail, HGrid, HStack, Label, Table, Tag, VStack} from "@navikt/ds-react";
import {z} from "zod";
import {Link, useFetcher} from "react-router";
import type {loader} from "~/features/migrering/hendelse";
import type {Migreringshendelse as Hendelse} from "~/features/migrering/use-migreringshendelser";
import type {
    BehandlingOpprettetHendelseResponse,
    ForslagTilBehandlingsresultatHendelseResponse,
    MigreringHendelseResponse,
    MigreringSimuleringKontrollResultatHendelseResponse,
    MigreringSimuleringResultatHendelseResponse
} from "~/features/migrering/clients/hendelse-client.server";
import {ArrowLeftIcon, ArrowRightIcon} from "@navikt/aksel-icons";
import type {components} from "../../../../openapi/arena-migrering-typer";
import TilleggsinfoManglendeOpplysninger from "~/features/migrering/components/TilleggsinfoManglendeOpplysninger";
import TilleggsinfoOpplysninger from "~/features/migrering/components/TilleggsinfoOpplysninger";
import TilleggsinfoSimuleringResultat from "~/features/migrering/components/TilleggsinfoSimuleringResultat";
import TilleggsinfoSimuleringKontrollResultat
    from "~/features/migrering/components/TilleggsinfoSimuleringKontrollResultat";
import TilleggsinfoBehandlingOpprettet from "~/features/migrering/components/TilleggsinfoBehandlingOpprettet";
import TilleggsinfoForslagTilBehandlingsresultat
    from "~/features/migrering/components/TilleggsinfoForslagTilBehandlingsresultat";
import {formaterTilNorskDato} from "~/utils/dato.utils";


export function Migreringshendelse({hendelse}: { hendelse: Hendelse }) {
    const fetcher = useFetcher<typeof loader>();
    const laster = fetcher.state !== "idle";
    const innhold = fetcher.data?.hendelse || undefined;

    function hentDetaljer() {
        if (hendelse.id !== undefined) {
            void fetcher.load(`/api/migrering/hendelse/${hendelse.id}`);
        }
    }

    return (
        <Accordion.Item onOpenChange={(open) => {
            if (open && fetcher.data === undefined && !laster) {
                hentDetaljer();
            }
        }}>
            <Accordion.Header>
                <HStack gap={"space-12"}>
                    <HendelseTag hendelse={hendelse}/>
                    {hendelse.opprinnelse === "Intern" ? <ArrowRightIcon fontSize={"1.5rem"}/> :
                        <ArrowLeftIcon fontSize={"1.5rem"}/>}
                    <Tag variant={"moderate"} size={"small"} data-color={"neutral"}>
                        DP-SAK
                    </Tag>
                </HStack>
            </Accordion.Header>
            <Accordion.Content>
                <>
                    {hendelse.id === undefined && <p role="alert">Hendelsen mangler en ID. Kan ikke hente detaljer.</p>}
                    {laster && <p role="status">Henter hendelsen.</p>}
                    {fetcher.data?.feil && (
                        <>
                            <p role="alert">{fetcher.data.feil}</p>
                            <Button type="button" size="small" variant="secondary" onClick={hentDetaljer}
                                    disabled={laster}>
                                Prøv igjen
                            </Button>
                        </>
                    )}
                    {/*{innhold?.feil && <p role="alert">{innhold.feil}</p>}*/}
                    {innhold &&
                        <Button as={Link} to={`/migrering/meldinger/${innhold.meldingId}/raw`} size={"small"}
                                variant={"tertiary"}>Vis raw
                            melding</Button>
                        // <MigreringshendelseRawVisningDialog tekst={innhold.meldingId}/>
                    }

                    {fetcher.data?.hendelse &&
                        (
                            <VStack gap={"space-16"}>
                                <Box padding={"space-16"} background={"neutral-moderate"} borderRadius={"12"}
                                     borderWidth={"1"}
                                     borderColor={"neutral-subtle"}>

                                    <HGrid columns={3} gap={"space-16"}>
                                        <VStack gap={"space-4"} align={"start"}>
                                            <Label>MeldingId</Label>
                                            <Detail>{fetcher.data.hendelse.meldingId}</Detail>
                                        </VStack>
                                        <VStack gap={"space-4"} align={"start"}>
                                            <Label>Tidspunkt</Label>
                                            <Detail>{formaterTilNorskDato(fetcher.data.hendelse.tidspunkt, true)}</Detail>
                                        </VStack>
                                        <VStack gap={"space-4"} align={"start"}>
                                            <Label>Opprinnelse</Label>
                                            <Detail>{fetcher.data.hendelse.opprinnelse}</Detail>
                                        </VStack>
                                    </HGrid>
                                </Box>
                                <Tilleggsinfo hendelse={fetcher.data.hendelse} key={fetcher.data.hendelse.id}/>
                            </VStack>

                        )
                    }


                </>
            </Accordion.Content>
        </Accordion.Item>
    );
}

function HendelseTag({hendelse}: { hendelse: Hendelse }) {
    switch (hendelse.hendelse) {
        case "migrering_avbrutt":
            return <Tag variant="moderate" data-color={"warning"}
                        size={"small"}>{hendelse.hendelse.toLocaleUpperCase()}</Tag>;
        default:
            return <Tag variant="moderate" data-color={"success"}
                        size={"small"}>{hendelse.hendelse?.toLocaleUpperCase() ?? "Ukjent hendelse"}</Tag>;
    }
}

function Tilleggsinfo({hendelse}: { hendelse: MigreringHendelseResponse; }) {
    switch (hendelse.hendelse.toLocaleLowerCase()) {
        case "migrering_manglende_opplysninger":
            return <TilleggsinfoManglendeOpplysninger
                data={hendelse as components["schemas"]["MigreringManglendeOpplysningerHendelseResponse"]}/>;
        case "migrering_opplysninger":
            return <TilleggsinfoOpplysninger
                data={hendelse as components["schemas"]["MigreringOpplysningerHendelseResponse"]}/>;
        case "migrering_avbrutt":
            return <TilleggsinfoAvbrutt data={hendelse as components["schemas"]["MigreringAvbruttHendelseResponse"]}/>;
        case "behandling_opprettet":
            return <TilleggsinfoBehandlingOpprettet data={hendelse as BehandlingOpprettetHendelseResponse}/>;
        case "forslag_til_behandlingsresultat":
            return <TilleggsinfoForslagTilBehandlingsresultat
                data={hendelse as ForslagTilBehandlingsresultatHendelseResponse}/>;
        case "migrering_simulering_resultat":
            return <TilleggsinfoSimuleringResultat data={hendelse as MigreringSimuleringResultatHendelseResponse}/>;
        case "migrering_simulering_kontroll_resultat":
            return <TilleggsinfoSimuleringKontrollResultat
                data={hendelse as MigreringSimuleringKontrollResultatHendelseResponse}/>;
        default:
            return <BodyShort size={"small"}>Ingen tilleggsinformasjon tilgjengelig for denne hendelsen.</BodyShort>;
    }
}


function TilleggsinfoAvbrutt({data}: { data: unknown }) {
    const resultat = z.object({årsak: z.json()}).safeParse(data);
    if (!resultat.success) {
        return <p role="alert">Hendelsen har et ukjent format. Se den opprinnelige meldingen.</p>;
    }
    return (
        <Table size="small">
            <Table.Header>
                <Table.Row>
                    <Table.HeaderCell scope="col">Nøkkel</Table.HeaderCell>
                    <Table.HeaderCell scope="col">Verdi</Table.HeaderCell>
                </Table.Row>
            </Table.Header>
            <Table.Body>
                <Table.Row>
                    <Table.HeaderCell>Årsak</Table.HeaderCell>
                    <Table.DataCell>
                      <pre style={{
                          whiteSpace: "pre-wrap",
                          fontSize: "0.75rem",
                          fontFamily: "monospace",
                      }}>{JSON.stringify(resultat.data.årsak, null, 2)}</pre>
                    </Table.DataCell>
                </Table.Row>
            </Table.Body>
        </Table>
    );
}
