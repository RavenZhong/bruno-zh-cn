# Bruno OpenCLI Development Target

## Start Bruno in OpenCLI mode

```bash
npm run dev:opencli
```

## Default CDP endpoint

Bruno exposes Chromium DevTools Protocol on:

```text
http://127.0.0.1:9222
```

Override the port if needed:

```bash
BRUNO_CDP_PORT=9333 npm run dev:opencli
```

## Connect from an external OpenCLI project

```bash
OPENCLI_CDP_ENDPOINT=http://127.0.0.1:9222
```

## Notes

- This mode is for development only.
- It uses an isolated Electron user-data directory to avoid colliding with a normal Bruno dev instance.
- The OpenCLI adapter remains in the external OpenCLI project.
