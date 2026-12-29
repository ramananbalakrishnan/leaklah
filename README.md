# leaklah.sg — Singapore Data Breach Tracker

An open-source, static public-education website documenting confirmed data breaches and PDPC enforcement decisions affecting individuals in Singapore (coverage starting January 2026).

[![leaklah.sg — Singapore Data Breach Tracker](docs/screenshot-home.png)](https://leaklah.sg)

**Live site:** [https://leaklah.sg](https://leaklah.sg)

## Features

- **Breach Explorer (`/`)**: Instant search across organizations, third-party vendors, and exposed data fields; quick filters (`NRIC / FIN`, `PDPC Fined`, `3rd-Party Vendor`); sorting; and three categorization tabs:
  1. **By Date Reported**
  2. **By Organization Sector**
  3. **By Type of Data**
- **Dedicated Incident Reports (`/breaches/<id>/`)**: Pre-rendered static SEO pages for every breach with incident timeline, exposed vs. confirmed-unaffected breakdown, PDPC/regulator action, tailored next steps, and verified authoritative sources.
- **Protect Yourself (`/tips/`)**: Singapore-specific guidance by exposed data type (NRIC/FIN, financial, contact, credentials, health), local defense toolkit (ScamShield, Bank Money Lock, SMS Sender ID Registry, CBS/MLCB), and a private browser-saved security checklist.
- **Light & Dark Mode**: Light mode by default with a persistent manual Light/Dark toggle.
- **Strict Authoritative Source Validation**: Automated JSON Schema + integrity check (`npm run validate`) ensuring every entry cites verified primary organization notices, Singapore regulators/government bodies, or established newsrooms.

## Local Development

Requires **Node.js 22+** (or 18.20+).

```bash
npm install
npm run validate   # Validate data/breaches.json against data/schema.json
npm run dev        # Start local Astro dev server
npm run build      # Validate data & build static output to ./dist
npm run preview    # Preview built static site locally
```

## Updating the Dataset

1. Edit [`data/breaches.json`](data/breaches.json) following [`data/schema.json`](data/schema.json).
2. Ensure every entry includes at least one authoritative source (`regulator`, `primary_org`, or `news`) with a canonical `https://` URL.
3. Run `npm run validate` and `npm run build` before committing.

## License

See [LICENSE](LICENSE).
