import {Tag} from "@navikt/ds-react";

export default function MigreringStatusTag({status}: { status: string | undefined }) {
    switch (status) {
        case "AVBRUTT":
            return <Tag variant="moderate" data-color={"danger"}
                        size={"small"}>{status}</Tag>;
        case "STARTET":
            return <Tag variant="moderate" data-color={"info"}
                        size={"small"}>{status}</Tag>;
        case "BEKREFTET":
            return <Tag variant="moderate" data-color={"success"}
                        size={"small"}>{status}</Tag>;
        default:
            return <Tag variant="moderate" data-color={"neutral"}
                        size={"small"}>{status?.toLocaleUpperCase() ?? "Ukjent status"}</Tag>;
    }
}