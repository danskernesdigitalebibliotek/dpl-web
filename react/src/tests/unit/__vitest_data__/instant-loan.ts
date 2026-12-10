import { type BranchHoldings } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { AgencyBranch } from "../../../core/fbs/model";

const material = (
  materialGroupName: string,
  available: boolean,
  itemNumber = "000"
) => ({ itemNumber, available, materialGroupName, periodical: null });

const branch = (
  branchId: string,
  title: string,
  materials: BranchHoldings["materials"]
): BranchHoldings => ({
  branchId,
  title,
  department: null,
  location: null,
  sublocation: null,
  logisticsPlacement: [],
  materials
});

const branchHoldings: BranchHoldings[] = [
  branch("DK-775140", "Åby", [
    material("I am supposed to be matched", true),
    material("I am supposed to be matched", false), // But am not available
    material("I am NOT supposed to be matched", false)
  ]),
  branch("DK-775149", "Sabro", [
    material("I am supposed to be matched", true),
    material("I am also supposed to be matched", false),
    material("I am NOT supposed to be matched", false)
  ]),
  branch("DK-775147", "Hasle", [
    material("I am supposed to be matched", true, "5385203006"),
    material("I am also supposed to be matched", true, "5387007409")
  ]),
  branch("DK-775162", "Hjortshøj", [
    material("I am NOT supposed to be matched", false)
  ]),
  branch("DK-775100", "Andeby", [
    material("I am supposed to be matched", true, "5385203006")
  ]),
  branch("DK-775140", "Åby", [material("I am supposed to be matched", true)])
];
const whitelist: AgencyBranch[] = [
  {
    branchId: "DK-775147",
    title: "Hasle"
  },
  {
    branchId: "DK-775149",
    title: "Sabro"
  },
  {
    branchId: "DK-775162",
    title: "Hjortshøj"
  },
  {
    branchId: "DK-775140",
    title: "Åby"
  }
];

export default {
  branchHoldings,
  whitelist
};
