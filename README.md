# Rewindkey starters

The projects a new [Rewindkey](https://rewindkey.com) app starts from. Each folder is one starter.

| Starter | What it is |
|---|---|
| [`vinext`](vinext/) | A small invoicing app in TypeScript: pages, tables, sign-in, live lists, background work. |

[WHY.md](WHY.md) says what Rewindkey does for this app, and what you would write without it.

## Start a project

```sh
rewindkey init --dir my-app
cd my-app
npm install
rewindkey deploy
```

The folder's name becomes the app's address, so choose one that nobody else has. The project's own
[README](vinext/README.md) goes on from there. The documentation is at
[rewindkey.com/docs](https://rewindkey.com/docs).

## Change a starter

`rewindkey init` writes every file of the folder except `starter.toml`. It puts the app's name in
place of `__APP__` and the production branch in place of `__PRODUCTION_BRANCH__`. These two may
stand only in `rewindkey.toml`, `package.json`, `package-lock.json` and `README.md`.

After a change, raise `version` in `starter.toml` and write the new `hash`: the SHA-256, in
lower-case hex, over all other files in the byte order of their paths. For each file it takes the
path, a zero byte, the length of the content in decimal, a zero byte and the content.

After a change to the packages, run `npm install --package-lock-only` in the starter's folder.
