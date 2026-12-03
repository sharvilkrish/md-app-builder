/** Install/uninstall step (template): purge stale association cache. Register in the app's lifecycle config. */
import { main } from "../actions/refresh-association-cache.js";
export default async function run(params = {}) {
  const res = await main(params);
  if (res.statusCode >= 400) throw new Error("association cache refresh failed (non-fatal for install)");
  return res.body;
}
