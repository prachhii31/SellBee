import { Activity, RefreshMembers } from "./activity-cells";
import { Logo } from "./logo";
import { Sidebar } from "./sidebar";
import Link from "next/link";
import { SearchOutlined, AuditOutlined, DeleteOutlined, AppstoreOutlined, ShopOutlined, TeamOutlined, StopOutlined, ShoppingOutlined, ArrowLeftOutlined, ArrowRightOutlined } from "./icons";
import { StaffTools } from "./staff-tools";
import { staffInfo } from "./staff";
import { formatPrice } from "@/lib/utils";
import { requireAdmin } from "./access";
import { Control } from "./control";
import { directory, overview } from "./data";
import s from "./admin.module.css";

export const metadata = { title: "Admin dashboard", robots: { index: false } };
const nav = { Overview: AppstoreOutlined, Members: TeamOutlined, Buyers: ShoppingOutlined, Sellers: ShopOutlined, Requests: AuditOutlined, Blocked: StopOutlined, Deleted: DeleteOutlined };
type Tab = keyof typeof nav;

export default async function Admin({ searchParams }: { searchParams: Promise<Record<string, string | string[]>> }) {
  await requireAdmin();
  const market = process.env.MARKETPLACE_URL ?? "http://localhost:3000";
  const params = await searchParams;
  const tab = typeof params.tab === "string" && Object.hasOwn(nav, params.tab) ? params.tab as Tab : "Overview";
  const home = tab === "Overview";
  const days = params.days === "30" ? 30 : 7;
  const q = !home && typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const page = !home && typeof params.page === "string" && /^\d{1,7}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1;
  const [[result], stats, staff] = await Promise.all([directory(tab, q, (page - 1) * 10), home ? overview(days) : null, staffInfo()]);
  const totals = result.totals[0];
  const matches = result.matches[0]?.count ?? 0;
  const url = (page: number) => ({ pathname: "/", query: { tab, q, page } });
  return <div className={s.shell}>
    <header className={s.toolbar}>
      <Link href="/" aria-label="SellBee overview"><Logo/></Link>
      <form role="search" key={tab + q}>
        <input type="hidden" name="tab" value={home ? "Members" : tab}/>
        <button aria-label="Search"><SearchOutlined/></button>
        <input type="search" name="q" defaultValue={q} maxLength={80}
          placeholder={home ? "Search members by name or email" : "Search " + tab.toLowerCase() + " by name or email"}
          aria-label="Name or email"/>
      </form>
      <StaffTools info={staff}/>
    </header>
    <Sidebar key={tab}>
      <Link href={market}>Marketplace <ArrowRightOutlined/></Link>
      <nav>{Object.entries(nav).map(([label, Icon]) =>
        <Link key={label} href={{ pathname: "/", query: { tab: label } }} aria-current={tab === label ? "page" : undefined}><Icon/>{label}</Link>
      )}</nav>

    </Sidebar>
    <main>
      <header><h1>{home ? "Marketplace overview" : tab}</h1></header>
      {stats && <>
        <div><h2 className={s.quick}>Quick access</h2><div className={s.cards}>
          {(["Members", "Buyers", "Sellers", "Requests"] as const).map((label, i) => {
            const Icon = nav[label];
            return <Link href={"/?tab=" + label} key={label}><Icon/><div>{label}<strong>{[totals?.members, totals?.buyers, totals?.sellers, staff.count][i] ?? 0}</strong></div></Link>;
          })}
        </div></div>
        <Charts stats={stats} days={days}/>
        <section>
          <h2>Most viewed listings</h2>
          <div className={s.scroll}><table><thead><tr>{["Listing","City","Asking price","Views","Status"].map(t => <th key={t}>{t}</th>)}</tr></thead>
          <tbody>{stats.top.map(ad => <tr key={String(ad._id)}>
            <td><Link href={market + "/ads/" + ad._id}>{ad.title}</Link></td><td>{ad.location?.city ?? "\u2014"}</td>
            <td>{formatPrice(ad.price)}</td><td>{ad.views}</td><td><span>{ad.status === "sold" ? "Sold" : ad.expiresAt > stats.now ? "Live" : "Expired"}</span></td>
          </tr>)}</tbody></table></div>
          {!stats.top.length && <p>No listings yet.</p>}
        </section>
      </>}
      <section>
        <header><h2>{home ? "Newest members" : matches + " results"}</h2>
          <div className={s.memberTools}><RefreshMembers/>
          {home ? <Link href="/?tab=Members">View all <ArrowRightOutlined aria-hidden="true" /></Link> :
            q ? <Link href={"/?tab=" + tab}>Clear search</Link> : null}</div>
        </header>
        <p>Buyers have a chat as a buyer, a saved ad or active interest. Sellers include applicants and members with listings. Members can be both.</p>
        <div className={s.scroll}><table>
          <thead><tr>{["Member","Saved","Interests","Chat messages","Listings","Access","Selling","Actions"].map(t => <th key={t}>{t}</th>)}</tr></thead>
          <tbody>{result.rows.map(row => {
            const id = String(row._id);
            return <tr key={id}><td><Link href={market + "/users/" + id}>{row.name}</Link><div>{row.email || "No email"}</div></td>
              <Activity id={id} name={row.name} market={market} counts={{ Saved: row.saves, Interests: row.interests, "Chat messages": row.chats, Listings: row.ads }}/>
              <td><span className={row.isBlocked ? s.blocked : ""}>{tab === "Deleted" ? "Deleted" : row.isBlocked ? "Blocked" : "Active"}</span></td>
              <td><span className={s.selling} data-status={row.sellerAccess}>{!row.sellerAccess || row.sellerAccess === "none" ? "Not requested" : row.sellerAccess}</span></td>
              <td><Control buyer={!!row.eliteBuyer} seller={row.eliteSeller ?? !!(row.eliteSellerUntil && row.eliteSellerUntil > new Date())} email={row.email} phone={row.phone ?? ""} access={row.sellerAccess ?? "none"} deleted={tab === "Deleted"} id={id} name={row.name} blocked={!!row.isBlocked}/></td></tr>;
          })}</tbody>
        </table></div>
        {!result.rows.length && <p>No matching accounts.</p>}
        {!home && <footer>

          {page > 1 && <Link href={url(page-1)}><ArrowLeftOutlined aria-hidden="true" /> Previous</Link>}
          Page {page}
          {matches > page*10 && <Link href={url(page+1)}>Next <ArrowRightOutlined aria-hidden="true" /></Link>}
        </footer>}
      </section>
    </main>
  </div>;
}

function Charts({ stats, days }: { stats: Awaited<ReturnType<typeof overview>>; days: number }) {
  const { series, live, sold, total } = stats;
  const max = Math.max(2, ...series.flatMap(d => [d.ads, d.messages]));
  const scale = Math.ceil(max/2)*2;
  const x = (i: number) => 36 + i*460/(days-1);
  const y = (value: number) => 155 - value*135/scale;
  const livePct = total ? live*100/total : 0;
  const soldPct = total ? sold*100/total : 0;
  return <div className={s.charts}>
    <section>
      <header><h2>Daily activity</h2><div>{[7,30].map(n => <Link key={n} aria-current={days===n} href={"/?days="+n}>{n} days</Link>)}</div></header>
      <p className={s.legend}><b>Listings</b><strong>Messages</strong><span>IST</span></p>
      <svg viewBox="0 0 520 185" role="img" aria-label="Daily new listings and chat messages">
        {[0,scale/2,scale].map(v => <g key={v}><text y={y(v)+4}>{v}</text><path d={"M36 "+y(v)+"H496"} stroke="#e5eaf4"/></g>)}
        {(["ads","messages"] as const).map(key => {
          const points = series.map((d,i) => x(i)+","+y(d[key])).join(" ");
          return <g key={key} color={key==="ads" ? "#0b4aa2" : "#ff765f"}>
            <polygon points={"36,155 "+points+" 496,155"} fill="currentColor" opacity=".07"/>
            <polyline points={points} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/>
          </g>;
        })}
        {series.map((d,i) => <g key={i}>
          {(days===7 || i%6===0 || i===29) && <text x={x(i)} y="180" textAnchor="middle">{d.label}</text>}
          <rect x={x(i)-230/(days-1)} width={460/(days-1)} height="160" fill="transparent"><title>{d.label+" \u00b7 "+d.ads+" listings \u00b7 "+d.messages+" messages"}</title></rect>
        </g>)}
      </svg>
    </section>
    <section><h2>Listing status</h2>
      <div className={s.ring} style={{ background: "conic-gradient(#0b4aa2 "+livePct+"%, #ff765f 0 "+(livePct+soldPct)+"%, #dce3f7 0)" }}><b>{total}</b></div>
      <footer><b>Live {live}</b><strong>Sold {sold}</strong>Expired {total-live-sold}</footer>
    </section>
  </div>;
}

