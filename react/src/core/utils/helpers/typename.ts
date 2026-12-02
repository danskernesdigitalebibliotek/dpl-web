/** The members of a GraphQL union that have the given typename. */
export const filterByTypename = <
  Member extends { __typename: string },
  Typename extends Member["__typename"]
>(
  members: Member[],
  typename: Typename
) =>
  members.filter(
    (member): member is Extract<Member, { __typename: Typename }> =>
      member.__typename === typename
  );
