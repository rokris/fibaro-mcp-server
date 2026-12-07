# VS Code Configuration (TypeScript Version)

For å bruke TypeScript-versjonen av MCP-serveren med GitHub Copilot i VS Code,
legg serveren til i VS Codes MCP-konfigurasjon.

## Konfigurasjonsfil lokasjon

VS Code MCP-konfigurasjonen ligger i:

### macOS/Linux
`~/Library/Application Support/Code/User/mcp.json` eller `.vscode/mcp.json` i et workspace

### Windows
`%APPDATA%\Code\User\mcp.json` eller `.vscode/mcp.json` i et workspace

## Konfigurasjon

### Alternativ 1: Miljøvariabler

Opprett eller rediger `mcp.json` filen med følgende innhold:

```json
{
  "servers": {
    "fibaro": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "fibaro-mcp-server"],
      "env": {
        "FIBARO_HOST": "${env:FIBARO_HOST}",
        "FIBARO_USERNAME": "${env:FIBARO_USERNAME}",
        "FIBARO_PASSWORD": "${env:FIBARO_PASSWORD}",
        "FIBARO_USE_HTTPS": "false"
      }
    }
  }
}
```

Sett `FIBARO_HOST`, `FIBARO_USERNAME` og `FIBARO_PASSWORD` i miljøet før du
starter VS Code. Alternativt kan `${env:...}` erstattes med konkrete verdier.

Ikke bruk `${input:...}`, `${command:...}` eller `inputs`; Copilot-harnessen
støtter ikke disse variablene.

**Merk:** Dette prosjektet bruker ikke `.env`-filer. All konfigurasjon skjer via `mcp.json`.

### Alternativ 2: Via npx (etter publisering til npm)

```json
{
  "servers": {
    "fibaro": {
      "type": "stdio",
      "command": "npx",
      "args": [
        "-y",
        "fibaro-mcp-server"
      ],
      "env": {
        "FIBARO_HOST": "${env:FIBARO_HOST}",
        "FIBARO_USERNAME": "${env:FIBARO_USERNAME}",
        "FIBARO_PASSWORD": "${env:FIBARO_PASSWORD}",
        "FIBARO_USE_HTTPS": "false"
      }
    }
  }
}
```

## Installasjon

Sørg for at du har bygget TypeScript-prosjektet først:

```bash
cd /path/to/fibaro-mcp/typescript
npm install
npm run build
```

## Aktivering i VS Code

1. Sørg for at Node.js er installert (versjon 18 eller nyere)
2. Kjør **MCP: List Servers** fra Command Palette og start `fibaro`
3. Bruk MCP-serveren fra GitHub Copilot Chat

## Verifikasjon

Du kan nå spørre GitHub Copilot i VS Code om:
- "List alle enheter i mitt Fibaro system"
- "Skru på lys med ID 123"
- "Vis meg alle rom"
- "Trigger scene 5"
- "Hva er LUA-koden for scene 99?" (Ny funksjonalitet!)
- "Vis meg detaljer om tidstyrt scene"
- "Hva er systeminformasjonen for Fibaro?"

GitHub Copilot vil da bruke MCP serveren til å kommunisere med din Fibaro Home Center 2.

## Fordeler med TypeScript-versjonen

- ✅ **Ingen Python nødvendig** - Kun Node.js
- ✅ **Raskere oppstart** - Kompilert JavaScript
- ✅ **Type safety** - Full TypeScript støtte
- ✅ **npx support** - Kan kjøres direkte uten lokal installasjon
- ✅ **Enklere distribusjon** - Kan publiseres til npm

## Feilsøking

### Serveren starter ikke
- Sjekk at Node.js er installert: `node --version` (må være >= 18.0.0)
- Verifiser at prosjektet er bygget: `npm run build`
- Sjekk VS Code Output-panelet for feilmeldinger

### Kan ikke koble til Fibaro HC2
- Verifiser at IP-adressen er korrekt
- Sjekk at brukernavn og passord er riktige
- Test forbindelsen manuelt: `node dist/test.js`

### MCP-serveren vises ikke i Copilot
- Restart VS Code
- Sjekk at `mcp.json` har korrekt JSON-syntaks
- Se etter feilmeldinger i VS Code Developer Tools (Help → Toggle Developer Tools)

### TypeScript compile errors
- Kjør `npm install` på nytt for å sikre at alle avhengigheter er installert
- Slett `node_modules/` og `dist/` og kjør `npm install && npm run build`

## Se også

- [TypeScript README](../typescript/README.md) - TypeScript-spesifikk dokumentasjon
- [Python VSCODE_CONFIG](./VSCODE_CONFIG.md) - Python-versjon konfigurasjon
- [EXAMPLES](./EXAMPLES.md) - Brukseksempler
