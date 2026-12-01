import {BodyShort, Tag} from "@navikt/ds-react";
import {formaterTilNorskDato} from "~/utils/dato.utils";
import {formaterTilNok} from "~/utils/tekst.utils";


export function OpplysningTypetVerdi({verdi}: { verdi: any }) {
    if (verdi === undefined || verdi === null) {
        return "n/a";
    } else if (verdi.datatype === "periode") {
    } else if (verdi.datatype === "barn") {
    } else if (verdi.datatype === "boolsk") {
        return <Tag variant={verdi.verdi ? "success" : "warning"} size={"small"}>{verdi.verdi ? "Ja" : "Nei"}</Tag>;
    } else if (verdi.datatype === "dato") {
        return formaterTilNorskDato(verdi.verdi, false);
    } else if (verdi.datatype === "penger") {
        return formaterTilNok(verdi.verdi);
    } else {
        return <BodyShort>{verdi.verdi}</BodyShort>;
    }
}

export function OpplysningVerdi({verdi}: { verdi: any }) {
    if (verdi === undefined || verdi === null) {
        return "n/a";
    } else if (typeof verdi === "object" ) {
        return <BodyShort>{JSON.stringify(verdi)}</BodyShort>;
    } else if (typeof verdi === "boolean" ) {
        return <Tag variant={verdi ? "success" : "warning"} size={"small"}>{verdi ? "Ja" : "Nei"}</Tag>;
    } else {
        return <BodyShort>{verdi}</BodyShort>;
    }
}