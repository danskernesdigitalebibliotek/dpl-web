import { useEffect } from "react";
import { getFromUrlHash } from "./helpers/url";

// Global registry to track which hashes have been scrolled to
const scrolledHashes = new Set<string>();

// The dependency prop is given to the hook so that it can scroll based on
// external changes (e.g. scroll when some data on the page loads).
export const useScrollToLocation = (dependencies: Array<unknown>) => {
  const hash = getFromUrlHash();

  useEffect(() => {
    if (hash && !scrolledHashes.has(hash)) {
      const element = document.querySelector(`[data-scroll-target="${hash}"]`);

      if (element) {
        // TODO: Find a better way to do this without using a timeout
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
          scrolledHashes.add(hash);
        }, 300);
      }
    }
    // The array itself is new on every render; its entries are what count.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash, ...dependencies]);
};
