import Image from "next/image";
import Link from "next/link";
import { APP_NAME } from "@/config/constants";

// SellBee wordmark (682x190, transparent background).
export function BeezoLogo({ stacked = false }: { stacked?: boolean }) {
  const height = stacked ? 56 : 36;
  return (
    <Link href="/" aria-label={APP_NAME + " home"} className="flex shrink-0 items-center">
      <Image
        src="/sellbee-logo.png"
        alt=""
        width={682}
        height={190}
        priority
        style={{ height, width: "auto" }}
      />
    </Link>
  );
}
