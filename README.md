# portal-internal

The Exarep internal portal, where staff find, create, edit and delete customers through `api-customer`. Built with Angular 22 and ng-bootstrap. Staff sign in with OIDC (authorization code flow with PKCE).

## Run it locally

Start `api-customer` in dev mode first. That also starts the Keycloak the portal signs in against:

```bash
cd ../api-customer && ./mvnw quarkus:dev
```

Then, in this project:

```bash
npm ci
npm start
```

Open <http://localhost:4200> and sign in as one of the dev users from `api-customer`:

| User  | Password | Can do                    |
| :---  | :---     | :---                      |
| alice | alice    | View and change customers |
| bob   | bob      | View customers            |
| carol | carol    | Nothing (no roles)        |

`ng serve` proxies `/api` to <http://localhost:8080> (see `proxy.conf.json`), and the development environment points sign-in at <http://localhost:8180/realms/exarep>.

## Test and build

```bash
npm test -- --watch=false
npm run build
```

The production build goes to `dist/portal-internal/browser`.

## Configuration

Settings live in `src/environments`. `environment.development.ts` is used by `ng serve`, and `environment.ts` is used by production builds.

| Setting          | Description                                                                                 |
| :---             | :---                                                                                        |
| `customerApiUrl` | Base URL of `api-customer`. Leave empty when the API is served at `/api` on the same origin |
| `oidc.authority` | OIDC issuer URL                                                                             |
| `oidc.clientId`  | OIDC client ID. The portal is a public client, so there is no secret                        |

The portal asks for the `offline_access` scope, which most providers require before they issue a refresh token. In Keycloak, users get it through the realm's default roles.

The portal reads roles from the access token's `realm_access.roles`, `roles` or `groups` claim. `customer-read` shows customers and `customer-write` allows changes. Roles only decide what the portal shows: `api-customer` checks them on every request.

## Pages

| Path                          | Page                                                         |
| :---                          | :---                                                         |
| `/customers`                  | List with type filter, name search and paging                |
| `/customers/new?type=...`     | New individual or business (`type=INDIVIDUAL` or `BUSINESS`) |
| `/customers/:customerId`      | Customer details, with edit and delete                       |
| `/customers/:customerId/edit` | Edit a customer. The customer type can't change              |
| `/callback`                   | Where the identity provider returns after sign-in            |

Every customer page requires sign-in. Visitors who aren't signed in are sent to the identity provider, then brought back to the page they asked for. The provider returns them to `/callback`, which has no sign-in guard, so the guard can't start a second sign-in while the first one completes. Register `<portal origin>/callback` as a redirect URI on the OIDC client.
