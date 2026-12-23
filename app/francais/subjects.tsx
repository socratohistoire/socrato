"use client";
export function Subjects({
  value,
  change,
}: {
  value: string[];
  change: (value: string[]) => void;
}) {
  return (
    <fieldset className="fr-subjects">
      <legend>Quelles matières enseignez-vous ?</legend>
      <small>Vous pouvez en choisir plusieurs.</small>
      <div>
        {["histoire", "francais"].map((s, i) => (
          <label key={s}>
            <input
              type="checkbox"
              checked={value.includes(s)}
              onChange={(e) =>
                change(
                  e.target.checked
                    ? [...value, s]
                    : value.filter((x) => x !== s),
                )
              }
            />
            {i ? "Français" : "Histoire"}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
