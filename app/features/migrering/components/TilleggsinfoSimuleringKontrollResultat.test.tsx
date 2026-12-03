// @vitest-environment happy-dom

import {cleanup, fireEvent, render, screen, within} from "@testing-library/react";
import {afterEach, describe, expect, it} from "vitest";
import type {MigreringSimuleringKontrollResultatHendelseResponse} from "~/features/migrering/clients/hendelse-client.server";
import TilleggsinfoSimuleringKontrollResultat from "~/features/migrering/components/TilleggsinfoSimuleringKontrollResultat";

const data: MigreringSimuleringKontrollResultatHendelseResponse = {
    id: 1,
    hendelse: "migrering_simulering_kontroll_resultat",
    meldingId: "melding-1",
    tidspunkt: "2026-12-03T09:00:00",
    opprinnelse: "Intern",
    ok: [
        {uuid: "1", navn: "Zulu", ok: true, dpSakVerdi: 1, arenaVerdi: 1},
        {uuid: "2", navn: "Beta", ok: true, dpSakVerdi: 2, arenaVerdi: 2},
    ],
    feilet: [
        {uuid: "3", navn: "Charlie", ok: false, dpSakVerdi: 3, arenaVerdi: 3},
        {uuid: "4", navn: "Alfa", ok: false, dpSakVerdi: 4, arenaVerdi: 4},
    ],
};

afterEach(cleanup);

function radenesNavn() {
    return screen.getAllByRole("row").slice(1).map((rad) =>
        within(rad).getAllByRole("columnheader")[1].textContent,
    );
}

describe("TilleggsinfoSimuleringKontrollResultat", () => {
    it("sorterer navn stigende og synkende og gjenoppretter opprinnelig rekkefolge", () => {
        render(<TilleggsinfoSimuleringKontrollResultat data={data}/>);
        const knapp = screen.getByRole("button", {name: "Navn"});

        fireEvent.click(knapp);
        expect(radenesNavn()).toEqual(["Alfa", "Beta", "Charlie", "Zulu"]);
        expect(screen.getByRole("columnheader", {name: "Navn"})).toHaveAttribute("aria-sort", "ascending");

        fireEvent.click(knapp);
        expect(radenesNavn()).toEqual(["Zulu", "Charlie", "Beta", "Alfa"]);
        expect(screen.getByRole("columnheader", {name: "Navn"})).toHaveAttribute("aria-sort", "descending");

        fireEvent.click(knapp);
        expect(radenesNavn()).toEqual(["Zulu", "Beta", "Charlie", "Alfa"]);
    });

    it("sorterer boolsk status i begge retninger", () => {
        render(<TilleggsinfoSimuleringKontrollResultat data={data}/>);
        const knapp = screen.getByRole("button", {name: "Ok"});

        fireEvent.click(knapp);
        expect(radenesNavn()).toEqual(["Charlie", "Alfa", "Zulu", "Beta"]);

        fireEvent.click(knapp);
        expect(radenesNavn()).toEqual(["Zulu", "Beta", "Charlie", "Alfa"]);
    });

    it("sorterer pa flere kolonner ved Shift-klikk", () => {
        render(<TilleggsinfoSimuleringKontrollResultat data={data}/>);

        fireEvent.click(screen.getByRole("button", {name: "Ok"}));
        fireEvent.click(screen.getByRole("button", {name: "Navn"}), {shiftKey: true});
        expect(radenesNavn()).toEqual(["Alfa", "Charlie", "Beta", "Zulu"]);
    });

    it("bruker gjeldende sortering nar data oppdateres", () => {
        const {rerender} = render(<TilleggsinfoSimuleringKontrollResultat data={data}/>);
        fireEvent.click(screen.getByRole("button", {name: "Navn"}));

        rerender(<TilleggsinfoSimuleringKontrollResultat data={{
            ...data,
            ok: [{uuid: "5", navn: "Delta", ok: true}],
        }}/>);
        expect(radenesNavn()).toEqual(["Alfa", "Charlie", "Delta"]);
        expect(data.ok?.map((rad) => rad.navn)).toEqual(["Zulu", "Beta"]);
    });
});
