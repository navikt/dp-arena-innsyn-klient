import {Link, Outlet} from "react-router";
import {Box, Button, HStack, VStack} from "@navikt/ds-react";


export default function BatchMigrering() {


    return (
        <>
        <VStack padding={"space-12"}>

        <Box background={"neutral-soft"}
                 borderColor="brand-blue"
                 padding="space-12"
                 borderWidth="2"
                 borderRadius="12"
            >
                <HStack justify={"end"} >
                    <Button as={Link}
                            to={`/migrering/batch/migreringer/ny`}
                            size="small">Ny bulk migrering
                    </Button>
                </HStack>

            </Box>
        </VStack>
            <div className={`main flex gap-4`}>
                <Outlet/>
            </div>
        </>
    );
}

