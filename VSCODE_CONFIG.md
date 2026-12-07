# VS Code Configuration

For å bruke Fibaro MCP-serveren med GitHub Copilot i VS Code, konfigurer den i
VS Codes MCP-konfigurasjon. På macOS ligger brukerfilen vanligvis i
`~/Library/Application Support/Code/User/mcp.json`. Du kan også legge
konfigurasjonen i `.vscode/mcp.json` i et workspace.

## Konfigurasjon

Legg til serveren under `servers` i `mcp.json`:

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
starter VS Code. Alternativt kan `${env:...}`-referansene erstattes med
konkrete verdier.

**Viktig:** Ikke bruk `${input:...}`, `${command:...}` eller `inputs` for denne
serveren. Copilot-harnessen støtter ikke disse variablene.

## AI og kamera

`get_home_status` returnerer kamerabilder til MCP-klienten for analyse med en
bildestøttende modell. Bildene kan sendes til modellens leverandør.

- `HOME_STATUS_CAMERA_CONCURRENCY` - Antall kamerabilder som hentes samtidig.
- `HOME_STATUS_CAMERA_INCLUDE` - Komma-separert liste over kamera-IDer som skal analyseres.
- `HOME_STATUS_CAMERA_EXCLUDE` - Komma-separert liste over kamera-IDer som skal ekskluderes.

## Aktivering og verifikasjon

1. Lagre `mcp.json`.
2. Kjør **MCP: List Servers** fra Command Palette og start `fibaro`.
3. I Copilot Chat kan du spørre «Vis meg alle rom» eller «Hva er
   systeminformasjonen for Fibaro?».

## Feilsøking

- Sjekk at Node.js er installert (`node --version`, versjon 18 eller nyere).
- Kontroller at Fibaro-adressen og innloggingsdetaljene er riktige.
- Se serverens output i VS Code dersom den ikke starter.
- Test forbindelsen manuelt med `node typescript/dist/test.js`.
