import { WOMEN_B_ACTIVITY } from "@/lib/revendications-femmes-partie-b";
import { SectionBSchemaActivity } from "./premiere-guerre-mondiale-partie-b";
export function RevendicationsFemmesPartieB(props: { storageScope?: string; backHref?: string }) {
  return <SectionBSchemaActivity {...props} activity={WOMEN_B_ACTIVITY} />;
}
