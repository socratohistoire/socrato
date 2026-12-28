import { redirect } from "next/navigation";

export default async function LegacyWritingPage({ params }: { params: Promise<{ id: string }> }) {
  redirect("/eleve/francais/" + encodeURIComponent((await params).id));
}
