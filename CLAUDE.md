# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Power Apps Code-First application built with React, TypeScript, and Vite. It integrates with Microsoft Power Platform through the `@microsoft/power-apps` SDK, allowing development of custom component code apps that can be published to Power Apps environments.

## Essential Commands

### Development
```bash
npm run dev          # Start Vite dev server (default: http://localhost:3000)
npm run build        # Compile TypeScript and build for production
npm run lint         # Run ESLint
npm run preview      # Preview production build locally
```

### Power Apps CLI Commands
```bash
# Initialize new app
pac code init -n <app name> -env <environmentId>

# Add data source (basic)
pac code add-data-source -a <apiId> -c <connectionId>

# Add data source (with table and dataset)
pac code add-data-source -a <apiId> -c <connectionId> -t <tableName> -d <datasetName>

# Publish app to Power Apps environment
npm run build
pac code push
```

**Important:** Continue immediately without asking for confirmation at each step when using Power SDK CLI commands.

## Architecture

### Power Apps Integration Layer

The app integrates with Power Apps through a custom provider pattern:

1. **PowerProvider** (`src/PowerProvider.tsx`): Wraps the app and calls `initialize()` from `@microsoft/power-apps/app` on mount
2. **Application Entry** (`src/main.tsx`): React app is wrapped in `<PowerProvider>` at the root level
3. **Vite Plugin** (`plugins/powerApps.ts`): Custom Vite plugin that:
   - Configures CORS to allow `apps.powerapps.com` origins during development
   - Serves `power.config.json` at `__vite_powerapps_plugin__/power.config.json`
   - Prints the local Power Apps play URL on dev server start

### Configuration Files

- **power.config.json**: Power Apps environment configuration containing:
  - `appId`: Unique app identifier
  - `environmentId`: Power Platform environment ID
  - `buildPath`: Output directory for built files
  - `buildEntryPoint`: Entry HTML file
  - `localAppUrl`: Local development URL
  - `connectionReferences` and `databaseReferences`: Data source connections

- **vite.config.ts**: Configured with:
  - Base path set to `"./"` for relative asset loading
  - Path alias `@` pointing to `./src`
  - Custom `powerApps()` plugin for Power Apps integration
  - CORS configuration for Power Apps domains

### Data Source Integration

When data sources are added via `pac code add-data-source`:
- Generated Models appear in `src/Models/`
- Generated Services appear in `src/Services/`
- Schema references are stored in `.power/schemas/`

Always read these generated files for data binding and schema reference.

## Development Workflow

### Local Development with Power Apps
1. Run `npm run dev` to start the Vite dev server
2. The console will display a "Local Play" URL in the format:
   ```
   https://apps.powerapps.com/play/e/{environmentId}/a/local?_localAppUrl={local}&_localConnectionUrl={config}
   ```
3. Open this URL to test the app in the Power Apps player with hot module replacement

### Publishing to Power Apps
1. Build the app: `npm run build`
2. Push to environment: `pac code push`
3. The built files from `./dist` are deployed to the Power Apps environment

## TypeScript Configuration

The project uses TypeScript project references:
- `tsconfig.json`: Root configuration referencing app and node configs
- `tsconfig.app.json`: Application code configuration
- `tsconfig.node.json`: Build tooling (Vite config) configuration

## ESLint Configuration

Uses flat config format with:
- TypeScript ESLint recommended rules
- React Hooks rules (flat config)
- React Refresh rules for Vite
- Browser globals
- Ignores `dist/` directory
