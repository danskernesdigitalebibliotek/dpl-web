import React from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ServiceLayerProvider } from "@danskernesdigitalebibliotek/dpl-service-layer";
import { ServiceLayerProvider as ServiceLayerV2Provider } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { store, persistor } from "../core/store";
import FetcherHttpError from "../core/fetchers/FetcherHttpError";
import FetcherError from "../core/fetchers/FetcherError";
import FetcherCriticalHttpError from "../core/fetchers/FetcherCriticalHttpError";
import getServiceLayerConfig from "../core/serviceLayerConfig";

const queryErrorHandler = (error: unknown) => {
  // If we get an error that controls the error boundary make sure it does just that.
  if (
    error instanceof FetcherHttpError ||
    error instanceof FetcherCriticalHttpError ||
    error instanceof FetcherError
  ) {
    return error.useErrorBoundary;
  }

  // Default is showing the error boundary for all other errors.
  return true;
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // We need to have some sort of client caching strategy.
      // This is for temporarily testing.
      // In this case cache needs be updated after 2 minutes:
      staleTime: 1000 * 120,
      throwOnError: queryErrorHandler
    },
    mutations: {
      throwOnError: queryErrorHandler
    }
  }
});

interface StoreProps {
  children: React.ReactNode;
}

function Store({ children }: StoreProps) {
  // Resolved once: a new object on every render is a new context value, which
  // re-renders everything below it. The resolvers inside read the base urls
  // and tokens when a request is made, so nothing is captured too early.
  const serviceLayerConfig = React.useMemo(() => getServiceLayerConfig(), []);

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <PersistGate persistor={persistor}>
          <ServiceLayerProvider config={serviceLayerConfig}>
            <ServiceLayerV2Provider config={serviceLayerConfig}>
              {children}
            </ServiceLayerV2Provider>
          </ServiceLayerProvider>
        </PersistGate>
      </QueryClientProvider>
    </Provider>
  );
}

export default Store;
