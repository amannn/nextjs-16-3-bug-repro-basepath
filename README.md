# Next.js: proxy redirect drops `basePath` from the URL on client-side navigation

> **Update: Fixed** ✅ — resolved by
> [vercel/next.js#95608](https://github.com/vercel/next.js/pull/95608)
> (merged Jul 21, 2026), first shipped in `16.3.0-canary.92`. Both tests in
> this repro pass as of `16.3.0-canary.92`/`.93`.

Minimal reproduction (no dependencies beyond `next`/`react`) of a regression in
Next.js 16.3 when a `basePath` is configured.

This is the `basePath` variant of
[nextjs-16-3-bug-repro-redirect](https://github.com/amannn/nextjs-16-3-bug-repro-redirect).
The URL reconciliation fix from
[vercel/next.js#95207](https://github.com/vercel/next.js/pull/95207) resolved
that reproduction (without `basePath`) on canary — but with a `basePath`
configured, the reconciled URL is committed **without the `basePath`**.

## Affected versions

| Next.js            | Result                                          |
| ------------------ | ----------------------------------------------- |
| `16.2.10`          | works ✅ (URL becomes `/base/path`)             |
| `16.3.0-preview.5` | broken ❌ (URL becomes `/`, `basePath` dropped) |
| `16.3.0-canary.78` | broken ❌ (URL becomes `/`, `basePath` dropped) |
| `16.3.0-canary.91` | broken ❌ (URL becomes `/`, `basePath` dropped) |
| `16.3.0-canary.92` | fixed ✅ (via vercel/next.js#95608)             |
| `16.3.0-canary.93` | fixed ✅                                        |

## The bug

`basePath: '/base/path'` is configured in `next.config.ts`. A
[proxy](./proxy.ts) (formerly "middleware") redirects `/a` to `/`, and `/` is
rewritten to the dynamic `/a` page:

```ts
//   /a -> redirect to /
//   /  -> rewrite to /a
```

`app/[slug]/page.tsx` is dynamically rendered and reads its route `params`.

When you navigate to `/base/path/a`:

- **Hard navigation** (typing the URL, reloading, `curl`) is redirected to
  `/base/path` correctly ✅ — the server responds with the correct header:

  ```
  HTTP/1.1 307 Temporary Redirect
  location: /base/path
  ```

- **Client-side navigation** (clicking `<Link href="/a">`) renders the
  redirected content, but commits the URL **`/`** to the address bar — the
  `basePath` is not added back when the router reconciles the redirect. ❌

So after the click you see the correct content under the URL `/`, which is
entirely outside of the configured `basePath` (a reload from there 404s).

## Steps to reproduce

```sh
npm install
npm run build
npm start
```

1. Open http://localhost:3000/base/path/two
2. Click **"Go to /a"**
3. Expected: the URL becomes `/base/path`.
4. Actual (16.3): the URL becomes `/`.

A hard request still redirects correctly:

```sh
curl -so /dev/null -w "%{http_code} -> %{redirect_url}\n" http://localhost:3000/base/path/a
# 307 -> http://localhost:3000/base/path
```

## Automated reproduction

```sh
npm install
npx playwright install chromium
npm test
```

`tests/repro.spec.ts`:

- `hard navigation to /a redirects to /` — passes
- `client-side navigation to /a should redirect to /` — **fails on 16.3**

To verify it works on the previous release, `npm install next@16.2.10` and run
the tests again — both pass.

## Environment

- `next@16.3.0-canary.93`
- `react@19.2.3`, `react-dom@19.2.3`
- App Router, dynamic `[slug]` segment, `basePath: '/base/path'`
