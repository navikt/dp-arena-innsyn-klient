import {getSaksbehandlingOboToken} from "~/utils/auth.utils.server";
import {arenaMigreringClient} from "~/utils/client.utils.server";
import {handleHttpProblem} from "~/utils/error-response.utils";
import {getHeaders} from "~/utils/fetch.utils";
import type {components} from "../../../../openapi/arena-migrering-typer";

export type MigreringListeResponse = components["schemas"]["StartMigreringResponse"][];
export type OpplysningProdusentResponse = components["schemas"]["OpplysningProdusentResponse"];
export type MigreringsutvalgResponse = components["schemas"]["MigreringsutvalgResponse"];
export type StartMigreringResponse = components["schemas"]["StartMigreringResponse"];
export type StartMigreringRequest = components["schemas"]["StartMigreringRequest"];
export type BulkMigreringResponse = components["schemas"]["BulkMigreringResponse"];

export async function startMigrering(sakId: number, request: Request, grunnlag: StartMigreringRequest) {
    const onBehalfOfToken = await getSaksbehandlingOboToken(request);

    const {data, error, response} = await arenaMigreringClient.POST("/arena/migrering/sak/{sakId}", {
        headers: getHeaders(onBehalfOfToken),
        params: {
            path: {sakId: sakId},
        },
        body: grunnlag,
    });

    if (error) {
        handleHttpProblem(error);
    }

    if (response.status === 201) {
        return data as StartMigreringResponse;
    }

    throw new Error(`Uhåndtert feil ved migrering. ${response.status} - ${response.statusText}`);
}

export async function startMigreringBulk(sakIdListe: number[], simulering: boolean,request: Request) {
    const onBehalfOfToken = await getSaksbehandlingOboToken(request);

    const {data, error, response} = await arenaMigreringClient.POST("/arena/migrering/sak/bulk", {
        headers: getHeaders(onBehalfOfToken),
        body: {
            sakIdListe: sakIdListe,
            simulering: simulering,
        },
    });

    if (error) {
        handleHttpProblem(error);
    }

    if (response.status === 201) {
        return data as BulkMigreringResponse;
    }

    throw new Error(`Uhåndtert feil ved migrering. ${response.status} - ${response.statusText}`);
}

export async function hentMigrering(request: Request, migreringId: string) {
    const onBehalfOfToken = await getSaksbehandlingOboToken(request);

    const {data, error, response} = await arenaMigreringClient.GET("/arena/migrering/{migreringId}", {
        headers: getHeaders(onBehalfOfToken),
        params: {path: {migreringId}},
    });

    if (error) {
        handleHttpProblem({
            type: "about:blank",
            title: "Kunne ikke hente migreringen",
            status: response.status,
        });
    }

    if (!response.ok) {
        throw new Response("Kunne ikke hente migreringen", {status: response.status});
    }

    if (response.status !== 200 || !data) {
        throw new Response("Ugyldig svar fra migrerings-API", {status: 502});
    }

    return data as components["schemas"]["StartMigreringResponse"];
}

export async function hentMigreringer(request: Request, sakId: string) {
    const token = await getSaksbehandlingOboToken(request);
    const {data, error, response} = await arenaMigreringClient.GET("/arena/migrering/sak/{sakId}", {
        headers: getHeaders(token),
        params: {path: {sakId}},
        signal: request.signal,
        cache: "no-store",
    });

    if (error) {
        handleHttpProblem({
            type: "about:blank",
            title: "Kunne ikke hente migreringene",
            status: response.status,
        });
    }

    if (!response.ok) {
        throw new Response("Kunne ikke hente hendelsen", {status: response.status});
    }

    if (response.status !== 200 || !data) {
        throw new Response("Ugyldig svar fra hendelses-API", {status: 502});
    }

    return data as MigreringListeResponse;
}

export async function hentBulkMigreringer(request: Request) {
    const token = await getSaksbehandlingOboToken(request);
    const {data, error, response} = await arenaMigreringClient.GET("/arena/migrering/sak/bulk", {
        headers: getHeaders(token),
        signal: request.signal,
        params: {
            query: {
                limit: 50,
            },
        },
        cache: "no-store",
    });

    if (error) {
        handleHttpProblem({
            type: "about:blank",
            title: "Kunne ikke hente bulk migreringene",
            status: response.status,
        });
    }

    if (!response.ok) {
        throw new Response("Kunne ikke hente bulk migreringene", {status: response.status});
    }

    if (response.status !== 200 || !data) {
        throw new Response("Ugyldig svar fra bulk migrerings-API", {status: 502});
    }

    return data as BulkMigreringResponse[];
}

export async function hentMigreringerForBulk(request: Request, bulkId: string) {
    const token = await getSaksbehandlingOboToken(request);
    const {data, error, response} = await arenaMigreringClient.GET("/arena/migrering/sak/bulk/{bulkMigreringId}", {
        headers: getHeaders(token),
        params: {path: {bulkMigreringId: bulkId}},
        signal: request.signal,
        cache: "no-store",
    });

    if (error) {
        handleHttpProblem({
            type: "about:blank",
            title: "Kunne ikke hente bulk migreringene",
            status: response.status,
        });
    }

    if (!response.ok) {
        throw new Response("Kunne ikke hente bulk migreringene", {status: response.status});
    }

    if (response.status !== 200 || !data) {
        throw new Response("Ugyldig svar fra bulk migrerings-API", {status: 502});
    }

    return data as StartMigreringResponse[];
}

export async function hentOpplysningsprodusenter(request: Request) {
    const token = await getSaksbehandlingOboToken(request);
    const {data, error, response} = await arenaMigreringClient.GET("/arena/migrering/opplysning-produsent", {
        headers: getHeaders(token),
        signal: request.signal,
        cache: "no-store",
    });

    if (error) {
        handleHttpProblem({
            type: "about:blank",
            title: "Kunne ikke hente opplysningsprodusenter",
            status: response.status,
        });
    }

    if (!response.ok) {
        throw new Response("Kunne ikke hente opplysningsprodusenter", {status: response.status});
    }

    if (response.status !== 200 || !data) {
        throw new Response("Ugyldig svar fra opplysningsprodusent-API", {status: 502});
    }

    return data as components["schemas"]["OpplysningProdusentResponse"][];
}

export async function hentMigreringsutvalgForSak(request: Request, sakId: string) {
    const token = await getSaksbehandlingOboToken(request);
    const {data, error, response} = await arenaMigreringClient.GET("/arena/migrering/sak/{sakId}/utvalg", {
        headers: getHeaders(token),
        params: {path: {sakId}},
        signal: request.signal,
        cache: "no-store",
    });

    if (error) {
        handleHttpProblem({
            type: "about:blank",
            title: "Kunne ikke hente migreringsutvalg",
            status: response.status,
        });
    }

    if (!response.ok) {
        throw new Response("Kunne ikke hente migreringsutvalg", {status: response.status});
    }

    if (response.status !== 200 || !data) {
        throw new Response("Ugyldig svar fra migreringsutvalg-API", {status: 502});
    }

    return data as MigreringsutvalgResponse;
}

export async function hentMigreringsutvalg(request: Request) {
    const token = await getSaksbehandlingOboToken(request);
    const {data, error, response} = await arenaMigreringClient.GET("/arena/migrering/sak/utvalg", {
        headers: getHeaders(token),
        signal: request.signal,
        cache: "no-store",
    });

    if (error) {
        handleHttpProblem({
            type: "about:blank",
            title: "Kunne ikke hente migreringsutvalg",
            status: response.status,
        });
    }

    if (!response.ok) {
        throw new Response("Kunne ikke hente migreringsutvalg", {status: response.status});
    }

    if (response.status !== 200 || !data) {
        throw new Response("Ugyldig svar fra migreringsutvalg-API", {status: 502});
    }

    return data as MigreringsutvalgResponse[];
}
