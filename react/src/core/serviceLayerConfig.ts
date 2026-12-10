import { type ServiceLayerConfig } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { getToken, TOKEN_USER_KEY, TOKEN_LIBRARY_KEY } from "./token";
import {
  getServiceBaseUrl,
  serviceUrlKeys
} from "./utils/reduxMiddleware/extractServiceBaseUrls";
import { isAnonymous } from "./utils/helpers/user";
import { store } from "./store";

/**
 * How the service layer reaches our backends from inside a mounted app.
 *
 * Both resolvers are called per request, not once: base urls arrive through
 * the app's data attributes and land in Redux during render, and the tokens
 * are set by the host before mount.
 */
/**
 * ADR-004 has the service layer describe a digital material from the
 * catalogue, so its search has to read the same FBI profile the work page is
 * built from — `queryMap` routes every local `complexSearch` and `getMaterial`
 * to `fbiLocal`. Resolving the service layer's `fbi` to the default profile
 * instead would reintroduce the mismatch the ADR exists to remove.
 */
const serviceLayerUrlKeys = {
  ...serviceUrlKeys,
  fbi: serviceUrlKeys.fbiLocal,
  // FBI's default profile: covers, recommendations and copy requests have
  // always been asked there.
  fbiDefault: serviceUrlKeys.fbi
} as const;

// Not a service base url: the app gets the whole address as a data attribute.
const getUserinfoUrl = () => {
  const url = store.getState().url.data.userinfoUrl;
  if (typeof url !== "string" || !url) {
    throw new Error("The url userinfoUrl is not defined");
  }
  return url;
};

// Typed by v2, whose backends are a superset of v1's, so v1 accepts it too.
const getServiceLayerConfig = (): ServiceLayerConfig => ({
  getBaseUrl: (api) =>
    api === "userinfo"
      ? getUserinfoUrl()
      : getServiceBaseUrl(serviceLayerUrlKeys[api]),
  getAuthHeader: () => {
    const token = getToken(TOKEN_USER_KEY) ?? getToken(TOKEN_LIBRARY_KEY);
    if (!token) {
      throw new Error("Service layer requests require a token.");
    }
    return `Bearer ${token}`;
  },
  isPatronAuthenticated: !isAnonymous(),
  // Per call, like the base urls: the flag reaches Redux with the app's data
  // attributes, after this config is made. Read as useBiblioAdapter reads it.
  getDigitalProvider: () =>
    store.getState().config.data.useBiblioAdapterConfig === "1"
      ? "biblio"
      : "publizon"
});

export default getServiceLayerConfig;
