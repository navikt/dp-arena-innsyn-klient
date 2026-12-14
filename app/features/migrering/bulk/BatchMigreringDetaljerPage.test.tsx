// @vitest-environment happy-dom

import {act, cleanup, render, screen} from "@testing-library/react";
import {createMemoryRouter, RouterProvider} from "react-router";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import BatchMigreringDetaljerPage, {loader} from "~/features/migrering/bulk/BatchMigreringDetaljerPage";
import {
    hentMigreringerForBulk,
    type StartMigreringResponse,
} from "~/features/migrering/clients/migrering-client.server";

vi.mock("~/features/migrering/clients/migrering-client.server", () => ({
    hentMigreringerForBulk: vi.fn(),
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

function visBatch(statuser: StartMigreringResponse["status"][]) {
    const migreringer = lagMigreringer(statuser);
    hentMigreringer.mockResolvedValue(migreringer);

    const router = createMemoryRouter([{
        id: "batch",
        path: "/:bulkId",
        Component: BatchMigreringDetaljerPage,
        loader,
    }], {
        initialEntries: ["/batch-1"],
        hydrationData: {loaderData: {batch: {bulkId: "batch-1", migreringer}}},
    });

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
    it.each([1, 5])("oppdaterer en uferdig batch med %i migreringer hvert andre sekund uten SSE", async (antall) => {
        const lukkBatch = visBatch(Array.from({length: antall}, () => "STARTET"));
        expect(screen.getAllByText("STARTET")).toHaveLength(antall);

        await act(() => vi.advanceTimersByTimeAsync(1_999));
        expect(hentMigreringer).not.toHaveBeenCalled();

        await act(() => vi.advanceTimersByTimeAsync(1));
        expect(hentMigreringer).toHaveBeenCalledExactlyOnceWith(expect.any(Request), "batch-1");

        await act(() => vi.advanceTimersByTimeAsync(2_000));
        expect(hentMigreringer).toHaveBeenCalledTimes(2);
        expect(opprettEventSource).not.toHaveBeenCalled();

        lukkBatch();
        await act(() => vi.advanceTimersByTimeAsync(2_000));
        expect(hentMigreringer).toHaveBeenCalledTimes(2);
    });

    it("fortsetter med en uavklart status og stopper når alle har en sluttstatus", async () => {
        const lukkBatch = visBatch(["STARTET", "STARTET"]);
        hentMigreringer
            .mockResolvedValueOnce(lagMigreringer(["BEKREFTET", "UKJENT"]))
            .mockResolvedValueOnce(lagMigreringer(["BEKREFTET", "AVBRUTT"]));

        await act(() => vi.advanceTimersByTimeAsync(2_000));
        expect(screen.getByText("UKJENT")).toBeTruthy();

        await act(() => vi.advanceTimersByTimeAsync(2_000));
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
            setTimeout(() => resolve(lagMigreringer(["STARTET"])), 3_000);
        }));

        await act(() => vi.advanceTimersByTimeAsync(2_000));
        await act(() => vi.advanceTimersByTimeAsync(2_000));
        expect(hentMigreringer).toHaveBeenCalledOnce();

        await act(() => vi.advanceTimersByTimeAsync(1_000));
        await act(() => vi.advanceTimersByTimeAsync(1_000));
        expect(hentMigreringer).toHaveBeenCalledTimes(2);
        lukkBatch();
    });
});
