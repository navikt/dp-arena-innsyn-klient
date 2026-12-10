import {type ActionFunctionArgs, useLoaderData} from "react-router";
import {
    hentOpplysningsprodusenter,
    type OpplysningProdusentResponse
} from "~/features/migrering/clients/migrering-client.server";
import {Box, Tag, VStack} from "@navikt/ds-react";
import {DataGrid} from "@navikt/ds-react/PREVIEW";
import {CheckmarkHeavyIcon, XMarkIcon} from "@navikt/aksel-icons";
import {useState} from "react";

export async function loader({request}: ActionFunctionArgs) {

    const opplysningsprodusenter = await hentOpplysningsprodusenter(request);

    return {
        opplysningsprodusenter
    }
}

export default function OpplysningsProdusenter() {

    const {opplysningsprodusenter} = useLoaderData<typeof loader>();
    const [sortOrder, setSortOrder] = useState<DataGrid.Table.SortEntry[]>([]);

    const sorterteRader = [...opplysningsprodusenter].sort((a, b) => {
        for (const sortering of sortOrder) {
            let sammenligning: number;
            if (sortering.columnId === "navn") {
                sammenligning = (a.navn ?? "").localeCompare(b.navn ?? "", "nb");
            } else if (sortering.columnId === "aktiv") {
                sammenligning = Number(a.aktiv) - Number(b.aktiv);
            } else if (sortering.columnId === "status") {
                sammenligning = (a.status ?? "").localeCompare(b.status ?? "", "nb");
            } else if (sortering.columnId === "rolle") {
                sammenligning = (a.rolle ?? "").localeCompare(b.rolle ?? "", "nb");
            } else {
                throw new Error("Sortering er ikke definert for denne kolonnen.");
            }

            if (sammenligning !== 0) {
                return sortering.direction === "asc" ? sammenligning : -sammenligning;
            }
        }

        return 0;
    });

    const kolonner = [
        {
            id: "uuid",
            header: "UUID",
            bodyCell: (row) => row.uuid,
            isSortable: false,
            width: {autoResizeOnce: true},
        },
        {
            id: "navn",
            header: "Navn",
            bodyCell: (row) => row.navn,
            isSortable: true,
            width: {autoResizeOnce: true},
        },
        {
            id: "aktiv",
            header: "Aktiv",
            bodyCell: (row) => row.aktiv ? <CheckmarkHeavyIcon title="a11y-title" fontSize="1.5rem" color={"green"}/> :
                <XMarkIcon title="a11y-title" fontSize="1.5rem" color={"red"}/>,
            isSortable: true,
            width: {autoResizeOnce: true},
            align: "center"
        },
        {
            id: "status",
            header: "Status",
            bodyCell: (row) => <Tag
                variant={row.status === "Verifisert" ? "success" : row.status === "Alfa" ? "warning" : "error"}
                size={"small"}
            >{row.status.toLocaleUpperCase()}
            </Tag>,
            isSortable: true,
            width: {autoResizeOnce: true},
            align: "center"
        },
        {
            id: "rolle",
            header: "Rolle",
            bodyCell: (row) => <Tag
                variant={"outline"}
                data-color={row.rolle === "Fakta" ? "accent" : "meta-purple"}
                size={"small"}
            >{row.rolle.toLocaleUpperCase()}
            </Tag>,
            isSortable: true,
            width: {autoResizeOnce: true},
            align: "center"
        },
        {
            id: "datatype",
            header: "Data type",
            bodyCell: (row) => <Tag
                variant={"outline"}
                size={"small"}
            >{row.datatype.toLocaleUpperCase()}
            </Tag>,
            isSortable: false,
            width: {autoResizeOnce: true},
            align: "center"
        },
        {
            id: "verdiType",
            header: "Value type",
            bodyCell: (row) => <Tag
                variant={"outline"}
                size={"small"}
            >{row.verdiType.toLocaleUpperCase()}
            </Tag>,
            isSortable: false,
            width: {autoResizeOnce: true},
            align: "center"
        }
    ]satisfies (DataGrid.Columns<OpplysningProdusentResponse>[number] &
        ({ isSortable?: never } | { isSortable: boolean; id: keyof OpplysningProdusentResponse }))[];
    return (
        <Box padding={"space-32"}
             background={"neutral-moderate"}
             borderRadius={"12"} borderWidth={"1"}
             borderColor={"neutral-subtle"}
             height={"100vh"}
        >
            <VStack height="100%">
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
