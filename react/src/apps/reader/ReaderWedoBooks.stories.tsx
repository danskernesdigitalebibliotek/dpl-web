import type { Meta, StoryObj } from "@storybook/react-webpack5";
import ReaderEntry from "./Reader.entry";
import serviceUrlArgs, {
  argTypes as serviceUrlArgTypes
} from "../../core/storybook/serviceUrlArgs";
import biblioAdapterArgs, {
  argTypes as biblioAdapterArgTypes
} from "../../core/storybook/biblioAdapterArgs";
import wedobooksArgs, {
  argTypes as wedobooksArgTypes
} from "../../core/storybook/wedobooksArgs";
import digitalSessionArgs, {
  argTypes as digitalSessionArgTypes
} from "../../core/storybook/digitalSessionArgs";

/**
 * The reader page opening a WeDoBooks book.
 *
 * Kept apart from the Publizon stories: the two readers share only the page
 * they mount on, and which one opens is decided from the url parameters.
 *
 * Three things must be in place, and the page renders empty if any is
 * missing - the console says which:
 *
 *  1. The five SDK values, from `STORYBOOK_WEDOBOOKS_*` in the root .env
 *     (`task dev:dotenv:generate`). Storybook reads the environment at
 *     startup, so restart it after regenerating.
 *  2. A signed-in patron, from `STORYBOOK_USER_TOKEN` - for the Loan story
 *     only. Opening a loan is patron-scoped, since the SDK session is minted
 *     for a person; a sample is not, and the Sample story runs without one.
 *  3. A loan id or material id WeDoBooks actually knows.
 */
const meta: Meta<typeof ReaderEntry> = {
  title: "ReaderPlayer / Reader / WeDoBooks",
  component: ReaderEntry,
  argTypes: {
    ...serviceUrlArgTypes,
    ...biblioAdapterArgTypes,
    ...wedobooksArgTypes,
    ...digitalSessionArgTypes,
    identifier: {
      description: "The material to sample, by its WeDoBooks material id.",
      control: { type: "text" }
    },
    loanid: {
      description: "The service layer's key for a loan.",
      control: { type: "text" }
    }
  },
  args: {
    ...serviceUrlArgs,
    ...biblioAdapterArgs,
    ...wedobooksArgs,
    // The flag that makes the service layer the lending provider. Without it
    // this page falls through to Publizon - which is the Publizon stories'
    // subject, not this file's.
    useBiblioAdapterConfig: "1",
    ...digitalSessionArgs
  }
};

export default meta;

type Story = StoryObj<typeof ReaderEntry>;

/** An e-book loan, opened through the service layer. Needs a real loan id. */
export const Loan: Story = {
  args: {
    loanid: ""
  }
};

/**
 * An e-book sample. Needs no session: the adapter hands out the excerpt file
 * itself and the SDK opens it from the url, so a visitor who is not signed in
 * can try the material.
 */
export const Sample: Story = {
  args: {
    identifier: ""
  }
};
