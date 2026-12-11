# Personal Finance Frontend

The React/Vite client uses the Express API in `../backend`.

## Run locally

Start the backend first by following [`../backend/README.md`](../backend/README.md), then run these commands from this directory:

```sh
npm install
npm run dev
```

The Vite development server proxies `/api` to the local backend. The app opens directly to its single profile, and finance data is saved in MongoDB.

Run `npm run build` to create a production build and `npm run lint` to lint the client.
