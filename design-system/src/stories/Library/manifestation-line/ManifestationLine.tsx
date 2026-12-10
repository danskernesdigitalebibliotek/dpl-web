import { ReactComponent as VariousIcon } from "../../../../public/icons/collection/Various.svg";

type ManifestationLineProps = {
  year: string;
};

const ManifestationLine = ({ year }: ManifestationLineProps) => (
  <p className="manifestation-line">
    <VariousIcon className="manifestation-line__icon" aria-hidden="true" />
    <span>
      <span className="manifestation-line__label">Udgave:</span>{" "}
      <strong className="manifestation-line__value">{year}</strong>
    </span>
    <button type="button" className="manifestation-line__switch">
      Skift udgave
    </button>
  </p>
);

export default ManifestationLine;
