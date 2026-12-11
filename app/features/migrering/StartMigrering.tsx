import {BodyShort, Box, Button, Checkbox, HStack, Label, Link, VStack} from "@navikt/ds-react";
import {Form} from "react-router";
import {useForm} from "@rvf/react-router";
import {validerStartMigrering} from "~/utils/validering.util";
import type {components} from "../../../openapi/arena-sak-innsyn-typer";
import type {MigreringsutvalgResponse} from "~/features/migrering/clients/migrering-client.server";
import {formaterTilNorskDato} from "~/utils/dato.utils";


export default function StartMigrering({sakId, person, migreringsutvalg}: {
    sakId: string,
    person: components["schemas"]["ArenaPersonResponse"]
    migreringsutvalg: MigreringsutvalgResponse
}) {

    const startMigreringForm = useForm({
        schema: validerStartMigrering(),
        method: "post",
        defaultValues: {
            simulering: undefined,
            migreringsTidspunkt: migreringsutvalg.migreringsTidspunkt
        },
    });


    return (
        <VStack padding={"space-16"}>
            <Form  {...startMigreringForm.getFormProps()}>
                <input hidden={true} readOnly={true} name="_action" value="migrer-sak"/>
                <input
                    type="hidden"
                    name="migreringsTidspunkt"
                    value={migreringsutvalg.migreringsTidspunkt}
                />
                <Box background={"neutral-soft"}
                     borderColor="brand-blue"
                     padding="space-8"
                     borderWidth="2"
                     borderRadius="12">
                    <HStack gap={"space-32"} justify={"space-between"} align={"center"} paddingInline={"space-12"}>
                        <HStack align={"center"}>
                            <Box borderWidth={"0 1 0 0"} paddingInline="space-16">

                                <HStack gap={"space-8"} align={"center"}>
                                    <Label>Sak Id:</Label>
                                    <Link href={`/person/${person.personId}/saker/${sakId}`}>{sakId}</Link>
                                </HStack>
                            </Box>

                            <Box borderWidth={"0 1 0 0"} paddingInline="space-16">
                                <HStack gap={"space-12"} align={"center"}>
                                    <Label>Migreringstidspunkt:</Label>
                                    <BodyShort>
                                        {formaterTilNorskDato(migreringsutvalg.migreringsTidspunkt, false)}
                                    </BodyShort>
                                </HStack>
                            </Box>
                            <Box  paddingInline="space-16">
                                <Checkbox name="simulering" value="true" defaultChecked={true}>
                                    Simuler migrering
                                </Checkbox>
                            </Box>
                        </HStack>
                        <Button type="submit" loading={startMigreringForm.formState.submitStatus === 'submitting'}
                                size={"small"}
                                disabled={!migreringsutvalg.kanMigreres}
                        >
                            Start migrering
                        </Button>
                    </HStack>
                </Box>
            </Form>
        </VStack>
    );
}