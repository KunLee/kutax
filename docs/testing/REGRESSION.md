# Regression tests

These checks stop a later change from silently altering tax figures, API shapes, or the main signed-in flows.

## What runs

| Check | Where | What it locks |
|---|---|---|
| Golden tax calculations | `backend/tests/KuTax.Api.Tests/TaxGoldenTests.cs` | FY2024-25 and FY2025-26 built-in rule packs, worked examples, a fixed set of synthetic assessments, and English/Chinese tax-pack wording |
| OpenAPI contract | `backend/tests/KuTax.Api.Tests/OpenApiContractTests.cs` | Development `/openapi/v1.json` paths, methods, parameters, request content types and response codes |
| Playwright flows | `e2e/tests/critical-flows.spec.ts` | Public legal pages, bilingual switching, sign-in, AI consent, synthetic receipt recognition, claim, and tax-pack generation |
| Coverage floors | `docs/testing/floors.json` | Backend and frontend line coverage must not fall below the committed floors |

The OpenAPI document is mapped only in Development. Production does not expose it.

End-to-end recognition uses Development-only synthetic PDF fixtures (`Ai:SyntheticFixtures`). The fixture never calls Groq or OpenAI. Fixtures contain invented merchants and amounts, not real tax records.

## Run locally

Backend goldens and the API contract are part of the normal API test project:

```bash
dotnet test --project backend/tests/KuTax.Api.Tests/KuTax.Api.Tests.csproj
```

Playwright needs the app on `http://localhost:5080`, the development seed account, and synthetic fixtures enabled (the local Compose app turns them on):

```bash
npm --prefix e2e ci
npm --prefix e2e exec -- playwright install chromium
KUTAX_E2E_PASSWORD='<DEVELOPMENT_SEED_PASSWORD from infra/.env>' npm --prefix e2e test
```

Coverage:

```bash
dotnet test --project backend/tests/KuTax.Api.Tests/KuTax.Api.Tests.csproj -c Release -- --coverlet --coverlet-output-format cobertura --coverlet-file-prefix api
# Integration coverage needs the local services and KUTAX_INTEGRATION=1.
npm --prefix frontend test -- --coverage --coverage-reporters=json-summary
python3 scripts/Check-Coverage.py TestResults/*.cobertura*.xml frontend/coverage/kutax/coverage-summary.json
```

## Update a golden file on purpose

1. Make the product change.
2. Re-run the golden test with `UPDATE_GOLDENS=1`.
3. Read the diff. A tax-figure or report-wording change must be deliberate and reviewed.
4. Commit the updated file under `backend/tests/KuTax.Api.Tests/Goldens/`.

```bash
UPDATE_GOLDENS=1 dotnet test --project backend/tests/KuTax.Api.Tests/KuTax.Api.Tests.csproj --filter FullyQualifiedName~TaxGoldenTests
UPDATE_GOLDENS=1 dotnet test --project backend/tests/KuTax.Api.Tests/KuTax.Api.Tests.csproj --filter FullyQualifiedName~OpenApiContractTests
```

Do not add FY2026-27 rule values in these fixtures. Those years stay uncalculated until a person reviews the rules.

## CI and required checks

`.github/workflows/ci.yml` runs two jobs on every pull request to `dev` and `main`:

- `foundation` — existing build, unit, integration and image smoke tests
- `regression` — golden tests, OpenAPI contract, coverage floors and Playwright

Branch protection should require both `foundation` and `regression`. This repository cannot change those GitHub settings from CI.

## Bug fixes

Every bug fix adds a regression test that fails before the fix and passes after it. Prefer a golden, contract, unit or Playwright assertion that names the broken behaviour.
