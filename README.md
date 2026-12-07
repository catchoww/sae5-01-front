# Treasure Hunt: User Interface

SAÉ 5.01 project, BUT Informatique, IUT de Reims.

This is a copy of the repository the team worked in on the IUT's GitLab. The whole history is
kept; only the authors' e-mail addresses and university logins were removed.

This repository holds the players' interface, an installable web app built mobile first. It calls
the Web API of the [`sae5-01-back`](https://github.com/catchoww/sae5-01-back)
repository, which also hosts the designers' back office.

## Live Demo

<https://chasse-au-tresor-demo.onrender.com>, with the [demo accounts](#demo-accounts) and a dataset
reset every hour. The service sleeps when nobody uses it: the first page then takes about a minute.
The image is built from the [`sae5-01-back`](https://github.com/catchoww/sae5-01-back) repository
(`docker/demo/`).

## Team

| First Name LAST NAME     |
| ------------------------ |
| Ethan SERVILLE           |
| Yannyck DJO-DJOLO AYESSA |
| Bastien DEHETRE-CORDIER  |
| Nathan GROSS             |
| Timoti GOMES DOS SANTOS  |

## What the Application Does

A player browses the published treasure hunts and joins one, alone or with one of their crews.
They only ever see the riddle they are on: a place described by a text or a photo, sometimes on a
map, and a question whose form depends on the riddle (free text, multiple choice, QR code to scan,
or a GPS point to reach). A right answer records their time and unlocks the next riddle, a wrong
one adds a time penalty. They follow their hunts, the leaderboard of each hunt, their crews and
their profile.

## What Works Today

- The home page, with a background music the player turns on and off; the choice is remembered.
  The music file is not part of this public copy, its license being unknown: the button switches
  back off when the file is missing.
- Sign-up and sign-in against the API, with the API's validation messages shown on each field.
- The session: the JWT is kept in `localStorage`, so a reload keeps the player signed in. It is
  dropped when it expires or when the API refuses it, and the sign-in page then says the session
  has expired.
- The pages after sign-in sit behind a guard that sends a signed-out visitor to `/login`, then back
  to the page they asked for. Each of them sets its own browser tab title.
- The app layout and its tab bar: « Chasses », « Mes chasses », « Profil ». From tablets up, the
  header shows the signed-in player: their initials and their number of seals, read once per
  session from `GET /api/me`.
- « Profil »: the player's name and initials, their hunts finished, three stats (haltes solved,
  best rank, time spent hunting) and the seals they won, in a grid of at least 8 slots. The stats
  come from `GET /api/me`, asked again each time the screen opens so that a hunt finished during
  the session counts, and the seals from `GET /api/me/participations`; until they answer, the
  stats stay at 0 and the seals empty. « Mes informations » renames the player.
- « Mes équipages », opened from the profile: the player's crews and their members, the join code
  of each crew with a copy button, creating a crew, joining one with its 8-character code, and
  leaving one after a confirmation. All of it goes through the API.
- The installable app (PWA), updated automatically at the next visit after a deployment.
- The real map of the riddle screen: OpenStreetMap data from the free OpenFreeMap tiles, with no
  key nor account, drawn by MapLibre GL in the palette. It shows the player's position, the haltes
  found as gold numbered pins linked by a trail, and a zone around the running halte, and opens
  framed on all of them. A found halte its designer did not place is left out. The API sends the
  zone, a center and a radius, never the point of the halte, and the app draws it as it comes. The
  map library loads with that screen only and stays out of the PWA install.
- The GPS halte: « Je suis arrivé ! » sends the position only once its margin of error fits in the
  radius of the halte. A vaguer one, such as a network estimate indoors or under trees, gets ten
  seconds to sharpen; then the player is told how precise it is and to move into the open.

« Chasses », « Mes chasses », the riddle screen, the results and the leaderboard read the API too:
the app holds no sample data.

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
| Tests        | Vitest                                  |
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
http://localhost:5173. The dev server passes `/api` and `/creator` to the back
(`http://localhost:8000`), so the API and the designers' back office answer on the same address,
http://localhost:5173/creator for the back office.

## Configuration

The variables live in `.env`, which is committed. To change one on your machine only, write it in
a `.env.local` file, which Git ignores.

| Variable              | Default                 | Use                                                     |
| --------------------- | ----------------------- | ------------------------------------------------------- |
| `VITE_API_URL`        | `/api`                  | address of the API, `/api` included                     |
| `VITE_CREATOR_URL`    | `/creator`              | the designers' back office, opened from the profile     |
| `VITE_APP_NAME`       | `Aurum`                 | name of the app and of the PWA                          |
| `VITE_APP_SHORT_NAME` | `Aurum`                 | name under the icon of the installed app                |
| `BACK_URL`            | `http://localhost:8000` | the back the dev server passes `/api` and `/creator` to |

The `VITE_` variables are written into the JavaScript at build time: changing one means restarting
`npm run dev` or building again.

`BACK_URL` is the one variable that is not in `.env`: Docker Compose reads that file too, and would
then send the image's nginx to `localhost`, the container itself. Its default sits in
`vite.config.ts`; to use another back with the dev server, set it in `.env.local`.

## Scripts

| Command                | What it does                                                      |
| ---------------------- | ----------------------------------------------------------------- |
| `npm run dev`          | development server with hot reload                                |
| `npm run dev:phone`    | the same over HTTPS on the local network, see « Demo on a Phone » |
| `npm run build`        | type check, then production build into `dist/`                    |
| `npm run preview`      | serves the production build locally                               |
| `npm run lint`         | ESLint                                                            |
| `npm test`             | runs the tests once                                               |
| `npm run test:watch`   | runs the tests again at each change                               |
| `npm run format`       | formats `src/` with Prettier                                      |
| `npm run format:check` | checks the formatting without changing anything                   |

At each commit, Husky runs lint-staged on the staged files: `eslint --fix` and Prettier, which also
sorts the Tailwind classes. GitLab CI runs `npm run lint`, `npm test`, `npm run format:check` and
`npm run build` on every merge request and on `main`.

### Tests

Vitest tests the helpers every screen relies on: durations, Roman numerals, bag objects, seal
letters, initials and short names, difficulty, emblems, password strength, the form checks, the
page opened after sign-in, the accuracy a position needs before it is sent and the found haltes
pinned on the map. Each test sits next to its helper, in a `.test.ts` file. They need no browser
nor back: `npm test` runs them in a few seconds.

## Styling

The design tokens (colors, fonts, shadows, radii) live in the Tailwind theme, in
`src/styles/app.css`. The fonts (Rye, Fredoka, Caveat and Spectral) are self-hosted through
Fontsource.

## Docker

The production image builds the app with Node 24, then serves the static files with nginx. It is
the single address of the whole application: nginx passes `/api` and `/creator` to the back, so the
app calls its API without CORS and the designers' back office opens on the same address.

Start the back first (`docker compose up -d` in `sae5-01-back`, on port 8000), then:

```bash
docker compose up --build -d   # build and start on http://localhost:8080
docker compose down            # stop and remove the container
```

| URL                                 | Page                   |
| ----------------------------------- | ---------------------- |
| http://localhost:8080               | player app             |
| http://localhost:8080/creator/login | designers' back office |
| http://localhost:8080/api/docs      | API documentation      |

nginx reaches the back at `BACK_URL`, `http://host.docker.internal:8000` by default: the port 8000
of the host, where the back's stack publishes it. To use another back, set `BACK_URL` before
starting; no rebuild is needed, nginx reads it when the container starts:

```bash
# bash / WSL
BACK_URL=http://192.168.1.20:8000 docker compose up -d
```

```powershell
# PowerShell
$env:BACK_URL="http://192.168.1.20:8000"; docker compose up -d
```

`VITE_API_URL` defaults to `/api`, the same address. It is written into the JavaScript at build
time: an API on another address means rebuilding the image with `VITE_API_URL` set (`--build`), and
the back then has to accept the app's address in its CORS settings.

nginx serves every client route (`/hunts`, `/profile`...) with `index.html`, caches the hashed
files in `/assets/` for a year, and never caches `index.html`, the service worker nor the web
manifest, so a new deployment is picked up at once. The manifest goes out as
`application/manifest+json`, a type nginx does not know by default. The service worker leaves the
pages of `/api` and `/creator` to the back.

### Building without Compose

```bash
docker build --build-arg VITE_API_URL=/api -t sae5-01-front .
docker run --rm -p 8080:80 --add-host host.docker.internal:host-gateway sae5-01-front
```

In Git Bash, start the build with `MSYS_NO_PATHCONV=1 docker build ...`: otherwise Git rewrites
`/api` into a Windows path (`C:/Program Files/Git/api`) and the app cannot reach its API.

`VITE_API_URL` is required: the build fails with `Build argument VITE_API_URL is required` when it
is missing or empty. A warning `One or more build-args [...] were not consumed` right before it
means the argument name is misspelled.

## Demo on a Phone

Scanning a QR code and sending a position need the camera and the geolocation, which a browser
only gives to a page served over HTTPS (or from `localhost`). `npm run dev:phone` serves the app
over HTTPS on the local network. Like `npm run dev`, it passes `/api` and `/creator` to the back:
the phone only talks to the computer's dev server, so the back needs no change.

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
