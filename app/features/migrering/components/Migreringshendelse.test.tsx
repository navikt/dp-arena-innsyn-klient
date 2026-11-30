// @vitest-environment happy-dom

import {Accordion} from "@navikt/ds-react";
import {act, cleanup, fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {createRoutesStub, data, type LoaderFunction, type LoaderFunctionArgs} from "react-router";
import {afterEach, describe, expect, it, vi} from "vitest";
import {Migreringshendelse} from "~/features/migrering/components/Migreringshendelse";
import type {components} from "../../../../openapi/arena-migrering-typer";
import type {Migreringshendelse as Hendelse} from "~/features/migrering/use-migreringshendelser";

const detaljer: components["schemas"]["MigreringStartetHendelseResponse"] = {
    id: 42,
    hendelse: "migrering_startet",
    opprinnelse: "Intern",
    tidspunkt: "2026-11-11T12:00:00",
    meldingId: "melding-1",
};

function visHendelser(
    loader: LoaderFunction,
    hendelser: Hendelse[] = [{id: 42, hendelse: "MIGRERING_STARTET"}],
    meldingLoader: LoaderFunction = () => ({melding: {beskrivelse: "Detaljinnhold"}, feil: null}),
) {
    const RoutesStub = createRoutesStub([
        {
            path: "/",
            Component: () => (
                <Accordion>
                    {hendelser.map((hendelse, index) => (
                        <Migreringshendelse key={index} hendelse={hendelse}/>
                    ))}
                </Accordion>
            ),
        },
        {path: "/api/migrering/hendelse/:hendelseId", loader},
        {path: "/api/migrering/melding/:meldingId", loader: meldingLoader},
    ]);
    return render(<RoutesStub initialEntries={["/"]}/>);
}

afterEach(cleanup);

async function apneRawMelding() {
    fireEvent.click(await screen.findByRole("button", {name: "Vis raw melding"}));
    return screen.findByRole("dialog", {name: "Raw melding"});
}

describe("Migreringshendelse", () => {
    it("henter detaljer ved forste apning og gjenbruker dem ved ny apning", async () => {
        const loader = vi.fn().mockReturnValue({hendelse: detaljer, feil: null});
        visHendelser(loader);
        const knapp = screen.getByRole("button", {name: "MIGRERING_STARTET DP-SAK"});
        expect(loader).not.toHaveBeenCalled();

        fireEvent.click(knapp);
        const dialog = await apneRawMelding();
        expect(await within(dialog).findByText(/Detaljinnhold/)).toBeVisible();
        fireEvent.click(within(dialog).getAllByRole("button", {name: "Lukk"})[1]);
        expect(loader).toHaveBeenCalledTimes(1);
        expect(loader.mock.calls[0][0].params.hendelseId).toBe("42");

        fireEvent.click(knapp);
        fireEvent.click(knapp);
        expect(await within(await apneRawMelding()).findByText(/Detaljinnhold/)).toBeVisible();
        expect(loader).toHaveBeenCalledTimes(1);
    });

    it("viser lasting og unngar et nytt kall mens detaljer hentes", async () => {
        type Detaljresultat = {hendelse: typeof detaljer; feil: null};
        let resolve: (resultat: Detaljresultat) => void;
        const promise = new Promise<Detaljresultat>((fullfor) => {
            resolve = fullfor;
        });
        const loader = vi.fn().mockReturnValue(promise);
        visHendelser(loader);
        const knapp = screen.getByRole("button", {name: "MIGRERING_STARTET DP-SAK"});

        fireEvent.click(knapp);
        expect(await screen.findByRole("status")).toHaveTextContent("Henter hendelsen.");
        fireEvent.click(knapp);
        fireEvent.click(knapp);
        expect(loader).toHaveBeenCalledTimes(1);

        await act(async () => resolve({hendelse: detaljer, feil: null}));
        expect(await within(await apneRawMelding()).findByText(/Detaljinnhold/)).toBeVisible();
    });

    it("viser API-feil i elementet og lar brukeren prove igjen", async () => {
        const loader = vi.fn()
            .mockReturnValueOnce(data(
                {hendelse: null, feil: "Du har ikke tilgang til hendelsen, eller den finnes ikke."},
                {status: 403},
            ))
            .mockReturnValueOnce({hendelse: detaljer, feil: null});
        visHendelser(loader);

        fireEvent.click(screen.getByRole("button", {name: "MIGRERING_STARTET DP-SAK"}));
        expect(await screen.findByRole("alert")).toHaveTextContent("Du har ikke tilgang");

        fireEvent.click(screen.getByRole("button", {name: "Prøv igjen"}));
        expect(await within(await apneRawMelding()).findByText(/Detaljinnhold/)).toBeVisible();
        expect(loader).toHaveBeenCalledTimes(2);
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("holder detaljer for ulike hendelser adskilt", async () => {
        const loader = vi.fn(({params}: LoaderFunctionArgs) => ({
            hendelse: {
                ...detaljer,
                id: Number(params.hendelseId),
                meldingId: `melding-${params.hendelseId}`,
            },
            feil: null,
        }));
        const meldingLoader = vi.fn(({params}: LoaderFunctionArgs) => ({
            melding: {beskrivelse: `Detaljer ${params.meldingId}`},
            feil: null,
        }));
        visHendelser(loader, [
            {id: 42, hendelse: "FORSTE"},
            {id: 43, hendelse: "ANDRE"},
        ], meldingLoader);

        fireEvent.click(screen.getByRole("button", {name: "FORSTE DP-SAK"}));
        const dialog = await apneRawMelding();
        expect(await within(dialog).findByText(/Detaljer melding-42/)).toBeVisible();
        fireEvent.click(within(dialog).getAllByRole("button", {name: "Lukk"})[1]);
        expect(loader).toHaveBeenCalledTimes(1);

        fireEvent.click(screen.getByRole("button", {name: "ANDRE DP-SAK"}));
        await waitFor(() => expect(screen.getAllByRole("button", {name: "Vis raw melding"})).toHaveLength(2));
        const knapper = screen.getAllByRole("button", {name: "Vis raw melding"});
        fireEvent.click(knapper[1]);
        const andreDialog = await screen.findByRole("dialog", {name: "Raw melding"});
        expect(await within(andreDialog).findByText(/Detaljer melding-43/)).toBeVisible();
        expect(within(andreDialog).queryByText(/Detaljer melding-42/)).not.toBeInTheDocument();
        expect(screen.getByText(/Detaljer melding-42/)).toBeInTheDocument();
        expect(loader).toHaveBeenCalledTimes(2);
        expect(meldingLoader.mock.calls.map(([args]) => args.params.meldingId))
            .toEqual(["melding-42", "melding-43"]);
    });

    it("viser manglende ID uten a kalle API-et", async () => {
        const loader = vi.fn();
        visHendelser(loader, [{hendelse: "UTEN_ID"}]);

        fireEvent.click(screen.getByRole("button", {name: "UTEN_ID DP-SAK"}));
        expect(screen.getByRole("alert")).toHaveTextContent("Hendelsen mangler en ID");
        expect(loader).not.toHaveBeenCalled();
    });

    it("viser detaljinnhold som tekst, ikke HTML", async () => {
        const loader = vi.fn().mockReturnValue({hendelse: detaljer, feil: null});
        const meldingLoader = vi.fn().mockReturnValue({
            melding: {beskrivelse: "<script>sensitivtInnhold()</script>"},
            feil: null,
        });
        const {container} = visHendelser(loader, undefined, meldingLoader);

        fireEvent.click(screen.getByRole("button", {name: "MIGRERING_STARTET DP-SAK"}));
        expect(await within(await apneRawMelding()).findByText(/<script>sensitivtInnhold\(\)<\/script>/)).toBeVisible();
        expect(container.querySelector("script")).toBeNull();
    });

    it("viser JSON-lister i JSON-visningen", async () => {
        const loader = vi.fn().mockReturnValue({hendelse: detaljer, feil: null});
        const meldingLoader = vi.fn().mockReturnValue({
            melding: [{beskrivelse: "Listeinnhold"}],
            feil: null,
        });
        visHendelser(loader, undefined, meldingLoader);

        fireEvent.click(screen.getByRole("button", {name: "MIGRERING_STARTET DP-SAK"}));
        expect(await within(await apneRawMelding()).findByText(/Listeinnhold/)).toBeVisible();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it.each([null, 42, "tekst"])("viser JSON-verdien %s i raw melding", async (melding) => {
        const loader = vi.fn().mockReturnValue({hendelse: detaljer, feil: null});
        const meldingLoader = vi.fn().mockReturnValue({
            melding,
            feil: null,
        });
        visHendelser(loader, undefined, meldingLoader);

        fireEvent.click(screen.getByRole("button", {name: "MIGRERING_STARTET DP-SAK"}));
        expect(await within(await apneRawMelding()).findByText(JSON.stringify(melding))).toBeVisible();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it.each([
        {manglendeOpplysninger: undefined, opplysninger: undefined},
        {manglendeOpplysninger: [], opplysninger: []},
    ])("viser tomme opplysninger uten a krasje med %j", async (innhold) => {
        const loader = vi.fn().mockReturnValue({
            hendelse: {...detaljer, hendelse: "migrering_manglende_opplysninger", ...innhold},
            feil: null,
        });
        visHendelser(loader);
        fireEvent.click(screen.getByRole("button", {name: "MIGRERING_STARTET DP-SAK"}));
        await screen.findByRole("button", {name: "Vis raw melding"});

        fireEvent.click(screen.getByRole("button", {name: "Vis mer"}));
        expect(await screen.findByRole("columnheader", {name: "Nøkkel"})).toBeVisible();
        expect(screen.queryByText("Manglende opplysninger")).not.toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("viser formatfeil nar arsaken til avbrutt migrering mangler", async () => {
        const loader = vi.fn().mockReturnValue({
            hendelse: {...detaljer, hendelse: "migrering_avbrutt"},
            feil: null,
        });
        visHendelser(loader);
        fireEvent.click(screen.getByRole("button", {name: "MIGRERING_STARTET DP-SAK"}));
        fireEvent.click(await screen.findByRole("button", {name: "Vis mer"}));
        expect(await screen.findByRole("alert")).toHaveTextContent("Hendelsen har et ukjent format.");
    });

    it("viser manglende opplysninger fra hendelsesdata", async () => {
        const loader = vi.fn().mockReturnValue({
            hendelse: {
                ...detaljer,
                hendelse: "migrering_manglende_opplysninger",
                manglendeOpplysninger: [{navn: "Eksempelopplysning", uuid: "opplysning-1"}],
                opplysninger: [],
            },
            feil: null,
        });
        visHendelser(loader);
        fireEvent.click(screen.getByRole("button", {name: "MIGRERING_STARTET DP-SAK"}));
        await screen.findByRole("button", {name: "Vis raw melding"});

        fireEvent.click(screen.getByRole("button", {name: "Vis mer"}));
        expect(screen.getByText("Eksempelopplysning")).toBeVisible();
        expect(screen.getByText("opplysning-1")).toBeVisible();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("viser arsaken nar migreringen er avbrutt", async () => {
        const loader = vi.fn().mockReturnValue({
            hendelse: {
                ...detaljer,
                hendelse: "migrering_avbrutt",
                årsak: {beskrivelse: "Mangler grunnlag"},
            },
            feil: null,
        });
        visHendelser(loader);
        fireEvent.click(screen.getByRole("button", {name: "MIGRERING_STARTET DP-SAK"}));
        await screen.findByRole("button", {name: "Vis raw melding"});

        fireEvent.click(screen.getByRole("button", {name: "Vis mer"}));
        expect(within(screen.getByRole("row", {name: /^Årsak/})).getByText(/Mangler grunnlag/)).toBeVisible();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
});
