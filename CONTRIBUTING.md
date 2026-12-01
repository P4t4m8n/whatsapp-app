# Contributing

These are the team's coding standards. Most are checked by a tool, and the rest are checked in review.
To change a rule, change the config and this file in the same pull request.

## Getting set up

1. Run `npm ci`. This also installs the Git hooks.
2. Open the repository root in VS Code and install the recommended extensions when prompted (ESLint, Prettier, EditorConfig, Angular, Prisma).
3. Files are formatted and lint-fixed when you save.

See [README.md](./README.md) for running the apps.

## How the rules are checked

| Where          | Tool                                      | What it checks                                                           |
| -------------- | ----------------------------------------- | ------------------------------------------------------------------------ |
| Editor         | ESLint, Prettier, EditorConfig            | Formats on save and shows lint errors while typing                       |
| On commit      | husky + lint-staged                       | Formats and lints the changed files, and blocks the commit on errors     |
| Commit message | commitlint                                | Conventional Commits format                                              |
| Pull request   | GitHub Actions                            | Format, lint, type check, tests with coverage, builds, Docker smoke test |
| Pull request   | `PR title` check                          | The title follows Conventional Commits                                   |
| Review         | The reviewer, with the PR template        | Naming, structure, layers, API shape, tests present                      |
| `main`         | Branch protection (set in GitHub by hand) | One approval and green CI before merging                                 |

Useful commands, from the repository root:

| Command             | What it does                                    |
| ------------------- | ----------------------------------------------- |
| `npm run format`    | Formats everything with Prettier                |
| `npm run lint`      | Lints everything                                |
| `npm run lint:fix`  | Lints and fixes what can be fixed, like imports |
| `npm run typecheck` | Type-checks the API                             |
| `npm test`          | Runs the unit tests                             |
| `npm run test:cov`  | Runs the unit tests and enforces coverage       |

## Formatting

Prettier applies these. Nobody formats by hand. The settings are in `.prettierrc`.

| Topic           | Our choice                                                                   |
| --------------- | ---------------------------------------------------------------------------- |
| Quotes          | Double: `const name = "Dana";`                                               |
| Semicolons      | Always                                                                       |
| Line width      | 100 characters                                                               |
| Indentation     | 2 spaces                                                                     |
| Trailing commas | Everywhere they are allowed                                                  |
| Line endings    | Automatic: Git stores LF and gives you your operating system's style locally |
| Format on save  | Yes, through the committed `.vscode/settings.json`                           |

Shell scripts and Git hooks always use LF, because they run in a Linux shell.

## Linting and TypeScript

The rules are in `eslint.config.mjs` and apply to both apps.

| Topic                        | Our choice                                                       |
| ---------------------------- | ---------------------------------------------------------------- |
| Base preset                  | Recommended, with type information. We may move to strict later. |
| TypeScript strict mode       | On                                                               |
| `any`                        | Error. Use `unknown` and narrow it.                              |
| Unused variables and imports | Error                                                            |
| `console.log`                | Error everywhere, in the API and the web app. Use the logger.    |
| Equality                     | Always `===`                                                     |
| Import order                 | Sorted automatically on save and on commit                       |
| Floating promises            | Error. Every promise is awaited or handled.                      |
| `interface` or `type`        | `interface` for object shapes, `type` for unions                 |
| Function length              | No hard limit. Reviewers flag long functions.                    |
| Disabling a rule             | Needs a reason after `--`, and the lint rule fails without one   |

```ts
// eslint-disable-next-line no-console -- startup banner, printed before the logger exists
console.log("Listening on port 3000");
```

## Naming

Lint enforces the `I` and `T` prefixes, PascalCase classes, and the Angular `Component` and `Directive` class suffixes. Everything else here is checked in review.

| What                        | Our choice                                       | Example                                                |
| --------------------------- | ------------------------------------------------ | ------------------------------------------------------ |
| Files                       | kebab-case with a role suffix                    | `conversation.service.ts`, `chat-view.component.ts`    |
| Classes                     | PascalCase, ending in the role                   | `ConversationService`, `ChatViewComponent`             |
| Interfaces                  | PascalCase with an `I` prefix                    | `IConversation`                                        |
| Type aliases                | PascalCase with a `T` prefix                     | `TAgentRole`                                           |
| Variables and functions     | camelCase. Functions need not start with a verb. | `assignedAgent`, `transfer()`                          |
| Constants with fixed values | UPPER_SNAKE_CASE                                 | `MAX_RETRIES = 3`                                      |
| Other `const` variables     | camelCase                                        | `const retryDelay = computeDelay();`                   |
| Booleans                    | `is`, `has` or `can` prefix                      | `isOnline`, `hasUnread`, `canTransfer`                 |
| Database tables             | Singular PascalCase, the Prisma model name       | `Conversation`                                         |
| Database columns            | camelCase                                        | `assignedAgentId`, `createdAt`                         |
| REST resources              | Plural nouns in kebab-case                       | `GET /conversations/:id`, `GET /message-templates`     |
| WebSocket events            | UPPER_SNAKE_CASE                                 | `MESSAGE_NEW`, `CONVERSATION_TRANSFERRED`              |
| Environment variables       | UPPER_SNAKE_CASE, grouped by service             | `META_ACCESS_TOKEN`, `META_APP_SECRET`, `DATABASE_URL` |
| Language                    | English only, in names and comments              | `// Agent can only transfer chats they own`            |

Because table and column names contain capital letters, hand-written SQL must wrap them in double quotes:

```sql
SELECT "createdAt" FROM "Conversation";
```

Generate new files with the framework tools so the names come out right: `npx nest generate` in `apps/api` and `npx ng generate` in `apps/web`. Neither creates test files; see [Testing](#testing).

## Folder structure and layers

Code is grouped by feature, so each owner works mostly in their own folder.

```text
apps/api/src/
  features/
    conversations/   conversation.module.ts, conversation.controller.ts,
                     conversation.service.ts, conversation.repository.ts
  realtime/          the shared WebSocket layer
  shared/            logger, errors, config, database client
apps/web/src/app/
  features/          the same feature names as the API
  shared/            UI components, API client
packages/shared/     types and zod schemas used by both apps
```

Each layer calls only the one below it:

1. **Controller:** reads and validates the request, calls the service, shapes the response. In NestJS the route is declared here too.
2. **Service:** business rules, such as who may transfer a chat. No HTTP and no database queries.
3. **Repository:** database queries only.

| Topic                          | Our choice                                                |
| ------------------------------ | --------------------------------------------------------- |
| Importing from another feature | Only through its public service, never its internal files |
| Shared types                   | `packages/shared`, never a copy in each app               |
| Validation                     | zod, so the type and the validation come from one schema  |

## API conventions

| Topic            | Our choice                                         | Example                                                                                      |
| ---------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Versioning       | `/api/v1` from the start                           | `/api/v1/conversations`                                                                      |
| Non-CRUD actions | A verb URL in kebab-case                           | `POST /transfer-conversation?id=42`                                                          |
| JSON field names | camelCase                                          | `{ "assignedAgentId": "a1" }`                                                                |
| Error responses  | One shape                                          | `{ "error": { "code": "CONVERSATION_NOT_ASSIGNED", "message": "You don't own this chat" } }` |
| Status codes     | The proper code, never `200` with `success: false` | `403` not your chat, `409` already claimed                                                   |
| Dates            | ISO 8601 in UTC. The UI converts to local time.    | `"2026-11-25T14:30:00Z"`                                                                     |
| Pagination       | Cursor for messages, page numbers for lists        | `?before=msg_981&limit=50`, `?page=2&limit=20`                                               |
| IDs              | UUID                                               | `"3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90"`                                                     |
| Documentation    | An OpenAPI page generated from the code            |                                                                                              |

`GET /health` stays outside `/api/v1`, because the hosting platform, Docker and CI all call it.

## Errors, logging and comments

| Topic            | Our choice                                                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Reporting errors | Services throw typed errors, such as `throw new ForbiddenError("Not your chat")`. One place turns them into responses. |
| Catching errors  | Catch wherever it helps, but never leave a catch empty. Handle, log or rethrow. Lint fails on an empty block.          |
| Logger           | pino, with JSON output                                                                                                 |
| Never in logs    | Message bodies, full phone numbers, tokens, passwords                                                                  |
| Comments         | Explain why, not what                                                                                                  |
| TODOs            | With a task number: `// TODO(#123): handle images`                                                                     |
| Function docs    | JSDoc on exported service functions only                                                                               |

Log levels:

| Level   | Use it for                     |
| ------- | ------------------------------ |
| `error` | A send failed                  |
| `warn`  | Retrying                       |
| `info`  | A conversation was transferred |
| `debug` | The full payload, locally only |

```ts
logger.info({ messageId }, "message sent"); // good
logger.info({ body: message.text }, "message sent"); // never: logs the message body
```

## Git and pull requests

| Topic             | Our choice                                                        |
| ----------------- | ----------------------------------------------------------------- |
| Branching         | Trunk-based: `main` plus short branches that live one or two days |
| Branch names      | A type prefix and the task number: `feat/123-transfer-dialog`     |
| Commit messages   | Conventional Commits: `feat(conversations): add transfer note`    |
| Merge method      | Squash merge, so each PR is one commit on `main`                  |
| Updating a branch | Rebase: `git pull --rebase origin main`                           |
| PR size           | No limit                                                          |
| Approvals         | One, from the feature's reviewer                                  |
| Review turnaround | No fixed time                                                     |
| Who merges        | The author, after approval and green CI                           |
| PR description    | The template: What, Why, How to test, Screenshots                 |

Commit types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

Review etiquette:

- Comment on the code, not the person.
- Mark nitpicks with `nit:`.
- Explain why when you ask for a change.
- The author answers every comment before merging.

## Testing

| Topic                | Our choice                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------ |
| Test runner          | Vitest, in both apps                                                                       |
| Where tests live     | In a separate `tests` folder in each app, never next to the code                           |
| File suffix          | `.test.ts`                                                                                 |
| Test names           | Describe the behaviour: `it("rejects a transfer from an agent who does not own the chat")` |
| What must have tests | Business rules, endpoints (the happy path and the main error), and every bug fixed         |
| Coverage             | 80%, enforced in CI for both apps                                                          |
| Test data            | Factories, such as `makeConversation({ status: "open" })`                                  |
| Calling Meta         | Always the mock, never the real API                                                        |
| A PR without tests   | Allowed only for docs, config or pure styling                                              |

```text
apps/api/tests/unit/   unit tests, mirroring the path under src
apps/api/tests/e2e/    tests that call the running API with a real database
apps/web/tests/unit/   unit tests, mirroring the path under src/app
```

Coverage counts lines, functions and statements, plus branches in the web app. Branches are not enforced in the API, because the metadata TypeScript emits for injected constructors adds branches no test can reach. Generated code, the bootstrap file and pure wiring files (`*.module.ts`, `*.config.ts`, `*.routes.ts`) are excluded.

## Not built yet

These standards are agreed, but the code that implements them arrives with the first features:

- the `features` and `shared` folders, and `packages/shared`
- the pino logger and the typed error classes
- zod validation
- the `/api/v1` prefix, the single error shape and the OpenAPI page
- test factories and the mock Meta server
