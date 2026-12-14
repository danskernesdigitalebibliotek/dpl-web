import React from "react";
import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import RetrieverModal from "../../components/material/retriever/RetrieverModal";
import {
  type WorkRecord,
  useRetrieverArticle
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { Pid } from "../../core/utils/types/ids";

/**
 * A modal is rendered for every edition of a work, and the article body is one
 * request per edition. Fetching them all up front spends a full article
 * download on every edition the reader never opens.
 */

const PID = "870971-avis:47696135";
const MODAL_ID = `retriever-modal-${PID}`;

let openModalIds: string[] = [];

// The modal chrome is not what is under test here - only the question of
// whether the article is asked for.
vi.mock("../../core/utils/modal", () => ({
  default: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  useIsModalOpen: (modalId: string) => openModalIds.includes(modalId)
}));

vi.mock("@danskernesdigitalebibliotek/dpl-service-layer-v2", () => ({
  useRetrieverArticle: vi.fn(),
  useIsResident: () => ({ data: true, isLoading: false })
}));

vi.mock("../../core/utils/config", () => ({
  useConfig: () => () => "710100"
}));

vi.mock("../../core/utils/text", () => ({
  useText: () => (key: string) => key
}));

const record = {
  pid: PID as Pid,
  displayTitle: "Professor: Hvis vi skal redde klimaet",
  creators: []
} as unknown as WorkRecord;

const renderModal = () =>
  render(
    <RetrieverModal
      record={record}
      retrieverId="03500720200125gUJ80JzxQGmYeVHrNsfmA"
    />
  );

const askedForTheArticle = () => {
  const calls = vi.mocked(useRetrieverArticle).mock.calls;
  const [, options] = calls[calls.length - 1];
  return (options as { enabled: boolean }).enabled;
};

describe("RetrieverModal article fetching", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRetrieverArticle).mockReturnValue({
      data: undefined,
      error: null,
      isLoading: false
    } as unknown as ReturnType<typeof useRetrieverArticle>);
  });

  it("leaves the article alone while the modal is closed", () => {
    openModalIds = [];
    renderModal();
    expect(askedForTheArticle()).toBe(false);
  });

  it("asks for the article once the modal is open", () => {
    openModalIds = [MODAL_ID];
    renderModal();
    expect(askedForTheArticle()).toBe(true);
  });

  it("ignores another edition's open modal", () => {
    openModalIds = ["retriever-modal-870971-avis:48356117"];
    renderModal();
    expect(askedForTheArticle()).toBe(false);
  });
});
