// JS twin of identity.dev.ts so Turbopack can resolve `./identity.dev.js` from identity.ts.
// Edit the .ts file when changing the simulated viewer; keep this export in sync.

/** @type {import('./identity.ts').DevViewer | null} */
export const DEV_VIEWER = {
  sub: "user:dev",
  email: "dev@example.com",
  name: "Dev Viewer",
  teamId: 1,
  teamRole: "admin",
};
