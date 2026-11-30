import { getCartId } from "@shopify/hydrogen";
import { disableRoute } from "eve/channels";
import { type AuthFn, localDev, none } from "eve/channels/auth";
import { eveChannel } from "eve/channels/eve";

import { shopConfig } from "../../lib/config";

const anonymous = none<Request>();

const browserAuth: AuthFn<Request> = async (request) => anonymous(request);

export default shopConfig.agent.isEnabled
  ? eveChannel({
      auth: [localDev(), browserAuth],
      onMessage({ eve }) {
        const caller = eve.caller;
        if (!caller) return { auth: null };
        const cartId = getCartId({ cookie: eve.request.headers.get("cookie") ?? undefined });
        return {
          auth: { ...caller, attributes: { ...caller.attributes, ...(cartId ? { cartId } : {}) } },
        };
      },
      turnPolicy: "queue",
      uploadPolicy: "disabled",
    })
  : disableRoute();
