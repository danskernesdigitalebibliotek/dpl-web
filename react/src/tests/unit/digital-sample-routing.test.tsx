import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import ReaderEntry from "../../apps/reader/Reader.entry";
import PlayerEntry from "../../apps/player/Player.entry";
import useBiblioAdapter from "../../core/utils/useBiblioAdapter";
import { isAnonymous } from "../../core/utils/helpers/user";
import digitalSessionArgs from "../../core/storybook/digitalSessionArgs";

/**
 * The reader and player pages' routing for samples. An identifier link with
 * no loan behind it is a sample: with the adapter flag on it goes through
 * WeDoBooks and Publizon is never asked to stand in; only flag-off libraries
 * keep Publizon's sample. Sampling takes no session, so the routing does not
 * turn an anonymous visitor away. Both pages open the same component: the
 * excerpt itself says whether it reads or plays, so neither page has to be
 * the right one.
 */

// What the page routes to is the decision under test, so every destination is
// reduced to a marker.
vi.mock("../../components/reader-player/PublizonReader", () => ({
  default: () => <div data-testid="publizon-reader" />
}));
vi.mock("../../components/reader-player/DigitalReaderPlayer", () => ({
  default: () => <div data-testid="biblio-loan" />
}));
vi.mock("../../components/reader-player/DigitalSample", () => ({
  default: () => <div data-testid="biblio-sample" />
}));

// The entry's HOCs dispatch mount data into Redux; the routing needs none of
// it, so they are reduced to identity wrappers.
vi.mock("../../core/utils/config", () => ({
  withConfig: (component: unknown) => component
}));
vi.mock("../../core/utils/url", () => ({
  withUrls: (component: unknown) => component
}));
vi.mock("../../core/utils/text", () => ({
  withText: (component: unknown) => component
}));

vi.mock("../../core/utils/useBiblioAdapter", () => ({
  default: vi.fn()
}));
vi.mock("../../core/utils/helpers/user", () => ({ isAnonymous: vi.fn() }));

// Required by the entries' types; the routing under test never reads them.
/* eslint-disable react/jsx-props-no-spreading */
const texts = digitalSessionArgs;

describe("Reader page sample routing", () => {
  beforeEach(() => {
    cleanup();
    vi.mocked(useBiblioAdapter).mockReturnValue(true);
    vi.mocked(isAnonymous).mockReturnValue(false);
  });

  it("Samples through WeDoBooks", () => {
    const { queryByTestId } = render(
      <ReaderEntry {...texts} identifier="9788711623497" />
    );

    expect(queryByTestId("biblio-sample")).not.toBeNull();
  });

  it("Samples for a visitor who is not signed in", () => {
    // The adapter answers samples for a library token, so an anonymous
    // visitor gets the same reader rather than being turned away - and
    // Publizon is still never asked to stand in while the flag is on.
    vi.mocked(isAnonymous).mockReturnValue(true);

    const { queryByTestId } = render(
      <ReaderEntry {...texts} identifier="9788711623497" />
    );

    expect(queryByTestId("biblio-sample")).not.toBeNull();
    expect(queryByTestId("publizon-reader")).toBeNull();
  });

  it("Keeps Publizon's sample while the flag is off", () => {
    vi.mocked(useBiblioAdapter).mockReturnValue(false);

    const { queryByTestId } = render(
      <ReaderEntry {...texts} identifier="9788711623497" />
    );

    expect(queryByTestId("publizon-reader")).not.toBeNull();
  });

  it("No longer opens a Publizon loan, nor as a sample", () => {
    const { queryByTestId } = render(
      <ReaderEntry {...texts} identifier="9788711623497" orderid="order-1" />
    );

    // Publizon is shut down.
    expect(queryByTestId("publizon-reader")).toBeNull();
    expect(queryByTestId("biblio-sample")).toBeNull();
  });

  it("Opens a Biblio loan in the loan reader, never as a sample", () => {
    const { queryByTestId } = render(
      <ReaderEntry {...texts} loanid="loan-1" />
    );

    expect(queryByTestId("biblio-loan")).not.toBeNull();
  });
});

describe("Player page sample routing", () => {
  beforeEach(() => {
    cleanup();
    vi.mocked(useBiblioAdapter).mockReturnValue(true);
    vi.mocked(isAnonymous).mockReturnValue(false);
  });

  it("Samples through WeDoBooks", () => {
    const { queryByTestId } = render(
      <PlayerEntry {...texts} identifier="9788711823453" />
    );

    expect(queryByTestId("biblio-sample")).not.toBeNull();
  });

  it("Answers nothing while the flag is off - no Publizon fallback exists here", () => {
    // Publizon audiobooks play in a modal, so no link points here while the
    // flag is off; a hand-made one gets an empty page, not a stand-in.
    vi.mocked(useBiblioAdapter).mockReturnValue(false);

    const { container } = render(
      <PlayerEntry {...texts} identifier="9788711823453" />
    );

    expect(container.firstChild).toBeNull();
  });

  it("Opens a Biblio loan as a loan, never as a sample", () => {
    const { queryByTestId } = render(
      <PlayerEntry {...texts} loanid="loan-1" />
    );

    expect(queryByTestId("biblio-loan")).not.toBeNull();
  });
});
