import { SECONDARY_FOUR_PERIODS } from "@/lib/pedagogical-reference/secondary-four";
import type { SecondaryFourPeriodId } from "@/lib/pedagogical-reference/types";

type PeriodPickerProps = {
  availableLabel: (id: SecondaryFourPeriodId) => string | null;
  onSelect: (id: SecondaryFourPeriodId) => void;
};

export function HistoricalPeriodPicker({ availableLabel, onSelect }: PeriodPickerProps) {
  return <div className="ind-choices ind-periods">
    {SECONDARY_FOUR_PERIODS.map(period => {
      const label = availableLabel(period.id);
      return <button type="button" key={period.id} disabled={!label} onClick={() => onSelect(period.id)}>
        <span>{period.officialPeriodLabel.replace("-", "–")}</span>
        <strong>{period.officialSocialReality}</strong>
        <small>{label ?? "À venir"}{label && <span aria-hidden>→</span>}</small>
      </button>;
    })}
  </div>;
}
