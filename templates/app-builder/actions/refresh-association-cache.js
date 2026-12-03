/** Hourly backstop action (template). Wire deps to the real libs after inspecting installed versions. */
import { createAssociationGuard } from "../lib/association.js";
import { createLogger } from "../lib/logger.js";
import { jsonError, serverError } from "../lib/errors.js";

const logger = createLogger("refresh-association-cache");

export async function main(params, deps = {}) {
  try {
    const guard = createAssociationGuard({
      getFiles: deps.getFiles ?? (async () => (await import("@adobe/aio-lib-files")).default.init()),
      initState: deps.initState ?? (async (o) => (await import("@adobe/aio-lib-state")).default.init(o)),
      getCommerceInstance: deps.getCommerceInstance ?? (async () => (await import("@adobe/aio-commerce-lib-app")).getCommerceInstance()),
      logger,
    });
    const cleared = await guard.purgeStaleCache();
    return { statusCode: 200, body: { cleared } };
  } catch (e) {
    return serverError(logger, "refresh-association-cache failed", e);
  }
}
