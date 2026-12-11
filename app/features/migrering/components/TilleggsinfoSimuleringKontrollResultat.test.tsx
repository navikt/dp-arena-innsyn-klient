// @vitest-environment happy-dom

import {cleanup, fireEvent, render, screen, within} from "@testing-library/react";
import {afterEach, describe, expect, it} from "vitest";
import {SaksbehandlerContext} from "~/features/layout/context/saksbehandler-context";
import type {
    MigreringSimuleringKontrollResultatHendelseResponse
} from "~/features/migrering/clients/hendelse-client.server";
import TilleggsinfoSimuleringKontrollResultat
    from "~/features/migrering/components/TilleggsinfoSimuleringKontrollResultat";
import React from "react";

const data: MigreringSimuleringKontrollResultatHendelseResponse = {
    id: 1,
    hendelse: "migrering_simulering_kontroll_resultat",
    meldingId: "melding-1",
    tidspunkt: "2026-12-03T09:00:00",
    opprinnelse: "Intern",
    ok: [
        {
            uuid: "1",
            navn: "Zulu",
            ok: true,
            datatype: "heltall",
            dpSakVerdi: {datatype: "heltall", verdi: 1},
            arenaVerdi: {datatype: "heltall", verdi: 1}
        },
        {
            uuid: "2",
            navn: "Beta",
            ok: true,
            datatype: "heltall",
            dpSakVerdi: {datatype: "heltall", verdi: 2},
            arenaVerdi: {datatype: "heltall", verdi: 2}
        },
    ],
    feilet: [
        {
            uuid: "3",
            navn: "Charlie",
            ok: false,
            datatype: "heltall",
            dpSakVerdi: {datatype: "heltall", verdi: 3},
            arenaVerdi: {datatype: "heltall", verdi: 3}
        },
        {
            uuid: "4",
            navn: "Alfa",
            ok: false,
            datatype: "heltall",
            dpSakVerdi: {datatype: "heltall", verdi: 4},
            arenaVerdi: {datatype: "heltall", verdi: 4}
        },
    ],
};

afterEach(cleanup);

function radenesNavn() {
    return screen.getAllByRole("row").slice(1).map((rad) =>
        within(rad).getAllByRole("columnheader")[1].textContent,
    );
}

function renderMedSaksbehandlerContext(component: React.ReactNode) {
    return render(
        <SaksbehandlerContext.Provider
            value={{
                aktivtOppgaveSok: "",
                setAktivtOppgaveSok: () => {
                },
                skjulSensitiveOpplysninger: false,
                setSkjulSensitiveOpplysninger: () => {
                },
                tema: "light",
                setTema: () => {
                },
            }}
        >
            {component}
        </SaksbehandlerContext.Provider>
    );
}

describe("TilleggsinfoSimuleringKontrollResultat", () => {
    it("sorterer navn stigende og synkende og gjenoppretter opprinnelig rekkefolge", () => {
        renderMedSaksbehandlerContext(
            <TilleggsinfoSimuleringKontrollResultat data={data}/>
        );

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
        renderMedSaksbehandlerContext(<TilleggsinfoSimuleringKontrollResultat data={data}/>);
        const knapp = screen.getByRole("button", {name: "Ok"});

        fireEvent.click(knapp);
        expect(radenesNavn()).toEqual(["Charlie", "Alfa", "Zulu", "Beta"]);

        fireEvent.click(knapp);
        expect(radenesNavn()).toEqual(["Zulu", "Beta", "Charlie", "Alfa"]);
    });

    it("sorterer pa flere kolonner ved Shift-klikk", () => {
        renderMedSaksbehandlerContext(<TilleggsinfoSimuleringKontrollResultat data={data}/>);

        fireEvent.click(screen.getByRole("button", {name: "Ok"}));
        fireEvent.click(screen.getByRole("button", {name: "Navn"}), {shiftKey: true});
        expect(radenesNavn()).toEqual(["Alfa", "Charlie", "Beta", "Zulu"]);
    });

    it("bruker gjeldende sortering nar data oppdateres", () => {
        const {rerender} = renderMedSaksbehandlerContext(<TilleggsinfoSimuleringKontrollResultat data={data}/>);
        fireEvent.click(screen.getByRole("button", {name: "Navn"}));

        rerender(
            <SaksbehandlerContext.Provider
                value={{
                    aktivtOppgaveSok: "",
                    setAktivtOppgaveSok: () => {
                    },
                    skjulSensitiveOpplysninger: false,
                    setSkjulSensitiveOpplysninger: () => {
                    },
                    tema: "light",
                    setTema: () => {
                    },
                }}
            >
                <TilleggsinfoSimuleringKontrollResultat data={{
                    ...data,
                    ok: [{
                        uuid: "5",
                        navn: "Delta",
                        ok: true,
                        datatype: "heltall",
                        dpSakVerdi: {datatype: "heltall", verdi: 5},
                        arenaVerdi: {datatype: "heltall", verdi: 5}
                    }],
                }}/>
            </SaksbehandlerContext.Provider>);
        expect(radenesNavn()).toEqual(["Alfa", "Charlie", "Delta"]);
        expect(data.ok?.map((rad) => rad.navn)).toEqual(["Zulu", "Beta"]);
    });
});
