import {type ActionFunctionArgs, Outlet, useLoaderData} from "react-router";
import {handleActions} from "~/features/handle-actions";
import invariant from "tiny-invariant";
import StartMigrering from "~/features/migrering/StartMigrering";
import {PersonBoks} from "~/features/person/components/person-boks/PersonBoks";
import {hentPerson} from "~/features/person/clients/person-client.server";
import {hentMigreringsutvalgForSak} from "~/features/migrering/clients/migrering-client.server";

export async function action({request, params}: ActionFunctionArgs) {
    return await handleActions(request, params);
}

export async function loader({params, request}: ActionFunctionArgs) {
    invariant(params.sakId, "sakId is required");
    invariant(params.personId, "personId is required");

    const person = await hentPerson(request, Number(params.personId))
    const migreringsutvalg = await hentMigreringsutvalgForSak(request, params.sakId)


    return {
        sakId: params.sakId,
        person,
        migreringsutvalg
    }
}

export default function MigreringPage() {
    const {sakId, person, migreringsutvalg} = useLoaderData<typeof loader>();
    return (
        <>
            <PersonBoks person={person}/>
            <StartMigrering sakId={sakId} person={person} migreringsutvalg={migreringsutvalg}/>
            <div className={`main flex gap-4`}>
                <Outlet/>
            </div>
        </>
    )
}

