import {data, type LoaderFunctionArgs} from "react-router";
import {z} from "zod";
import {hentMelding} from "~/features/migrering/clients/melding-client.server";

const headers = {"Cache-Control": "no-store"};

export async function loader({request, params}: LoaderFunctionArgs) {
    const resultat = z.coerce.string().safeParse(params.meldingId);
    if (!resultat.success) {
        return data({melding: null, feil: "Ugyldig hendelses-ID."}, {status: 400, headers});
    }

    try {
        const raw = await hentMelding(request, resultat.data);
        return data({melding: raw, feil: null}, {headers});
    } catch (error) {
        if (!(error instanceof Response)) {
            throw error;
        }
        const feilmeldinger: Partial<Record<number, string>> = {
            400: "Ugyldig hendelses-ID.",
            401: "Du må logge inn på nytt for å hente hendelsen.",
            403: "Du har ikke tilgang til hendelsen, eller den finnes ikke.",
        };
        const feil = feilmeldinger[error.status] ?? "Kunne ikke hente hendelsen. Prøv igjen.";
        return data({melding: null, feil}, {status: error.status, headers});
    }
}
