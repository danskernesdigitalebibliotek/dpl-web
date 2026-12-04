/**
 * The answer to a question asked of a service, while and after it loads.
 * `failed` also covers a question that was never asked.
 */
export type Loadable<Data> =
  | { status: "loading" }
  | { status: "loaded"; data: Data }
  | { status: "failed" };

/** Turns the result of a query into the answer it stands for. */
export const toLoadable = <Data>({
  data,
  isLoading
}: {
  data: Data | undefined;
  isLoading: boolean;
}): Loadable<Data> => {
  if (data !== undefined) {
    return { status: "loaded", data };
  }

  return isLoading ? { status: "loading" } : { status: "failed" };
};

/** Applies a transformation to an answer that has arrived. */
export const mapLoaded = <Data, Result>(
  loadable: Loadable<Data>,
  transform: (data: Data) => Result
): Loadable<Result> =>
  loadable.status === "loaded"
    ? { status: "loaded", data: transform(loadable.data) }
    : loadable;
