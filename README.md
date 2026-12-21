# Rewindkey starters

The projects a new Rewindkey app starts from. Each folder is one starter: the files exactly as they
land in your repository, plus a `starter.toml` that stays behind.

| Starter | What you get |
|---|---|
| [`vinext`](vinext/) | An invoicing app, full stack in TypeScript: Next.js App Router pages on vinext, typed tables, sign-in, roles, payments, scheduled work and receipt webhooks. |

[WHY.md](WHY.md) walks through what the starter does and what the same app takes when you build
every part yourself.

## Start a project

From the dashboard, create an app and pick a starter: it opens a pull request with these files in
your repository. Or, with the command line:

```sh
rewindkey init --template vinext --dir my-app
```

`__APP__` and `__PRODUCTION_BRANCH__` in the files are replaced with your app's name and your
repository's default branch.

## Changing a starter

`starter.toml` holds the starter's `id` (its folder name), `version`, `title`, `summary`,
`language` and `hash`. Every change to a starter's files raises its `version` and updates its
`hash`.

`hash` is the SHA-256, in lower-case hex, over every other file of the folder, in the byte order of
their relative paths (always `/` separated). Each file contributes its path in UTF-8, a zero byte,
the decimal length of its content, a zero byte and its content.

The two tokens may appear only in `rewindkey.toml`, `package.json`, `package-lock.json` and
`README.md`. The vinext starter pins the published SDK. After changing a dependency, refresh the
lock with `npm install --workspaces=false --package-lock-only` from the starter's folder. Keep
local installs and build output out of the starter.

