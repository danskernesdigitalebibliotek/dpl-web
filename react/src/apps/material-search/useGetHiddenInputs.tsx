import { useEffect, useSyncExternalStore } from "react";
import ErrorState from "./Errors/errorState";

interface HiddenInputsResult {
  workIdElement: HTMLInputElement | null;
  materialTypeElement: HTMLInputElement | null;
  errorState: ErrorState;
}

// The inputs belong to the host page, so there is nothing to subscribe to.
// useSyncExternalStore still reads them again after mounting, which picks up
// inputs rendered alongside the app, as in Storybook.
const subscribe = () => () => {};

const workIdSelector = (uniqueIdentifier: string) =>
  `[data-field-input-work-id="${uniqueIdentifier}"]`;
const materialTypeSelector = (uniqueIdentifier: string) =>
  `[data-field-input-material-type-id="${uniqueIdentifier}"]`;

const useGetHiddenInputs = (uniqueIdentifier: string): HiddenInputsResult => {
  const workIdElement = useSyncExternalStore(subscribe, () =>
    document.querySelector<HTMLInputElement>(workIdSelector(uniqueIdentifier))
  );
  const materialTypeElement = useSyncExternalStore(subscribe, () =>
    document.querySelector<HTMLInputElement>(
      materialTypeSelector(uniqueIdentifier)
    )
  );

  useEffect(() => {
    if (!document.querySelector(workIdSelector(uniqueIdentifier))) {
      // eslint-disable-next-line no-console
      console.debug(
        `Could not find input for work ID with unique identifier: ${uniqueIdentifier}`
      );
    }
    if (!document.querySelector(materialTypeSelector(uniqueIdentifier))) {
      // eslint-disable-next-line no-console
      console.debug(
        `Could not find input for material type with unique identifier: ${uniqueIdentifier}`
      );
    }
  }, [uniqueIdentifier]);

  const errorState =
    workIdElement && materialTypeElement
      ? ErrorState.NoError
      : ErrorState.hiddenInputsNotFoundError;

  return { workIdElement, materialTypeElement, errorState };
};

export default useGetHiddenInputs;
