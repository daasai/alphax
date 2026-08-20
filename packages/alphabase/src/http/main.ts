import { createAlphaBaseServer } from "./server";

const host = process.env.ALPHABASE_HOST ?? "127.0.0.1";
const port = Number(process.env.ALPHABASE_PORT ?? "4310");
const serviceToken = process.env.ALPHABASE_SERVICE_TOKEN ?? "";

createAlphaBaseServer({ serviceToken }).listen(port, host, () => {
  console.info(`AlphaBase service listening on http://${host}:${port}`);
});
