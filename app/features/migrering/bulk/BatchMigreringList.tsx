import {useState} from "react";
import {AnimatePresence, motion} from "motion/react";
import {BodyShort, Box, Button, Heading, HStack, LinkCard, Page, Tag} from "@navikt/ds-react";
import {ChevronLeftDoubleIcon, ChevronRightDoubleIcon, MigrationIcon} from "@navikt/aksel-icons";
import {type ActionFunctionArgs, Link, Outlet, useLoaderData, useParams} from "react-router";
import {formaterTilNorskDato} from "~/utils/dato.utils";
import {hentBulkMigreringer} from "~/features/migrering/clients/migrering-client.server";


export async function loader({request}: ActionFunctionArgs) {

    const migreringer = await hentBulkMigreringer(request);
    return {migreringer};
}

export default function BatchMigreringList() {
    const {migreringer} = useLoaderData<typeof loader>();
    const [erLukket, setErLukket] = useState(false);
    const params = useParams()


    return (
        <>
            <div className="relative">

                <AnimatePresence initial={false}>
                    {!erLukket && (
                        <motion.div
                            initial={{width: 0, opacity: 0}}
                            animate={{width: 350, opacity: 1}}
                            exit={{width: 0, opacity: 0}}
                            transition={{duration: 0.2, ease: "easeInOut"}}
                        >
                            <aside className={"flex flex-col gap-4"}>
                                <div className={"card flex flex-col gap-4 p-4"}>

                                    <Heading size={"small"}>Bulk migreringer ({migreringer.length})</Heading>
                                    {migreringer.length === 0 && (
                                        <BodyShort size={"small"}>Ingen bulk migreringer funnet</BodyShort>
                                    )}
                                    <ul className={"flex flex-col gap-4"}>
                                        {migreringer.map((migrering) => (
                                            <li key={migrering.id}>
                                                <LinkCard
                                                    data-color={migrering.id === params.bulkId ? "accent" : "neutral"}
                                                >
                                                    <LinkCard.Icon>
                                                        <MigrationIcon title="a11y-title"
                                                                       fontSize="1.5rem"/>
                                                    </LinkCard.Icon>
                                                    <LinkCard.Title>
                                                        <HStack gap={"space-12"} align={"center"}>
                                                            <LinkCard.Anchor asChild>
                                                                <Link
                                                                    to={`/migrering/batch/migreringer/${migrering.id}`}>
                                                                    {formaterTilNorskDato(migrering.opprettetTidspunkt, true)}
                                                                </Link>
                                                            </LinkCard.Anchor>
                                                        </HStack>
                                                    </LinkCard.Title>
                                                    <LinkCard.Description>
                                                        {migrering.simulering &&
                                                            <Box>
                                                                <Tag
                                                                    size={"small"}
                                                                    variant={"moderate"}
                                                                    data-color={"warning"}
                                                                >
                                                                    Simulering
                                                                </Tag>
                                                            </Box>
                                                        }
                                                    </LinkCard.Description>

                                                </LinkCard>
                                            </li>
                                        ))}
                                    </ul>

                                </div>
                            </aside>
                        </motion.div>
                    )}
                </AnimatePresence>

                <motion.div
                    className="absolute top-4"
                    initial={false}
                    animate={{
                        right: erLukket ? -12 : -6,
                    }}
                    transition={{duration: 0.2, ease: "easeInOut"}}
                >
                    <Button
                        size={"xsmall"}
                        variant={"primary"}
                        icon={erLukket ? <ChevronRightDoubleIcon title="Pil høyre"/> :
                            <ChevronLeftDoubleIcon title="Pil venstre"/>}
                        onClick={() => setErLukket(!erLukket)}
                        aria-label={erLukket ? "Åpne saksliste" : "Lukk saksliste"}
                    />
                </motion.div>
            </div>
            <Page.Block as={"main"} className={"flex flex-1 flex-col gap-4 h-fit"}>
                <Outlet/>
            </Page.Block>

        </>
    )
}