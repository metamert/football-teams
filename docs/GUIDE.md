# FootballTeams: a guide for someone who has never used Angular

This guide explains what the app does, how Angular works, and what every file in the project is for. Read it top to bottom once, then keep the app open next to it and click around while you read the code.

**Contents**

1. [What the app does](#1-what-the-app-does)
2. [Run it on your laptop](#2-run-it-on-your-laptop)
3. [The big picture](#3-the-big-picture)
4. [Angular in 15 minutes, using our own code](#4-angular-in-15-minutes-using-our-own-code)
5. [Every file, and what it does](#5-every-file-and-what-it-does)
6. [What happens when…: the main flows step by step](#6-what-happens-when-the-main-flows-step-by-step)
7. [Firebase: login and database](#7-firebase-login-and-database)
8. [Styling: Tailwind and Spartan UI](#8-styling-tailwind-and-spartan-ui)
9. [How we meet each requirement](#9-how-we-meet-each-requirement)
10. [Questions the teacher may ask](#10-questions-the-teacher-may-ask)
11. [Glossary](#11-glossary)

---

## 1. What the app does

FootballTeams is a website about football clubs.

**Anyone can:**
- see a list of teams with their logo, league, country and founding year
- search the list and filter it by league
- open a team to see its stadium, capacity and a short description

**Someone who is logged in can also:**
- add a new team with a form
- delete a team
- load 17 example teams with one button when the database is empty

**Accounts:** you can sign up in the app, or a user can be created by hand in the Firebase console.

### A good demo for the presentation

1. Open the home page. Point out the header with the menu, the main area, and the footer.
2. Click **Teams**. Search for "gala", then pick a league in the filter.
3. Open a team. Notice there is no Delete button, because nobody is logged in.
4. Type `/teams/new` in the address bar. You are sent to the login page: the page is protected.
5. Log in. The menu now shows **Add team** and a **Log out** button.
6. Open **Add team**. Type a one-letter name and a year like 2099 to show the error messages and the disabled Save button. Then fill it in correctly and save.
7. Open the new team and delete it. A confirmation dialog appears first.
8. Show the team appearing and disappearing in the Firebase console (Firestore → `teams`) at the same time.

---

## 2. Run it on your laptop

You need Node.js (version 20.19 or newer, or 22.12 or newer). Check with `node -v`.

```bash
git clone https://github.com/metamert/football-teams.git
cd football-teams
npm install      # downloads Angular, Firebase and the other libraries into node_modules/
npm start        # starts a local server
```

Open http://localhost:4200. When you save a file, the page reloads by itself.

`npm start` runs `ng serve`. `ng` is the **Angular CLI**, a command line tool that builds and serves Angular apps. `npm run build` makes the final files in `dist/`.

---

## 3. The big picture

There are two parts:

```mermaid
flowchart LR
  subgraph Browser["The browser (our Angular app)"]
    Pages["Pages and components<br/>(what you see)"]
    Services["Services<br/>TeamService, AuthService"]
    Pages --> Services
  end
  subgraph Firebase["Firebase (Google's servers)"]
    Auth["Authentication<br/>(users and passwords)"]
    DB["Cloud Firestore<br/>(the teams collection)"]
    Rules["Security rules<br/>(who may read and write)"]
    Rules --- DB
  end
  Services -- "log in / sign up" --> Auth
  Services -- "read, add, delete teams" --> DB
```

- **Angular** is the part that runs in the browser. It draws the pages, handles clicks and forms, and changes the page without reloading it. That is why it is called a **single page application (SPA)**: the browser loads one HTML page once, and Angular swaps the content inside it.
- **Firebase** is our back end. We did not write a server. Firebase gives us two ready services:
  - **Authentication** stores users and checks e-mail and password.
  - **Cloud Firestore** is a database. Our data lives in one **collection** called `teams`. Each team is a **document** (like a row) with **fields** (like columns).
- **Security rules** run on Firebase's side. Even if someone skips our app and talks to the database directly, the rules still block them from writing without logging in.

---

## 4. Angular in 15 minutes, using our own code

If you know a little HTML and JavaScript, you already know most of what you need. Angular code is written in **TypeScript**, which is JavaScript with types (`name: string`, `founded: number`).

### 4.1 Components: the building blocks

A **component** is one piece of the page: its HTML (the **template**) plus the code that controls it. Every page and every reusable piece (header, footer, team card) is a component.

Here is our footer, `src/app/layout/footer.ts`, shortened:

```ts
@Component({
  selector: 'app-footer',          // the HTML tag name for this component
  imports: [RouterLink],           // other things the template uses
  template: `
    <footer>
      <p>© {{ year }} FootballTeams</p>
      <a routerLink="/teams">Teams</a>
    </footer>
  `,
})
export class Footer {
  protected readonly year = new Date().getFullYear();
}
```

- `@Component({...})` is a **decorator**: it tells Angular "this class is a component".
- `selector: 'app-footer'` means you can write `<app-footer />` in another template to show it. Our main layout does exactly that.
- `template` is the HTML. We wrote it inside the `.ts` file to keep each component in one file. (Angular also allows a separate `.html` file.)
- `imports` lists everything the template uses: other components, directives like `routerLink`, and UI library pieces.
- The class holds the data and functions. `{{ year }}` in the template shows the value of `year` from the class.

### 4.2 Template syntax: the few things that look new

| You write | What it means | Example in our code |
|---|---|---|
| `{{ value }}` | Show a value as text | `{{ team().name }}` in `team-card.ts` |
| `[property]="value"` | Set an HTML property or component input from code | `[routerLink]="['/teams', team().id]"` |
| `(event)="code"` | Run code when an event happens | `(click)="logout()"` in `header.ts` |
| `@if (x) { … } @else { … }` | Show something only when a condition is true | Delete button only `@if (auth.user())` in `team-detail.ts` |
| `@for (item of list; track item.id) { … }` | Repeat for every item in a list | The team cards in `team-list.ts` |
| `@empty { … }` | What to show when the `@for` list is empty | "No teams found" in `team-list.ts` |
| `hlmBtn`, `hlmInput`, … | An attribute that adds behaviour or style to an element (a **directive**) | `<button hlmBtn>` makes a styled button |

### 4.3 Signals: values that update the page

A **signal** is a value that Angular watches. When it changes, Angular redraws the parts of the page that use it.

```ts
protected readonly search = signal('');          // create, with a start value
this.search();                                    // read it (note the brackets)
this.search.set('gala');                          // change it, and the page updates
```

A **computed** signal is calculated from other signals and recalculates by itself. In `team-list.ts`:

```ts
protected readonly filtered = computed(() => {
  const term = this.search().trim().toLowerCase();
  const league = this.league();
  return this.teams.teams().filter((t) => /* matches search and league */);
});
```

When you type in the search box, `search` changes, so `filtered` is recalculated, so the list on screen updates. We never update the list by hand.

### 4.4 Inputs: passing data into a component

A component can receive data from its parent with `input()`. `TeamCard` (`src/app/shared/team-card.ts`) shows one team:

```ts
export class TeamCard {
  readonly team = input.required<Team>();   // the parent must give a team
}
```

The parent passes it like this: `<app-team-card [team]="team" />`.

### 4.5 Services and dependency injection: sharing logic and data

A **service** is a class for work that is not about drawing the page, such as talking to Firebase. Many components can use the same service.

```ts
@Injectable({ providedIn: 'root' })   // one shared copy for the whole app
export class TeamService { … }
```

A component asks for a service with `inject()`:

```ts
protected readonly teams = inject(TeamService);
```

This is called **dependency injection**: Angular creates the service once and hands the same copy to every component that asks for it. So the home page, the list page and the detail page all see the same list of teams.

We have two services:
- `TeamService`: reads, adds and deletes teams in Firestore.
- `AuthService`: login, sign up, logout, and "who is logged in right now".

### 4.6 Routing: different pages at different URLs

The **router** decides which page component to show for each URL. The list of routes is in `src/app/app.routes.ts`:

```ts
{ path: 'teams', loadComponent: () => import('./pages/team-list') },
{ path: 'teams/new', canActivate: [authGuard], loadComponent: () => import('./pages/team-form') },
{ path: 'teams/:id', loadComponent: () => import('./pages/team-detail') },
{ path: '**', loadComponent: () => import('./pages/not-found') },
```

- `:id` is a placeholder. For `/teams/abc123`, the detail page gets `id = 'abc123'`. It receives it as an input: `readonly id = input.required<string>()`.
- `'**'` matches any URL that no other route matches, so it shows our 404 page.
- `loadComponent: () => import(...)` is **lazy loading**: the code for a page is downloaded only when you first open it.
- `canActivate: [authGuard]` protects the route (see 4.7).

Two more pieces make it work:
- `<router-outlet />` in `app.ts` is the spot where the current page is drawn. Header and footer stay, only the outlet changes.
- `routerLink="/teams"` on a link changes the page **without reloading the browser**. A normal `href` would reload everything.

### 4.7 Guards: protecting pages

A **guard** is a function the router runs before opening a page. Ours is `src/app/guards/auth.guard.ts`:

```ts
export const authGuard: CanActivateFn = async (_route, state) => {
  await authService.ready();                 // wait until Firebase knows if we are logged in
  if (authService.user()) return true;       // logged in: open the page
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
```

If you are not logged in, it sends you to `/login?returnUrl=/teams/new`. After you log in, the login page sends you back to `returnUrl`.

### 4.8 Reactive forms: forms with validation

The add-team form (`src/app/pages/team-form.ts`) is a **reactive form**: the form is described in TypeScript, and the HTML is connected to it.

```ts
protected readonly form = new FormGroup({
  name: new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(2), Validators.maxLength(50)],
  }),
  founded: new FormControl<number | null>(null, [
    Validators.required, Validators.min(1850), Validators.max(THIS_YEAR), Validators.pattern(WHOLE_NUMBER),
  ]),
  // … country, league, stadium, capacity, logoUrl, description
});
```

- `FormGroup` is the whole form. `FormControl` is one field.
- **Validators** are rules. If a rule fails, the field gets an error, for example `minlength`.
- In the HTML, `formControlName="name"` connects an input to the `name` control.
- `<hlm-field-error validator="minlength">…</hlm-field-error>` shows that message only when that rule fails and the user has touched the field.
- The Save button has `[disabled]="form.invalid || saving()"`, so invalid data can never be sent.

The sign-up form adds a **custom validator**, `sameAsPassword` in `register.ts`, which checks that both passwords match.

### 4.9 How the app starts

1. The browser loads `src/index.html`, which contains just `<app-root></app-root>`.
2. `src/main.ts` runs `bootstrapApplication(App, appConfig)`: Angular starts and draws the `App` component inside `<app-root>`.
3. `src/app/app.config.ts` turns on the router with our routes.
4. `App` (`src/app/app.ts`) draws the layout: header, `<router-outlet />`, footer, and the toast area.
5. The router looks at the URL and draws the matching page inside the outlet.

---

## 5. Every file, and what it does

```
football-teams/
├─ src/
│  ├─ index.html                  The single HTML page. Angular fills <app-root>.
│  ├─ main.ts                     Starts Angular.
│  ├─ styles.css                  Global styles: Tailwind and the Spartan color theme.
│  ├─ environments/
│  │  └─ firebase.config.ts       Which Firebase project to connect to.
│  └─ app/
│     ├─ app.ts                   The layout: header + page area + footer.
│     ├─ app.config.ts            App-wide settings (turns on the router).
│     ├─ app.routes.ts            Which URL shows which page, and which pages are protected.
│     ├─ core/firebase.ts         Connects to Firebase once; exports `auth` and `db`.
│     ├─ models/team.ts           What a Team looks like (its fields) and the list of leagues.
│     ├─ data/example-teams.ts    The 17 example clubs for the "Add example teams" button.
│     ├─ services/
│     │  ├─ team.service.ts       Reads the teams live, adds, deletes, adds the examples.
│     │  └─ auth.service.ts       Login, sign up, logout, current user, error messages.
│     ├─ guards/auth.guard.ts     Sends users who are not logged in to /login.
│     ├─ layout/
│     │  ├─ header.ts             Logo, menu (desktop and mobile), login/logout buttons.
│     │  └─ footer.ts             Copyright and a few links.
│     ├─ pages/                   One file per page (each is a component):
│     │  ├─ home.ts               "/"           Intro, statistics, featured teams.
│     │  ├─ team-list.ts          "/teams"      Search, league filter, team cards.
│     │  ├─ team-detail.ts        "/teams/:id"  One team; Delete with a confirmation dialog.
│     │  ├─ team-form.ts          "/teams/new"  The validated form to add a team.
│     │  ├─ login.ts              "/login"      Log in form.
│     │  ├─ register.ts           "/register"   Sign up form.
│     │  ├─ about.ts              "/about"      About the project.
│     │  └─ not-found.ts          any other URL The 404 page.
│     └─ shared/
│        ├─ team-card.ts          The card for one team in a list.
│        └─ team-crest.ts         The logo, or the initials when there is no logo.
├─ libs/ui/                       Spartan UI components (buttons, cards, inputs…). Generated, not written by us.
├─ firestore.rules                The database security rules (a copy of what is live in Firebase).
├─ angular.json                   Angular CLI settings (build, serve).
├─ package.json                   The libraries we use and the npm commands.
├─ tsconfig.json                  TypeScript settings; maps `@spartan-ng/helm/*` to `libs/ui/*`.
└─ .postcssrc.json                Turns on Tailwind.
```

---

## 6. What happens when…: the main flows step by step

### …you open the Teams page

1. You click **Teams**. `routerLink="/teams"` tells the router to change the URL without reloading.
2. The router finds `{ path: 'teams', … }` and loads `pages/team-list.ts` into `<router-outlet />`.
3. `TeamList` does `inject(TeamService)`. The first time anything asks for `TeamService`, Angular creates it.
4. In its constructor, `TeamService` calls Firestore's `onSnapshot(query(teams, orderBy('name')), …)`. This opens a **live connection**: Firestore sends the full list now, and again every time a team is added or deleted, by anyone.
5. Each time data arrives, the service puts it in its `teams` signal and sets `loading` to false.
6. `TeamList` shows grey placeholder boxes while `loading()` is true, then one `<app-team-card>` per team in `filtered()`.

Because the list is live, if you add a team in another tab, or in the Firebase console, it appears here without refreshing.

### …you add a team

1. You click **Add team** (only in the menu when `auth.user()` is not null).
2. Before opening `/teams/new`, the router runs `authGuard`. You are logged in, so it lets you through.
3. You fill in the form. After every key press the validators run. A field you have left shows its error in red, and Save stays disabled while anything is invalid.
4. You click **Save team**. `(ngSubmit)="save()"` calls `save()` in `team-form.ts`, which:
   - checks the form again (`if (this.form.invalid) …`),
   - trims the text and turns the numbers into real numbers,
   - calls `this.teams.add(team)`.
5. `TeamService.add()` adds `createdBy` (your user id) and `createdAt` (the server time), then calls Firestore's `addDoc`.
6. Firestore checks the **security rules**: are you logged in, and are all fields valid? If yes, the team is saved.
7. Back in the form, a green toast says "Galatasaray was added." and the router opens the new team's page.
8. The live connection from the previous flow receives the new team, so every list in the app now includes it.

### …you delete a team

1. On a team's page, **Delete** is only drawn `@if (auth.user())`.
2. Clicking it opens a Spartan **alert dialog** that asks for confirmation.
3. **Delete team** calls `delete()` in `team-detail.ts`, which calls `TeamService.remove(id)`, which calls Firestore's `deleteDoc`.
4. The rules check that you are logged in. The team is removed, the dialog closes, a toast appears and you are sent back to `/teams`.

### …you log in or sign up

1. `login.ts` and `register.ts` are reactive forms with validators (valid e-mail, password at least 6 characters, passwords match).
2. On submit they call `AuthService.login()` or `AuthService.register()`, which call Firebase's `signInWithEmailAndPassword` or `createUserWithEmailAndPassword`.
3. If Firebase returns an error, `authErrorMessage()` in `auth.service.ts` turns the error code into a readable sentence, which is shown in a red alert.
4. `AuthService` listens with `onAuthStateChanged`. When you log in or out, its `user` signal changes, and every part of the page that uses `auth.user()` updates: the menu, the Delete button, the empty-state buttons.
5. Firebase remembers you in the browser, so you stay logged in after a refresh. That is why the guard waits for `authService.ready()` before deciding.

### …the database is empty

On the Teams page, a logged-in user sees **Add example teams**. It calls `TeamService.addExamples()`, which writes all 17 clubs from `data/example-teams.ts` in one **batch**: either all are saved or none.

---

## 7. Firebase: login and database

### Connecting

`src/environments/firebase.config.ts` holds the project's web config (`apiKey`, `projectId`, …). These values are **not secret**: every Firebase website sends them to the browser. They only say which project to talk to. What protects the data is the security rules.

`src/app/core/firebase.ts` connects once and shares two objects with the services:

```ts
export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);       // Firebase Authentication
export const db = getFirestore(firebaseApp);    // Cloud Firestore
```

### The data

Firestore → collection `teams` → one document per team:

| Field | Type | Example |
|---|---|---|
| `name` | string | Galatasaray |
| `country` | string | Türkiye |
| `league` | string | Süper Lig |
| `founded` | number | 1905 |
| `stadium` | string | RAMS Park |
| `capacity` | number | 52223 |
| `logoUrl` | string | https://… |
| `description` | string | Istanbul club… |
| `createdBy` | string | the id of the user who added it |
| `createdAt` | timestamp | set by the server |

The document id (for example `kX9f2…`) is created by Firestore and used in the URL `/teams/kX9f2…`.

### The security rules (`firestore.rules`)

```
match /teams/{teamId} {
  allow read: if true;                                        // anyone can read
  allow create: if request.auth != null                       // must be logged in
                && isValidTeam(request.resource.data);        // and the data must be valid
  allow delete: if request.auth != null;                      // must be logged in
}
```

`isValidTeam` repeats the form's checks on the server: the right fields only, name 2–50 characters, founded between 1850 and 2030, capacity between 1 and 200,000, logo starting with http(s), description at most 500 characters, and `createdBy` must be the logged-in user. Updating a team is not allowed at all, because the app has no edit page.

This matters because the checks in the browser can be skipped by anyone who knows how. The rules cannot.

### Adding a user by hand (an assignment requirement)

Firebase console → **Authentication** → **Users** → **Add user** → e-mail and password. That user can log in on `/login` right away.

---

## 8. Styling: Tailwind and Spartan UI

### Tailwind CSS

Instead of writing CSS files, we put small ready-made classes on the HTML:

```html
<div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
```

- `mt-6`: margin on top
- `grid gap-4`: a grid with space between the items
- `sm:grid-cols-2 lg:grid-cols-3`: 2 columns on small screens and up, 3 on large screens

That is why the layout works on phones too. Tailwind is turned on in `.postcssrc.json` and `src/styles.css`.

### Spartan UI (the component library, for VG)

Spartan is a UI library for Angular, made in the style of shadcn/ui. It has two parts:

- **brain**: the behaviour (keyboard handling, accessibility, dialogs opening and closing). It is an npm package, `@spartan-ng/brain`.
- **helm**: the look. These files were **copied into our project** in `libs/ui/` by the Spartan CLI, so we could change them. `tsconfig.json` lets us import them as `@spartan-ng/helm/button`, `@spartan-ng/helm/card`, and so on.

What we use, and where:

| Spartan piece | Looks like | Used in |
|---|---|---|
| `hlmBtn` | Buttons | Everywhere |
| `hlmCard` | Cards | Team cards, forms, detail page, home statistics |
| `hlmInput`, `hlmTextarea`, `hlm-native-select` | Form inputs | Add-team form, login, sign up, search |
| `hlmField`, `hlm-field-error` | Label + input + error message | All forms |
| `hlmBadge` | The league label | Team card, detail page |
| `hlm-alert-dialog` | "Are you sure?" dialog | Delete |
| `hlm-toaster` + `toast()` | Messages in the corner | After saving, deleting, logging in and out |
| `hlmSkeleton` | Grey boxes while loading | Lists |
| `hlmEmpty` | "Nothing here" box | Empty lists, team not found, 404 |
| `hlmAlert` | Red error box | Login and sign up errors |
| `hlm-spinner` | Loading circle | Buttons while saving |

Icons come from `@ng-icons/lucide`: `<ng-icon name="lucideTrash2" />`.

---

## 9. How we meet each requirement

| Requirement | Where |
|---|---|
| Menu, header, footer, main area | `app.ts` (layout), `layout/header.ts` (header and menu), `layout/footer.ts`, `<router-outlet />` is the main area |
| Components and services for the items | Page and shared components; `TeamService` and `AuthService` |
| Form to add an item, with validation | `pages/team-form.ts`: required fields, lengths, year range, whole numbers, URL format; Save disabled while invalid |
| Menu with Angular Router | `app.routes.ts` and `routerLink` in the header |
| Users added by hand in Firebase | Firebase console → Authentication → Add user |
| Connected to Firebase | `core/firebase.ts`, Firestore and Authentication |
| **VG:** one UI library everywhere | Spartan UI on every page (section 8) |
| **VG:** add users from the app | `pages/register.ts` |
| **VG:** only logged-in users add or delete | `authGuard`, buttons hidden when logged out, and `firestore.rules` on the server |

---

## 10. Questions the teacher may ask

**What is a component?**
A piece of the page with its own HTML and code, like `TeamCard` or `Header`. Pages are components too.

**What is a service, and why not put the Firebase code in the components?**
A service holds logic that several components share. All Firestore code is in `TeamService`, so every page uses the same live list, and if we change the database we change one file.

**What is dependency injection?**
Angular creates a service once and gives it to whoever asks with `inject()`. Components do not create services themselves.

**How does the menu change pages without reloading?**
`routerLink` tells the Angular Router to change the URL and swap the component in `<router-outlet />`. The browser never loads a new HTML page.

**How do you stop users who are not logged in from adding teams?**
Three layers: the **guard** blocks `/teams/new`; the **buttons** are hidden with `@if (auth.user())`; and the **Firestore rules** reject any write without a logged-in user, even if someone skips the app.

**How does validation work?**
Reactive forms with Angular `Validators` (`required`, `minLength`, `min`, `max`, `pattern`) plus a custom one for matching passwords. Errors appear under each field, and Save is disabled until the form is valid. The same rules are checked again in `firestore.rules`.

**What is a signal?**
A value Angular watches. When it changes, the page updates. `computed` builds a value from other signals, like the filtered list.

**Why does a new team show up without refreshing?**
`TeamService` uses Firestore's `onSnapshot`, a live listener that receives every change.

**Where is the data stored?**
Cloud Firestore, collection `teams`, one document per team.

**What does `:id` in the route do?**
It is a URL parameter. For `/teams/abc`, the detail page gets `id = 'abc'` and finds that team.

**Is the API key in the code a security problem?**
No. Firebase web keys only identify the project and are meant to be public. The security rules protect the data.

**Why Spartan UI?**
It gives ready Angular components (buttons, cards, dialogs, toasts) that we use on every page, and it works with Tailwind.

---

## 11. Glossary

| Word | Meaning |
|---|---|
| **SPA** | Single page application: one HTML page; the content changes without reloading. |
| **Component** | A piece of UI: a TypeScript class plus its template. |
| **Template** | The HTML of a component. |
| **Decorator** | `@Component`, `@Injectable`: tells Angular what a class is. |
| **Directive** | An attribute that adds behaviour or style to an element, like `routerLink` or `hlmBtn`. |
| **Signal** | A value Angular watches; changing it updates the page. |
| **computed** | A signal calculated from other signals. |
| **input()** | Data a component receives from its parent. |
| **Service** | A shared class for logic and data, like `TeamService`. |
| **Dependency injection / inject()** | Angular creates services and hands them to the code that asks. |
| **Router / route** | Maps URLs to page components. |
| **router-outlet** | The spot where the current page is drawn. |
| **routerLink** | A link that changes the page without reloading. |
| **Guard** | A function that decides whether a route may open. |
| **Lazy loading** | A page's code is downloaded only when it is first opened. |
| **Reactive form** | A form defined in TypeScript with `FormGroup` and `FormControl`. |
| **Validator** | A rule a form field must pass. |
| **Firestore** | Firebase's database: collections of documents with fields. |
| **onSnapshot** | A Firestore listener that receives the data now and on every change. |
| **Security rules** | Firebase's server-side checks on who may read and write. |
| **Toast** | A small message that pops up and disappears. |
| **Angular CLI (`ng`)** | The command line tool that creates, serves and builds the app. |
| **TypeScript** | JavaScript with types. |
