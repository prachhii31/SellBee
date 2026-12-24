import Image from "next/image";
import logo from "../../public/sellbee-logo.png";

export function Logo() {
  return <Image className="brand" src={logo} alt="SellBee" priority unoptimized />;
}
