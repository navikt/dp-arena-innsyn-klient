import type {components} from "../../../../openapi/arena-migrering-typer";
import {getSaksbehandlingOboToken} from "~/utils/auth.utils.server";
import {arenaMigreringClient} from "~/utils/client.utils.server";
import {getHeaders} from "~/utils/fetch.utils";
import {handleHttpProblem} from "~/utils/error-response.utils";

export type JsonMessageRaw = components["schemas"]["JsonMessage"];

export async function hentMelding(request: Request, meldingId: string) {
    const onBehalfOfToken = await getSaksbehandlingOboToken(request);

    const {data, error, response} = await arenaMigreringClient.GET("/arena/migrering/melding/{meldingId}/raw", {
        headers: getHeaders(onBehalfOfToken),
        params: {path: {meldingId}},

    });

    if (error) {
        handleHttpProblem({
            type: "about:blank",
            title: "Kunne ikke hente meldingen",
            status: response.status,
        });
    }

    if (!response.ok) {
        throw new Response("Kunne ikke hente migreringen", {status: response.status});
    }

    if (response.status !== 200 || !data) {
        throw new Response("Ugyldig svar fra migrerings-API", {status: 502});
    }

    return data as JsonMessageRaw;
}