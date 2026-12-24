import { Roboto } from "next/font/google";
import "./global.css";

const roboto = Roboto({ subsets: ["latin"] });

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className={roboto.className}>
    {children}
  </body></html>;
}
