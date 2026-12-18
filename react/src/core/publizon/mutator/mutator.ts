import FetchFailedCriticalError from "../../fetchers/FetchFailedCriticalError";
import { getToken, TOKEN_USER_KEY, TOKEN_LIBRARY_KEY } from "../../token";
import {
  getServiceBaseUrl,
  serviceUrlKeys
} from "../../utils/reduxMiddleware/extractServiceBaseUrls";
import PublizonServiceError from "./PublizonServiceError";

export const mutator = async <ResponseType>(
  url: string,
  options: RequestInit
) => {
  const { headers } = options;

  const token = getToken(TOKEN_USER_KEY) ?? getToken(TOKEN_LIBRARY_KEY);
  const authHeaders = token
    ? ({ Authorization: `Bearer ${token}` } as object)
    : {};

  const baseUrl = getServiceBaseUrl(serviceUrlKeys.publizon);

  const serviceUrl = `${baseUrl}${url}`;

  // TEMPORARY: diagnostic for the PubHub shutdown - remove with the branch.
  // eslint-disable-next-line no-console
  console.warn(
    "[PUBLIZON-CALL] react mutator",
    options.method ?? "GET",
    serviceUrl,
    new Error("call site").stack
  );

  try {
    const response = await fetch(serviceUrl, {
      ...options,
      headers: {
        ...headers,
        ...authHeaders
      }
    });

    // Json decode the response.
    try {
      const responseBody = await response.json();

      if (!response.ok) {
        throw new PublizonServiceError(
          response.status,
          response.statusText,
          responseBody,
          serviceUrl
        );
      }
      return (responseBody as ResponseType) ?? (null as ResponseType);
      // If the response is not JSON, we catch the error and throw a syntax error.
    } catch (e) {
      if (!(e instanceof SyntaxError)) {
        throw e;
      }
    }
    // Errors at this point are critical and should be handled by the error boundary.
  } catch (error: unknown) {
    if (error instanceof PublizonServiceError) {
      throw error;
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    throw new FetchFailedCriticalError(message, serviceUrl);
  }
  // We did not succeed in fetching the data.
  // and we return null to indicate that.
  return null as ResponseType;
};

export default mutator;

export type ErrorType<ErrorData> = ErrorData;

export type BodyType<BodyData> = BodyData;
