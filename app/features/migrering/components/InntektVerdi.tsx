import type {InntektVerdiResponse} from "~/features/migrering/clients/hendelse-client.server";
import {BodyShort, Box, HStack, Label, List, ReadMore, VStack} from "@navikt/ds-react";
import {norsktDatoformatMedTid, norskÅrMånedformat} from "~/utils/dato.utils";
import {formaterTilNok} from "~/utils/tekst.utils";


export default function InntektVerdi({verdi}: { verdi: InntektVerdiResponse }) {

    return (

        <ReadMore header={verdi.inntektsId}>
            <VStack gap={"space-8"}>
                <HStack gap={"space-8"} align={"center"}>
                    <Label size={"small"}>Inntekts ID:</Label>
                    <BodyShort>{verdi.inntektsId}</BodyShort>
                </HStack>
                <HStack gap={"space-8"} align={"center"}>
                    <Label size={"small"}>Begrunnelse Manuelt Redigert:</Label>
                    <BodyShort>{verdi.begrunnelseManueltRedigert || "-"}</BodyShort>
                </HStack>
                <HStack gap={"space-8"} align={"center"}>
                    <Label size={"small"}>Hentet Tidspunkt:</Label>
                    <BodyShort>{norsktDatoformatMedTid(verdi.hentetTidspunkt)}</BodyShort>
                </HStack>
                <HStack gap={"space-8"} align={"center"}>
                    <Label size={"small"}>Siste Avsluttende Kalender Måned:</Label>
                    <BodyShort>{norskÅrMånedformat(verdi.sisteAvsluttendeKalenderMåned)}</BodyShort>
                </HStack>
                <HStack gap={"space-8"} align={"center"}>
                    <Label size={"small"}>Manuelt Redigert:</Label>
                    <BodyShort>{verdi.manueltRedigert ? "Ja" : "Nei"}</BodyShort>
                </HStack>
                <VStack gap={"space-8"} align={"start"}>
                    <Label size={"small"}>Inntekter:</Label>
                    <List as="ul">
                        {verdi.inntektsListe.map((inntekt, index) => (
                            <List.Item key={index}>
                                <Box>
                                    {inntekt.klassifiserteInntekter.map((klassifisertInntekt, klassifisertInntektIndex) => (
                                        <VStack key={klassifisertInntektIndex}>
                                            <HStack gap={"space-8"} align={"center"}>
                                                <Label size={"small"}>Beløp:</Label>
                                                <BodyShort>{formaterTilNok(klassifisertInntekt.beløp)}</BodyShort>
                                            </HStack>
                                            <HStack gap={"space-8"} align={"center"}>
                                                <Label size={"small"}>Inntekt Klasse:</Label>
                                                <BodyShort>{klassifisertInntekt.inntektKlasse}</BodyShort>
                                            </HStack>
                                        </VStack>
                                    ))}
                                    <HStack gap={"space-8"} align={"center"}>
                                        <Label size={"small"}>Manuelt Redigert:</Label>
                                        <BodyShort>{inntekt.harAvvik ? "Ja" : "Nei"}</BodyShort>
                                    </HStack>
                                    <HStack gap={"space-8"} align={"center"}>
                                        <Label size={"small"}>År/Måned:</Label>
                                        <BodyShort>{norskÅrMånedformat(inntekt.årMåned)}</BodyShort>
                                    </HStack>
                                </Box>
                            </List.Item>
                        ))}
                    </List>
                </VStack>
            </VStack>
        </ReadMore>
    );
}