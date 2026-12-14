/**
 * Development settings. `ng serve` proxies /api to api-customer on port 8080, and api-customer's Keycloak dev
 * service listens on port 8180 with the `exarep` dev realm and the `portal-internal` client.
 */
export const environment = {
  customerApiUrl: '',
  oidc: {
    authority: 'http://localhost:8180/realms/exarep',
    clientId: 'portal-internal',
  },
};
