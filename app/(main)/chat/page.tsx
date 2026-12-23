import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/auth/auth.service";
import { isObjectId } from "@/lib/validation";
import { Chat } from "@/features/chat/chat";

export const metadata = { title: "Chat" };

export default async function ChatPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { ad, buyer, offer, listing } = await searchParams;
  const params = new URLSearchParams();
  if (typeof ad === "string" && isObjectId(ad)) {
    params.set("ad", ad);
    if (typeof buyer === "string" && isObjectId(buyer)) params.set("buyer", buyer);
  }
  const thread = params.toString();
  if (typeof listing === "string" && isObjectId(listing)) params.set("listing", listing);
  if (offer === "1") params.set("offer", "1");
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=" + encodeURIComponent(params.size ? "/chat?" + params : "/chat"));
  return <Chat key={user.id + params.toString()} listing={params.get("listing")} thread={thread} offer={offer === "1"} />;
}
