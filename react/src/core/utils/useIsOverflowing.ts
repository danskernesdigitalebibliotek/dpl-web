import { RefObject, useEffect, useState } from "react";

/**
 * Whether the element's content is taller than the element, so it scrolls.
 * Follows the element's size and its children's, e.g. when one expands.
 */
export const useIsOverflowing = (ref: RefObject<HTMLElement | null>) => {
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return undefined;
    }

    const observer = new ResizeObserver(() =>
      setIsOverflowing(element.scrollHeight > element.clientHeight)
    );
    observer.observe(element);
    Array.from(element.children).forEach((child) => observer.observe(child));

    return () => observer.disconnect();
  }, [ref]);

  return isOverflowing;
};
