import { SECOND_INDUSTRIALIZATION_B_ACTIVITY } from "@/lib/deuxieme-industrialisation-partie-b";
import { SectionBSchemaActivity } from "./premiere-guerre-mondiale-partie-b";

export function DeuxiemeIndustrialisationPartieB(props: { storageScope?: string; backHref?: string }) {
  return <SectionBSchemaActivity {...props} activity={SECOND_INDUSTRIALIZATION_B_ACTIVITY} />;
}
