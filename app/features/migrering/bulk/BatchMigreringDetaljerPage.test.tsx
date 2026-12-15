// @vitest-environment happy-dom

import {act, cleanup, fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {createBrowserRouter, createMemoryRouter, type RouteObject, RouterProvider} from "react-router";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import BatchMigreringDetaljerPage, {loader} from "~/features/migrering/bulk/BatchMigreringDetaljerPage";
import MigreringshendelserDialog from "~/features/migrering/bulk/MigreringshendelserDialog";
import MigreringMeldingRawVisningDialog, {
    loader as meldingLoader,
} from "~/features/migrering/melding/MigreringMeldingRawVisningDialog";
import {hentMelding} from "~/features/migrering/clients/melding-client.server";
import {
    hentMigreringerForBulk,
    type StartMigreringResponse,
} from "~/features/migrering/clients/migrering-client.server";

vi.mock("~/features/migrering/clients/migrering-client.server", () => ({
    hentMigreringerForBulk: vi.fn(),
}));

vi.mock("~/features/migrering/clients/melding-client.server", () => ({
    hentMelding: vi.fn(),
}));

vi.mock("~/features/migrering/use-migreringshendelser", () => ({
    useMigreringshendelser: () => ({
        connected: true,
        hendelser: [{id: 42, hendelse: "MIGRERING_STARTET"}],
        feil: null,
    }),
}));

const opprettEventSource = vi.fn();
const hentMigreringer = vi.mocked(hentMigreringerForBulk);

function lagMigreringer(statuser: StartMigreringResponse["status"][]) {
    return statuser.map((status, indeks): StartMigreringResponse => ({
        migreringId: `migrering-${indeks}`,
        sakId: indeks + 1,
        personId: indeks + 1,
        ident: "syntetisk",
        initiertAv: "syntetisk",
        simulering: false,
        status,
    }));
}

const batchSti = "/migrering/batch/migreringer/batch-1";

function visBatch(statuser: StartMigreringResponse["status"][], brukNettleserhistorikk = false) {
    const migreringer = lagMigreringer(statuser);
    hentMigreringer.mockResolvedValue(migreringer);

    const ruter: RouteObject[] = [
        {
            id: "batch",
            path: "/migrering/batch/migreringer/:bulkId",
            Component: BatchMigreringDetaljerPage,
            loader,
            children: [
                {path: "migreringer/:migreringId", Component: MigreringshendelserDialog},
            ],
        },
        {
            path: "/api/migrering/hendelse/:hendelseId",
            loader: () => ({
                hendelse: {
                    id: 42,
                    hendelse: "migrering_startet",
                    opprinnelse: "Intern",
                    tidspunkt: "2026-11-11T12:00:00",
                    meldingId: "melding-1",
                },
                feil: null,
            }),
        },
        {
            path: "/migrering/meldinger/:meldingId/raw",
            Component: MigreringMeldingRawVisningDialog,
            loader: meldingLoader,
        },
    ];
    const hydrationData = {loaderData: {batch: {bulkId: "batch-1", migreringer}}};
    if (brukNettleserhistorikk) {
        window.history.replaceState(null, "", batchSti);
    }
    const router = brukNettleserhistorikk
        ? createBrowserRouter(ruter, {hydrationData})
        : createMemoryRouter(ruter, {initialEntries: [batchSti], hydrationData});

    const {unmount} = render(<RouterProvider router={router}/>);
    return () => {
        unmount();
        router.dispose();
    };
}

beforeEach(() => {
    opprettEventSource.mockClear();
    hentMigreringer.mockReset();
    vi.stubGlobal("EventSource", opprettEventSource);
    vi.useFakeTimers();
});

afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe("BatchMigreringDetaljerPage", () => {
    it("går tilbake til hendelsesdialogen når råmeldingen lukkes", async () => {
        vi.useRealTimers();
        vi.mocked(hentMelding).mockResolvedValue("melding-1");
        const lukkBatch = visBatch(["BEKREFTET"], true);
        fireEvent.click(screen.getByText("BEKREFTET"));

        async function åpneRåmelding() {
            const hendelser = await screen.findByRole("dialog", {name: "Migreringshendelser"});
            fireEvent.click(within(hendelser).getByRole("button", {name: "MIGRERING_STARTET DP-SAK"}));
            fireEvent.click(await within(hendelser).findByRole("button", {name: "Vis raw melding"}));
            const råmelding = await screen.findByRole<HTMLDialogElement>("dialog", {name: "Raw melding"});
            expect(within(råmelding).getByText(/melding-1/)).toBeVisible();
            expect(hendelser).not.toBeInTheDocument();
            return råmelding;
        }

        const råmelding = await åpneRåmelding();
        fireEvent.click(within(råmelding).getAllByRole("button", {name: "Lukk"})[1]);
        expect(await screen.findByRole("dialog", {name: "Migreringshendelser"})).toHaveAttribute("open");
        expect(råmelding).not.toBeInTheDocument();

        const gjenåpnet = await åpneRåmelding();
        act(() => gjenåpnet.close());
        await waitFor(() => expect(gjenåpnet).not.toBeInTheDocument());
        expect(screen.getByRole("dialog", {name: "Migreringshendelser"})).toHaveAttribute("open");
        lukkBatch();
    });

    it.each([1, 5])("oppdaterer en uferdig batch med %i migreringer hvert sekund uten SSE", async (antall) => {
        const lukkBatch = visBatch(Array.from({length: antall}, () => "STARTET"));
        expect(screen.getAllByText("STARTET")).toHaveLength(antall);

        await act(() => vi.advanceTimersByTimeAsync(999));
        expect(hentMigreringer).not.toHaveBeenCalled();

        await act(() => vi.advanceTimersByTimeAsync(1));
        expect(hentMigreringer).toHaveBeenCalledExactlyOnceWith(expect.any(Request), "batch-1");

        await act(() => vi.advanceTimersByTimeAsync(1_000));
        expect(hentMigreringer).toHaveBeenCalledTimes(2);
        expect(opprettEventSource).not.toHaveBeenCalled();

        lukkBatch();
        await act(() => vi.advanceTimersByTimeAsync(1_000));
        expect(hentMigreringer).toHaveBeenCalledTimes(2);
    });

    it("fortsetter med en uavklart status og stopper når alle har en sluttstatus", async () => {
        const lukkBatch = visBatch(["STARTET", "STARTET"]);
        hentMigreringer
            .mockResolvedValueOnce(lagMigreringer(["BEKREFTET", "UKJENT"]))
            .mockResolvedValueOnce(lagMigreringer(["BEKREFTET", "AVBRUTT"]));

        await act(() => vi.advanceTimersByTimeAsync(1_000));
        expect(screen.getByText("UKJENT")).toBeTruthy();

        await act(() => vi.advanceTimersByTimeAsync(1_000));
        expect(screen.getByText("BEKREFTET")).toBeTruthy();
        expect(screen.getByText("AVBRUTT")).toBeTruthy();

        await act(() => vi.advanceTimersByTimeAsync(4_000));
        expect(hentMigreringer).toHaveBeenCalledTimes(2);
        lukkBatch();
    });

    it("henter ikke automatisk når batchen allerede er ferdig", async () => {
        const lukkBatch = visBatch(["BEKREFTET", "AVBRUTT"]);

        await act(() => vi.advanceTimersByTimeAsync(4_000));
        expect(hentMigreringer).not.toHaveBeenCalled();
        lukkBatch();
    });

    it("starter ikke en ny henting før forrige henting er ferdig", async () => {
        const lukkBatch = visBatch(["STARTET"]);
        hentMigreringer.mockImplementationOnce(() => new Promise((resolve) => {
            setTimeout(() => resolve(lagMigreringer(["STARTET"])), 1_500);
        }));

        await act(() => vi.advanceTimersByTimeAsync(1_000));
        await act(() => vi.advanceTimersByTimeAsync(1_000));
        expect(hentMigreringer).toHaveBeenCalledOnce();

        await act(() => vi.advanceTimersByTimeAsync(500));
        await act(() => vi.advanceTimersByTimeAsync(500));
        expect(hentMigreringer).toHaveBeenCalledTimes(2);
        lukkBatch();
    });
});
