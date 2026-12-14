import { useRef, useState } from "react";
import { useIntersection } from "react-use";

export const useItemHasBeenVisible = () => {
  const itemRef = useRef(null);
  // @ts-expect-error: react-use does not yet support React 19, and TS will throw an error until it has been fixed
  const intersection = useIntersection(itemRef, {
    root: null,
    rootMargin: "0%",
    threshold: 0
  });
  const isInViewPort = Boolean(intersection?.isIntersecting);
  const [hasBeenVisible, setHasBeenVisible] = useState<boolean>(false);

  // Remember that the item has been visible once it scrolls out again.
  if (isInViewPort && !hasBeenVisible) {
    setHasBeenVisible(true);
  }

  return { itemRef, hasBeenVisible: isInViewPort || hasBeenVisible };
};
