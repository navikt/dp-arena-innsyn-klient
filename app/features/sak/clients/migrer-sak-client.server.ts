// export type StartMigreringResponse = components["schemas"]["StartMigreringResponse"];
//
// export async function migrerSak(sakId: number, request: Request, grunnlag: components["schemas"]["StartMigreringRequest"]) {
//     const onBehalfOfToken = await getSaksbehandlingOboToken(request);
//
//     const {data, error, response} = await arenaMigreringClient.POST("/arena/migrering/sak/{sakId}", {
//         headers: getHeaders(onBehalfOfToken),
//         params: {
//             path: {sakId: sakId},
//         },
//         body: grunnlag,
//     });
//
//     if (error) {
//         handleHttpProblem(error);
//     }
//
//     if (response.status === 201) {
//         return data as components["schemas"]["StartMigreringResponse"];
//     }
//
//     throw new Error(`Uhåndtert feil ved migrering. ${response.status} - ${response.statusText}`);
// }
