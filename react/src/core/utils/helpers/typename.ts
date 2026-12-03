/** The member of a GraphQL union that has the given typename. */
export type MemberOf<
  Member extends { __typename: string },
  Typename extends Member["__typename"]
> = Extract<Member, { __typename: Typename }>;

/** The members of a GraphQL union that have the given typename. */
export const filterByTypename = <
  Member extends { __typename: string },
  Typename extends Member["__typename"]
>(
  members: Member[],
  typename: Typename
) =>
  members.filter(
    (member): member is MemberOf<Member, Typename> =>
      member.__typename === typename
  );
