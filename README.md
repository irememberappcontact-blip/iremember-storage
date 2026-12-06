# IRemember - Data and Media Storage

This repository is used by the [IRemember project](https://iremember.pl).

## Repository structure

- `/data` – Text-based data used by the project.
- `/images` – Photographs of places documented by IRemember.
- `/screenshots` – Screenshots showing the application in use.
- `/scripts` – Scripts for automation.

## Updating the data manifest

> **Important!** Install the project dependencies before editing `data/places-data.json`:

```sh
npm install
```

After editing the data, regenerate the manifest by running:

```sh
npm run generate-manifest
```

The generator calculates SHA-256 hashes for the current files in `/data` and writes the result to `manifest.json`, keeping the manifest synchronized with the data. Run it whenever the data changes or the manifest needs to be updated.
