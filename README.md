# Treasure Hunt: User Interface

[![pipeline status](https://github.com/catchoww/sae5-01-front/badges/main/pipeline.svg)](https://github.com/catchoww/sae5-01-front/-/commits/main)

SAÉ 5.01 project, BUT Informatique, IUT de Reims.

This repository holds the players' interface, an installable web app built mobile first. It calls
the Web API of the [`sae5-01-back`](https://github.com/catchoww/sae5-01-back)
repository, which also hosts the designers' back office.

## Team

| First Name LAST NAME     | Login    |
| ------------------------ | -------- |
| Ethan SERVILLE           | - |
| Yannyck DJO-DJOLO AYESSA | - |
| Bastien DEHETRE-CORDIER  | - |
| Nathan GROSS             | - |
| Timoti GOMES DOS SANTOS  | - |

## What the Application Does

A player browses the published treasure hunts and joins one, alone or with one of their crews.
They only ever see the riddle they are on: a place described by a text or a photo, sometimes on a
map, and a question whose form depends on the riddle (free text, multiple choice, QR code to scan,
or a GPS point to reach). A right answer records their time and unlocks the next riddle, a wrong
one adds a time penalty. They follow their hunts, the leaderboard of each hunt, their crews and
their profile.

## What Works Today

- The home page, with a background music the player turns on and off; the choice is remembered.
- Sign-up and sign-in against the API, with the API's validation messages shown on each field.
- The session: the JWT is kept in `localStorage`, so a reload keeps the player signed in. It is
  dropped when it expires or when the API refuses it, and the sign-in page then says the session
  has expired.
- The pages after sign-in sit behind a guard that sends a signed-out visitor to `/login`, then back
  to the page they asked for. Each of them sets its own browser tab title.
- The app layout and its tab bar: « Chasses », « Mes chasses », « Profil ». From tablets up, the
  header shows the signed-in player: their initials and their number of seals, read once per
  session from `GET /api/me`.
- « Mes équipages », opened from the profile: the player's crews and their members, the join code
  of each crew with a copy button, creating a crew, joining one with its 8-character code, and
  leaving one after a confirmation. All of it goes through the API.
- The installable app (PWA), updated automatically at the next visit after a deployment.
- The real map of the riddle screen: OpenStreetMap data from the free OpenFreeMap tiles, with no
  key nor account, drawn by MapLibre GL in the palette. It shows the player's position, the haltes
  found and a zone around the running halte, never its exact point. The map library loads with that
  screen only and stays out of the PWA install.

« Chasses » and « Mes chasses » only show their title for now: the hunts, the riddles and the
leaderboard are not wired to the API yet. `src/data/sample.ts` holds sample data shaped like the
API for the screens being built.

| Route       | Page                                    | Signed in |
| ----------- | --------------------------------------- | --------- |
| `/`         | home                                    | no        |
| `/login`    | sign-in                                 | no        |
| `/signup`   | sign-up                                 | no        |
| `/hunts`    | published hunts (default after sign-in) | yes       |
| `/my-hunts` | the player's hunts                      | yes       |
| `/profile`  | profile, « Mes équipages » and sign-out | yes       |
| `/crews`    | the player's crews                      | yes       |

## Technical Stack

|              |                                         |
| ------------ | --------------------------------------- |
| Library      | React 19 and TypeScript                 |
| Build        | Vite                                    |
| Routing      | wouter                                  |
| Styling      | Tailwind CSS v4                         |
| Map          | MapLibre GL on the OpenFreeMap tiles    |
| PWA          | vite-plugin-pwa                         |
| Code quality | ESLint, Prettier, Husky and lint-staged |
| Containers   | Docker, nginx to serve the built files  |

The interface is designed for phones first: navigation stays within thumb reach, readable outdoors,
and usable with a keyboard and a screen reader.

## Prerequisites

Node.js 24, npm and Git, plus a running `sae5-01-back` API (see its README:
`docker compose up -d` starts it on http://localhost:8000).

## Installation

```bash
git clone https://github.com/catchoww/sae5-01-front.git
cd sae5-01-front
npm ci
npm run dev
```

`npm ci` installs exactly the versions of `package-lock.json`, so everyone builds with the same
dependencies; `npm install` is only for adding or updating one. The app opens on
http://localhost:5173. The back accepts requests from `localhost` on any port,
so nothing else is needed when the API runs on its default address.

## Configuration

The variables live in `.env`, which is committed. To change one on your machine only, write it in
a `.env.local` file, which Git ignores.

| Variable              | Default                     | Use                                      |
| --------------------- | --------------------------- | ---------------------------------------- |
| `VITE_API_URL`        | `http://localhost:8000/api` | address of the API, `/api` included      |
| `VITE_APP_NAME`       | `Chasse au Trésor`          | name of the app and of the PWA           |
| `VITE_APP_SHORT_NAME` | `Chasse`                    | name under the icon of the installed app |

The variables are written into the JavaScript at build time: changing one means restarting
`npm run dev` or building again.

`npm run dev:phone` also reads `.env.phone`, which sets `VITE_API_URL` to `/api`: the dev server
forwards `/api` to `http://localhost:8000`. The Docker build does not read it.

## Scripts

| Command                | What it does                                                      |
| ---------------------- | ----------------------------------------------------------------- |
| `npm run dev`          | development server with hot reload                                |
| `npm run dev:phone`    | the same over HTTPS on the local network, see « Demo on a Phone » |
| `npm run build`        | type check, then production build into `dist/`                    |
| `npm run preview`      | serves the production build locally                               |
| `npm run lint`         | ESLint                                                            |
| `npm run format`       | formats `src/` with Prettier                                      |
| `npm run format:check` | checks the formatting without changing anything                   |

At each commit, Husky runs lint-staged on the staged files: `eslint --fix` and Prettier, which also
sorts the Tailwind classes. GitLab CI runs `npm run lint`, `npm run format:check` and
`npm run build` on every merge request and on `main`. There are no automated tests yet.

## Styling

The design tokens (colors, fonts, shadows, radii) live in the Tailwind theme, in
`src/styles/app.css`. The fonts (Rye, Fredoka, Caveat and Spectral) are self-hosted through
Fontsource.

## Docker

The production image builds the app with Node 24, then serves the static files with nginx.

```bash
docker compose up --build -d   # build and start on http://localhost:8080
docker compose down            # stop and remove the container
```

The API URL defaults to `http://localhost:8000/api`. To target another API, set `VITE_API_URL`
before building:

```bash
# bash / WSL
VITE_API_URL=https://example.org/api docker compose up --build -d
```

```powershell
# PowerShell
$env:VITE_API_URL="https://example.org/api"; docker compose up --build -d
```

The URL is written into the JavaScript at build time: pointing the front to another API means
rebuilding the image (`--build`).

nginx serves every client route (`/hunts`, `/profile`...) with `index.html`, caches the hashed
files in `/assets/` for a year, and never caches `index.html`, the service worker nor the web
manifest, so a new deployment is picked up at once. The manifest goes out as
`application/manifest+json`, a type nginx does not know by default.

### Building without Compose

```bash
docker build --build-arg VITE_API_URL=http://localhost:8000/api -t sae5-01-front .
docker run --rm -p 8080:80 sae5-01-front
```

`VITE_API_URL` is required: the build fails with `Build argument VITE_API_URL is required` when it
is missing or empty. A warning `One or more build-args [...] were not consumed` right before it
means the argument name is misspelled.

## Demo on a Phone

Scanning a QR code and sending a position need the camera and the geolocation, which a browser
only gives to a page served over HTTPS (or from `localhost`). `npm run dev:phone` serves the app
over HTTPS on the local network, and forwards `/api` to the back: the phone only talks to the
computer's dev server, so the back needs no change.

The computer and the phone are on the same Wi-Fi. Once:

1. Install [mkcert](https://github.com/FiloSottile/mkcert) (`winget install FiloSottile.mkcert`,
   `scoop install mkcert` or `brew install mkcert`), then create its local certificate authority:

   ```bash
   mkcert -install
   ```

2. Install that authority on the phone. `mkcert -CAROOT` prints its folder: send `rootCA.pem`
   to the phone, never `rootCA-key.pem`.
   - Android: Settings › Security › Encryption & credentials › Install a certificate › CA
     certificate. Use Chrome: Firefox keeps its own certificates.
   - iPhone: open the file, install the profile in Settings › General › VPN & Device Management,
     then turn on full trust in Settings › General › About › Certificate Trust Settings.

For each demo, since the computer's address changes with the network:

1. Start the back: `docker compose up -d` in `sae5-01-back`. Its demo dataset holds the hunt
   « Le coffre de la soutenance », playable without leaving the room.
2. Read the computer's address on the Wi-Fi (`ipconfig` on Windows, `ipconfig getifaddr en0` on
   macOS), for example `192.168.1.20`, and create the certificate for it in `certs/`, which Git
   ignores:

   ```bash
   mkdir certs
   mkcert -cert-file certs/dev.pem -key-file certs/dev-key.pem localhost 127.0.0.1 192.168.1.20
   ```

3. Start the app, then open `https://192.168.1.20:5173` on the phone:

   ```bash
   npm run dev:phone
   ```

   Vite lists the addresses it listens on under `Network`. On Windows, allow Node.js on private
   networks if the firewall asks.

Without the certificate, `npm run dev:phone` stops with `certs/dev.pem and certs/dev-key.pem are
missing`.

## Demo Accounts

The accounts come from the back's demo dataset (`composer db` in `sae5-01-back`).

| Email             | Password | Account                                                       |
| ----------------- | -------- | ------------------------------------------------------------- |
| `joueur@test.com` | `azerty` | player, one hunt in progress, one finished, member of 2 crews |

Any visitor can also create an account from `/signup`. The crew « Les Écumeurs » can be joined
with the code `ECUMEURS`.

## Contributing

The `main` branch is protected; nobody commits directly to it. We work on a branch, open a merge
request, a teammate reviews it, and then it is merged.

Branch names use the commit type as a prefix: `feat/hunt-list`, `fix/login-redirect`,
`docs/readme`, `chore/eslint-config`. Commit messages follow the
[Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) specification and are
written in English.

A commit holds one change: one dependency, one configuration, one component, one test suite, or
one feature. Not two.

A merge request needs two approvals, as GitLab requires, never from its author, and the reviewers
change from one merge request to the next. Rebase your branch onto `main` before asking for the merge.

All code is written in English: files, folders, functions, variables, components, `props`,
states, contexts and CSS classes. Only what the users read is in French.
