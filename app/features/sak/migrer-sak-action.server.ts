import {z} from "zod";
import {unleash} from "~/utils/unleash.server";
import type {components} from "../../../openapi/arena-migrering-typer";
import {logger} from "~/utils/logger.utils";
import {redirect} from "react-router";
import {
    startMigrering,
    startMigreringBulk,
    type StartMigreringResponse
} from "~/features/migrering/clients/migrering-client.server";

const startMigreringSchema: z.ZodType<components["schemas"]["StartMigreringRequest"]> = z.object({
    migreringsTidspunkt: z.iso.date(),
    simulering: z.boolean(),
});

export async function migrerSakAction(request: Request, sakId: number, personId: string, formData: FormData) {
    if (!unleash.isEnabled("dp-migrering.start-migrering")) {
        throw new Response("Migrering er ikke tilgjengelig", {status: 403});
    }

    const resultat = startMigreringSchema.safeParse({
        migreringsTidspunkt: formData.get("migreringsTidspunkt"),
        simulering: formData.get("simulering") === "true",
    });

    if (!resultat.success) {
        logger.error(`Validering av start-migrering feilet: ${JSON.stringify(z.treeifyError(resultat.error))}`);
        throw new Response("Ugyldig input", {status: 400});
    }
    logger.info(`Starter migrering for sakId=${sakId} med input: ${JSON.stringify(resultat.data)}`);
    const migrering = await startMigrering(sakId, request, resultat.data);

    return redirect(`/migrering/person/${personId}/saker/${sakId}/migreringer/${migrering.migreringId}`);
}

export async function migrerSakBulkAction(request: Request,   formData: FormData) {
    if (!unleash.isEnabled("dp-migrering.start-migrering")) {
        throw new Response("Migrering er ikke tilgjengelig", {status: 403});
    }

    const simulering = formData.get("simulering") === "true";
    const sakIdListe = formData.getAll("sakIdListe").map((id) => Number(id));

    logger.info(`Starter bulk migrering for sakIdListe=${sakIdListe} med simulering=${simulering}`);
    const migreringer = await startMigreringBulk(sakIdListe, simulering, request);

    return migreringer as StartMigreringResponse[];
}