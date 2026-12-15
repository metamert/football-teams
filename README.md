# FootballTeams

A single page application about football teams, made for **Development of Web Based Applications (1IK163)**, Linnaeus University, fall term 2026.

Visitors can browse teams, search them and filter them by league. Signed-in users can add new teams through a validated form and delete teams.

New to Angular? Start with **[docs/GUIDE.md](docs/GUIDE.md)**: it explains how the app works and what every file does.

## Tech stack

- **Angular 21**: standalone components, signals, reactive forms, Angular Router
- **Firebase**: Cloud Firestore for the teams, Firebase Authentication (e-mail and password) for users
- **Spartan UI** (shadcn-style component library for Angular) and **Tailwind CSS**

## Run it

You need Node.js 20.19+ or 22.12+.

```bash
npm install
npm start
```

Then open http://localhost:4200.

## How the assignment requirements are met

| Requirement | Where |
|---|---|
| Layout with menu, header, footer and main area | `src/app/app.ts`, `src/app/layout/header.ts`, `src/app/layout/footer.ts` |
| Components and services for the entities | `src/app/pages/*`, `src/app/shared/*`, `src/app/services/team.service.ts` |
| Form to add a team, with validation | `src/app/pages/team-form.ts` (required, length, year range, whole numbers, URL pattern; Save is disabled while the form is invalid) |
| Navigation menu with Angular Router | `src/app/app.routes.ts`, `routerLink` in the header |
| Users added manually in Firebase | Firebase console → Authentication → Users → Add user, then log in at `/login` |
| App connected to Firebase | `src/app/core/firebase.ts`, `src/environments/firebase.config.ts` |
| **VG:** one UI library across the app | Spartan UI cards, buttons, inputs, fields, native select, badges, alert dialog, toasts, skeletons and empty states on every page |
| **VG:** sign up in the app | `src/app/pages/register.ts` |
| **VG:** only signed-in users can add or delete | `src/app/guards/auth.guard.ts` on `/teams/new`, Delete only shown when signed in, and enforced in the database by `firestore.rules` |

## Firebase

The app uses the Firebase project `football-teams-c237b`. The web config in `src/environments/firebase.config.ts` is not secret; access is controlled by the Firestore security rules in `firestore.rules`:

- anyone can read teams
- only signed-in users can create a team, and only with valid fields
- only signed-in users can delete a team

### Add a user manually

Firebase console → **Authentication** → **Users** → **Add user**. Enter an e-mail and a password; that user can log in at `/login`.

### Example data

When the database is empty, a signed-in user sees an **Add example teams** button on the Teams page. It adds 17 well-known clubs (`src/app/data/example-teams.ts`) in one batch.

## Project structure

```
src/app/
  core/       Firebase initialisation
  models/     Team type and league list
  services/   TeamService (Firestore), AuthService (Firebase Auth)
  guards/     authGuard
  layout/     Header (with menu) and Footer
  pages/      Home, Teams, Team detail, Add team, Log in, Sign up, About, Not found
  shared/     TeamCard, TeamCrest
libs/ui/      Spartan UI components (generated with the Spartan CLI)
```

## Submission

Zip the source without `node_modules`, `.angular`, `dist` and `.git`:

```bash
cd .. && zip -r lastname1_lastname2_project.zip football-teams -x "football-teams/node_modules/*" "football-teams/.angular/*" "football-teams/dist/*" "football-teams/.git/*" "football-teams/.nx/*"
```
