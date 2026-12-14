# TopluYaşam — Property Management Engineering Samples

Selected original TypeScript modules from a multi-tenant residential management application. The commercial application includes resident, financial and workforce workflows; this edition is an independently testable domain sample, not the full SaaS.

| Module | Engineering focus |
| --- | --- |
| dues-preview | FIFO payment coverage preview using integer minor units |
| money | Locale-aware parsing and formatting; largest-remainder allocation |
| format-config | Shared presentation conventions |
| meter-analytics | Consumption anomaly signals |
| dues-responsibility | Configurable classification of operating and capital charges |

## Run locally

Node.js 22+.

```sh
cd web
npm install
npm run typecheck
npm test
```

No runtime service, database or credentials are required. Tests use invented monetary amounts and dates. The payment preview is not a settlement engine; classification and anomaly signals are illustrative business logic, not legal, accounting or safety advice. No customer records, payment integrations, deployment configuration or original Git history are included.

Source is available for portfolio review; no open-source license is granted.

[Mahir Serdar](https://github.com/mahir-serdar) · [Nivora Cloud](https://github.com/Nivora-Cloud)
