import {z} from "zod";


export function hentValideringForPersonIdent() {
    return z.object({
        personIdent: z
            .string()
            .regex(/^\d+$/, {message: "Fødselsnummer kan kun inneholde tall"})
            .length(11, {message: "Fødselsnummer må være 11 siffer"}),
    });
}

export function validerStartMigrering() {
    return z.object({
        simulering: z
            .enum(["true"])
            .optional()
            .transform((value) => value === "true"),
        migreringsTidspunkt: z.iso.date({
            error: "Velg en gyldig migreringsdato",
        }),
    });
}

export function validerStartBulkMigrering() {
    return z.object({
        simulering: z
            .enum(["true"])
            .optional()
            .transform((value) => value === "true"),
        sakIdListe: z.preprocess(
            (value) => {
                if (value === undefined) {
                    return [];
                }
                return Array.isArray(value) ? value : [value];
            },
            z.array(z.string(), {
                error: "Velg en gyldig liste med sakIder",
            }),
        ),
    });
}

