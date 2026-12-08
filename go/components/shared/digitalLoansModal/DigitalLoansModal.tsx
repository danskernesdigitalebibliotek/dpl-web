"use client"

import type { DigitalLoan } from "@danskernesdigitalebibliotek/dpl-service-layer"
import React, { useEffect, useState } from "react"

import { getReadUrlForLoan } from "@/components/pages/workPageLayout/helper"
import { Button } from "@/components/shared/button/Button"
import DigitalExpiryStatusLabel from "@/components/shared/loanCard/DigitalExpiryStatusLabel"
import LoanDetailsContent from "@/components/shared/loanDetailsModal/LoanDetailsContent"
import { useModalFlow } from "@/components/shared/modalFlow/useModalFlow"
import ModalMaterialList from "@/components/shared/modalMaterialList/ModalMaterialList"
import ModalMaterialListItem from "@/components/shared/modalMaterialList/ModalMaterialListItem"
import Player from "@/components/shared/publizonPlayer/PublizonPlayer"
import ResponsiveDialog from "@/components/shared/responsiveDialog/ResponsiveDialog"
import SmartLink from "@/components/shared/smartLink/SmartLink"
import { cyKeys } from "@/cypress/support/constants"
import { WorkTeaserSearchPageFragment } from "@/lib/graphql/generated/fbi/graphql"
import { displayCreators } from "@/lib/helpers/helper.creators"
import { getBiblioDueDate } from "@/lib/helpers/helper.due-status"
import {
  type TSelectedLoan,
  biblioLoanForWork,
  buildSelectedLoan,
  digitalLoanForWork,
  sortWorksBySoonestExpiry,
} from "@/lib/helpers/helper.patron"
import { resolveUrl } from "@/lib/helpers/helper.routes"
import { LoanListResult } from "@/lib/rest/publizon/adapter/generated/model"
import { playLoan } from "@/store/player.store"

// Data props — `open`/`onClose` come from the DynamicModal host.
// TODO(publizon-sunset): remove when the Publizon API is phased out —
// loanData goes, biblioLoans becomes the only loan source, and the in-modal
// player view (selectedLoan.orderId) dies with pubhub's player.
export type TDigitalLoansModalProps = {
  works: WorkTeaserSearchPageFragment[]
  loanData: LoanListResult
  // Loans made through the Biblio adapter, shown alongside the Publizon ones
  // while the two providers coexist.
  biblioLoans?: DigitalLoan[]
  // Opens directly on this loan's details (e.g. from a slider card);
  // there is then no back navigation to the list.
  initialLoan?: TSelectedLoan | null
}

// One dialog with three views: loan list, "Dit lån" details and (for
// audiobooks) the player.
const DigitalLoansModal = ({
  open,
  onClose,
  works,
  loanData,
  biblioLoans,
  initialLoan,
}: TDigitalLoansModalProps & { open: boolean; onClose: () => void }) => {
  const [selectedLoan, setSelectedLoan] = useState<TSelectedLoan | null>(null)
  const flow = useModalFlow<"list" | "detail" | "player">({ initial: "list" })

  // Start from the list — or the requested loan — whenever the modal opens.
  useEffect(() => {
    if (open) {
      setSelectedLoan(initialLoan ?? null)
      flow.reset(initialLoan ? "detail" : "list")
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Soonest-expiring loans first; works without a matching loan go last.
  const sortedWorks = sortWorksBySoonestExpiry(works, loanData, biblioLoans)

  const goBack = () => {
    const target = flow.back()
    if (target === "list") {
      setSelectedLoan(null)
    }
  }

  const titleText =
    flow.view === "player"
      ? `Lyt til ${selectedLoan?.label ?? ""}`
      : flow.view === "detail"
        ? "Dit lån"
        : `Digitale lån (${sortedWorks.length})`

  return (
    <ResponsiveDialog
      open={open}
      onClose={onClose}
      onBack={flow.canGoBack ? goBack : undefined}
      viewDirection={flow.direction}
      title={flow.animatedTitle(titleText)}>
      {flow.renderBody(
        flow.view === "player" && selectedLoan?.orderId ? (
          <div>
            <Player type="loan" orderId={selectedLoan.orderId} />
          </div>
        ) : flow.view === "detail" && selectedLoan ? (
          <LoanDetailsContent
            loan={{ dueDate: selectedLoan.dueDate, loanDate: selectedLoan.loanDate }}
            manifestation={selectedLoan.manifestation}
            title={selectedLoan.title}
            creators={selectedLoan.creators}
            dueDateLabel="Udløber"
            blueTitle
            href={resolveUrl({
              routeParams: { work: "work", wid: selectedLoan.workId },
              queryParams: {
                type: selectedLoan.manifestation.materialTypes[0].materialTypeSpecific.code,
              },
            })}
            status={<DigitalExpiryStatusLabel dueDate={selectedLoan.dueDate} />}
          />
        ) : (
          <ModalMaterialList dataCy={cyKeys["digital-loans-modal"]}>
            {sortedWorks.map(work => {
              const manifestation = work.manifestations.all[0]
              const loan = digitalLoanForWork(work, loanData)
              const biblioLoan = biblioLoanForWork(work, biblioLoans)
              const expiry =
                loan?.loanExpireDateUtc ?? (biblioLoan && getBiblioDueDate(biblioLoan.endDate))
              const creators = displayCreators(work.creators, 1)
              const title = work.titles.full[0]

              return (
                <ModalMaterialListItem
                  key={manifestation.pid}
                  manifestation={manifestation}
                  title={title}
                  creators={creators}
                  blueTitle
                  onSelect={() => {
                    const selection = buildSelectedLoan(work, loanData, biblioLoans)
                    if (!selection) return
                    setSelectedLoan(selection)
                    flow.goTo("detail")
                  }}
                  status={<DigitalExpiryStatusLabel dueDate={expiry} />}
                />
              )
            })}
          </ModalMaterialList>
        )
      )}

      {flow.view === "detail" && (selectedLoan?.orderId || selectedLoan?.loanId) && (
        <ResponsiveDialog.Actions>
          {selectedLoan.category === "ebook" ? (
            <Button
              theme="primary"
              size="lg"
              ariaLabel={`Læs ${selectedLoan.label}`}
              data-cy={cyKeys["read-loan-button"]}
              asChild>
              <SmartLink href={getReadUrlForLoan(selectedLoan.workId, selectedLoan)} reload>
                Læs {selectedLoan.label}
              </SmartLink>
            </Button>
          ) : selectedLoan.category === "audio" ? (
            <Button
              theme="primary"
              size="lg"
              ariaLabel={`Lyt til ${selectedLoan.label}`}
              data-cy={cyKeys["listen-loan-button"]}
              onClick={() => {
                // A Biblio loan plays in the global player bar, which
                // survives navigation - the modal's embedded player view is
                // Publizon only.
                if (selectedLoan.loanId) {
                  playLoan(selectedLoan.loanId)
                  onClose()
                } else {
                  flow.goTo("player")
                }
              }}>
              Lyt til {selectedLoan.label}
            </Button>
          ) : null}
        </ResponsiveDialog.Actions>
      )}
    </ResponsiveDialog>
  )
}

export default DigitalLoansModal
