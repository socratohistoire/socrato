import { BOERS_B_ACTIVITY } from "@/lib/boers-partie-b";
import { SectionBSchemaActivity } from "./premiere-guerre-mondiale-partie-b";

export function BoersPartieB(props: { storageScope?: string; backHref?: string }) {
  return <SectionBSchemaActivity {...props} activity={BOERS_B_ACTIVITY} />;
}
