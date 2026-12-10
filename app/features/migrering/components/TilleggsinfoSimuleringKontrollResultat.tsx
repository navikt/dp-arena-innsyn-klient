import {CheckmarkHeavyIcon, XMarkIcon} from "@navikt/aksel-icons";
import {Box, VStack} from "@navikt/ds-react";
import type {
    MigreringSimuleringKontrollResultatHendelseResponse
} from "~/features/migrering/clients/hendelse-client.server";
import {OpplysningTypetVerdi} from "~/features/migrering/components/OpplysningVerdi";
import {DataGrid} from "@navikt/ds-react/PREVIEW";
import {useState} from "react";

export default function TilleggsinfoSimuleringKontrollResultat({data}: {
    data: MigreringSimuleringKontrollResultatHendelseResponse
}) {
    const [sortOrder, setSortOrder] = useState<DataGrid.Table.SortEntry[]>([]);
    const kontrollerteOpplysninger = data.ok === undefined ? [] : data.ok.concat(data.feilet ?? []);

    const rader = kontrollerteOpplysninger.map((opplysning) => {
        return {
            status: opplysning.ok,
            navn: opplysning.navn,
            uuid: opplysning.uuid,
            dpSakVerdi: opplysning.dpSakVerdi,
            arenaVerdi: opplysning.arenaVerdi
        } as OpplysningData;
    });

    const sorterteRader = [...rader].sort((a, b) => {
        for (const sortering of sortOrder) {
            let sammenligning: number;
            if (sortering.columnId === "navn") {
                sammenligning = (a.navn ?? "").localeCompare(b.navn ?? "", "nb");
            } else if (sortering.columnId === "status") {
                sammenligning = Number(a.status) - Number(b.status);
            } else {
                throw new Error("Sortering er ikke definert for denne kolonnen.");
            }
            if (sammenligning !== 0) {
                return sortering.direction === "asc" ? sammenligning : -sammenligning;
            }
        }
        return 0;
    });

    const kolonner: DataGrid.Columns<OpplysningData> = [
        {
            id: "status",
            header: "Ok",
            bodyCell: (row) => row.status ? <CheckmarkHeavyIcon title="a11y-title" fontSize="1.5rem" color={"green"}/> :
                <XMarkIcon title="a11y-title" fontSize="1.5rem" color={"red"}/>,
            isSortable: true,
            width: {autoResizeOnce: true},
            isRowHeader: true
        },
        {
            id: "navn",
            header: "Navn",
            bodyCell: (row) => row.navn,
            isSortable: true,
            width: {resizeMin: 150, resizeMax: 200, autoResizeOnce: true},
            isRowHeader: true
        },
        {
            id: "dpSakVerdi",
            header: "DP-Sak verdi",
            bodyCell: (row) => <OpplysningTypetVerdi verdi={row.dpSakVerdi}/>,
            isSortable: false,
            width: {autoResizeOnce: true}
        },
        {
            id: "arenaVerdi",
            header: "Arena verdi",
            bodyCell: (row) => <OpplysningTypetVerdi verdi={row.arenaVerdi}/>,
            isSortable: false,
            width: {autoResizeOnce: true}
        },
        {
            id: "uuid",
            header: "UUID",
            bodyCell: (row) => row.uuid,
            isSortable: false,
            width: {autoResizeOnce: true}
        }
    ] satisfies (DataGrid.Columns<OpplysningData>[number] &
        ({ isSortable?: never } | { isSortable: boolean; id: keyof OpplysningData }))[];
    return (

        <Box padding={"space-32"}
             background={"neutral-moderate"}
             borderRadius={"12"} borderWidth={"1"}
             borderColor={"neutral-subtle"}
        >
            <VStack height="60vh">
                <DataGrid columns={kolonner} data={sorterteRader} getRowId={(row) => row.uuid}>
                    <DataGrid.Table layout="fixed" sorting={{
                        sortOrder,
                        onSortOrderChange: setSortOrder,
                    }}/>
                </DataGrid>
            </VStack>
        </Box>

    );
}

type OpplysningData = {
    status: boolean,
    navn: string,
    uuid: string,
    dpSakVerdi: string | number | false | true | undefined,
    arenaVerdi: string | number | false | true | undefined
}
