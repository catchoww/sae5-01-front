# Treasure Hunt: User Interface

[![pipeline status](https://github.com/catchoww/sae5-01-front/badges/main/pipeline.svg)](https://github.com/catchoww/sae5-01-front/-/commits/main)

SAÉ 5.01 project, BUT Informatique, IUT de Reims.

This repository contains the participants' interface. It consumes the Web API exposed by the repository

[`sae5-01-back`](https://github.com/catchoww/sae5-01-back), which also hosts

the designers' application.

## Team

| First Name LAST NAME     | Login    |
| ------------------------ | -------- |
| Ethan SERVILLE           | - |
| Yannyck DJO-DJOLO AYESSA | - |
| Bastien DEHETRE-CORDIER  | - |
| Nathan GROSS             | - |
| Timoti GOMES DOS SANTOS  | - |

## What the Application Does

A participant browses the list of available treasure hunts, registers for the one they like,

and completes it alone. At no point do they see more than the current riddle: a location described by

a text or a photo, sometimes geolocated, and a question whose format changes depending on the riddle.

Free-text input, multiple-choice questions, QR code scanning, or moving close to a GPS point.

When they find the correct answer, their time is recorded and the next riddle is unlocked.

An incorrect answer results in a time penalty. They can also view their score, their progress in

each of their treasure hunts, and their profile.

## Technical Stack

|            |                           |
| ---------- | ------------------------- |
| Library    | React                     |
| Navigation | Client-side routing       |
| Styling    | Tailwind CSS v4, flexbox  |
| Design     | Mobile-first, responsive  |
| Containers | Docker and Docker Compose |

The interface is designed primarily for mobile phones. Navigation must therefore remain

thumb-friendly, readable outdoors, and accessible both via keyboard and screen readers.

## Prerequisites

Node.js 24, npm, Git, and an accessible `sae5-01-back` API instance.

## Installation

> There is nothing to install yet. The React foundation will arrive in the first sprint. This section
> will then describe cloning, dependencies, API address configuration, testing,
> and starting the development server.

```bash
git clone https://github.com/catchoww/sae5-01-front.git
cd sae5-01-front
npm install
```

Styling uses [Tailwind CSS v4](https://tailwindcss.com/): design tokens live in `src/styles/app.css`,
and utility classes are sorted automatically on commit by `prettier-plugin-tailwindcss`.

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

nginx serves every client route (`/hunts/3`...) with `index.html`, caches the hashed files in
`/assets/` for a year, and never caches `index.html` nor the service worker, so a new deployment
is picked up immediately.

### Building without Compose

```bash
docker build --build-arg VITE_API_URL=http://localhost:8000/api -t sae5-01-front .
docker run --rm -p 8080:80 sae5-01-front
```

`VITE_API_URL` is required: the build fails with `Build argument VITE_API_URL is required` when it
is missing or empty. A warning `One or more build-args [...] were not consumed` right before it
means the argument name is misspelled.

## Configuration

> This section will list the environment variables, starting with the address of the Web API
> to query.

## Demo Accounts

> The accounts come from the back-end fixtures, which do not exist yet. This section
> will include the credentials of the demo participants, the treasure hunts they are
> registered for, and their progress status.

## Tests

> Nothing to run for now.

## Features

> To be completed as deliveries progress, describing what the interface actually allows users to do.

## Contributing

The `main` branch is protected; nobody commits directly to it. We work on a branch,

open a merge request, a teammate reviews it, and then it is merged.

Branch names use the commit type as a prefix: `feat/hunt-list`, `fix/login-redirect`,

`docs/readme`, `chore/eslint-config`. Commit messages follow the

[Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) specification and are written in

English.

A commit should contain only one change. One dependency added, one configuration modified, one

component, one test suite, or one feature. Not two.

For reviews, require at least one approval, no self-approval, and change

reviewers from one merge request to the next. Rebase your branch onto `main` before requesting a merge;

this avoids conflicts at merge time.

All code must be written in English: files, folders, functions, variables, components, `props`,

states, contexts, and CSS classes. Only user interfaces are written in French.
