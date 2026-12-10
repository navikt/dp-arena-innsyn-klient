import {getSaksbehandlingOboToken} from "~/utils/auth.utils.server";
import {arenaMigreringClient} from "~/utils/client.utils.server";
import {handleHttpProblem} from "~/utils/error-response.utils";
import {getHeaders} from "~/utils/fetch.utils";
import type {components} from "../../../../openapi/arena-migrering-typer";

export type MigreringHendelseResponse = components["schemas"]["MigreringHendelseResponse"];
export type MigreringSimuleringResultatHendelseResponse = components["schemas"]["MigreringSimuleringResultatHendelseResponse"];
export type MigreringSimuleringKontrollResultatHendelseResponse = components["schemas"]["MigreringSimuleringKontrollResultatHendelseResponse"];
export type BehandlingOpprettetHendelseResponse = components["schemas"]["BehandlingOpprettetHendelseResponse"];
export type ForslagTilBehandlingsresultatHendelseResponse = components["schemas"]["ForslagTilBehandlingsresultatHendelseResponse"];
export type TypetOpplysningVerdiResponse = components["schemas"]["TypetOpplysningVerdi"];
export type InntektVerdiResponse = components["schemas"]["InntektVerdi"];


export async function hentHendelse(request: Request, hendelseId: number) {
    const token = await getSaksbehandlingOboToken(request);
    const {data, error, response} = await arenaMigreringClient.GET("/arena/migrering/hendelse/{hendelseId}", {
        headers: getHeaders(token),
        params: {path: {hendelseId}},
        signal: request.signal,
        cache: "no-store",
    });

    if (error) {
        handleHttpProblem({
            type: "about:blank",
            title: "Kunne ikke hente hendelsen",
            status: response.status,
        });
    }

    if (!response.ok) {
        throw new Response("Kunne ikke hente hendelsen", {status: response.status});
    }

    if (response.status !== 200 || !data) {
        throw new Response("Ugyldig svar fra hendelses-API", {status: 502});
    }

    return data as MigreringHendelseResponse;
}
