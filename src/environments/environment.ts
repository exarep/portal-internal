/** Production settings. The portal is a public OIDC client, so there is no secret here. */
export const environment = {
  /** Empty when the API is served under the same origin as the portal, at /api. */
  customerApiUrl: '',
  oidc: {
    authority: 'https://auth.exarep.com/realms/exarep',
    clientId: 'portal-internal',
  },
};
