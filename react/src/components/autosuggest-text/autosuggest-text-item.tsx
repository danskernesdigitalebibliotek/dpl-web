import { UseComboboxPropGetters } from "downshift";
import React from "react";
import { useText } from "../../core/utils/text";
import { SuggestionTypeEnum } from "../../core/dbc-gateway/generated/graphql";
import { Suggestion } from "../../core/utils/types/autosuggest";
import { getManifestationLanguageCode } from "../../core/utils/helpers/manifestation-fields";

export interface AutosuggestTextItemProps {
  classes: {
    textSuggestion: string;
  };
  item: Suggestion;
  index: number;
  getItemProps: UseComboboxPropGetters<Suggestion>["getItemProps"];
  dataCy?: string;
}

const AutosuggestTextItem: React.FC<AutosuggestTextItemProps> = ({
  classes,
  item,
  index,
  getItemProps,
  dataCy = "autosuggest-text-item"
}) => {
  const langCode =
    item.work?.manifestations.bestRepresentation &&
    getManifestationLanguageCode([item.work.manifestations.bestRepresentation]);

  const t = useText();
  return (
    <li
      className={classes.textSuggestion}
      // TODO: Explicitly define prop types for better clarity
      // eslint-disable-next-line react/jsx-props-no-spreading
      {...getItemProps({ item, index })}
      data-cy={dataCy}
      lang={langCode}
    >
      <p className="autosuggest__text text-body-medium-regular">
        {item.type === SuggestionTypeEnum.Creator
          ? `${item.term} (${t("stringSuggestionAuthorText")})`
          : null}
        {item.type === SuggestionTypeEnum.Subject
          ? `${item.term} (${t("stringSuggestionTopicText")})`
          : null}
        {item.type === SuggestionTypeEnum.Composit
          ? `${item.work?.titles.main} (${t("stringSuggestionWorkText")})`
          : null}
        {item.type === SuggestionTypeEnum.Title
          ? `${item.term} (${t("stringSuggestionWorkText")})`
          : null}
      </p>
    </li>
  );
};

export default AutosuggestTextItem;
