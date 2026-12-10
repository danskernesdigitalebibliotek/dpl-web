import { Operations } from "../../src/core/dbc-gateway/types";
import { CyHttpMessages } from "../support/types/net-stubbing";

// service-layer-v2 asks for a work as workById, the app as getMaterial (the
// library's catalogue, /next/) or getMaterialGlobally (the national one,
// /next-present/). Both read the same work, so a test that mocks the app's
// query answers v2's too.
const appQueryForWorkById = (req: CyHttpMessages.IncomingHttpRequest) =>
  req.url.includes("/next-present/") ? "getMaterialGlobally" : "getMaterial";

// Utility to match GraphQL mutation based on the operation name
export const hasOperationName = (
  req: CyHttpMessages.IncomingHttpRequest,
  operationName: Operations
) => {
  const pattern = /(query|mutation) (\w+)[(]*/g;
  const matches = pattern.exec(req.body.query);
  if (matches?.[2] === "workById") {
    return (
      operationName === "workById" || operationName === appQueryForWorkById(req)
    );
  }
  return matches && operationName === matches[2];
};
