import { specifications } from "@/config/category-fields";
import Link from "next/link";
import { ShareButton } from "@/components/ui/share-button";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Alert, Breadcrumb, Card, Descriptions, Skeleton, Tag } from "antd";
import { CalendarOutlined, EnvironmentOutlined, PhoneOutlined } from "@/components/ui/icons";
import { PageContainer } from "@/components/ui/page-container";
import { UserAvatar } from "@/components/ui/user-avatar";
import { AdGallery } from "@/features/ads/components/ad-gallery";
import { getAdById } from "@/features/ads/ads.service";
import { isExpired } from "@/features/ads/ads.utils";
import { getSessionUserId } from "@/lib/session";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import { formatPrice, timeAgo } from "@/lib/utils";
import { ViewsCount } from "@/features/ads/components/ad-stats";
import { InterestButton } from "@/features/interest/components/interest-button";

export default function AdPage({ params }: PageProps<"/ads/[id]">) {
  return (
    <PageContainer className="max-w-7xl!">
      <Suspense fallback={<Skeleton active paragraph={{ rows: 12 }} />}>
        <AdDetails params={params} />
      </Suspense>
    </PageContainer>
  );
}

async function AdDetails({ params }: { params: PageProps<"/ads/[id]">["params"] }) {
  const { id } = await params;
  const [ad, viewerId] = await Promise.all([getAdById(id), getSessionUserId()]);
  if (!ad) notFound();

  // Expired ads are hidden from everyone except their seller.
  const isOwner = viewerId === ad.seller._id;
  const expired = isExpired(ad.expiresAt);
  if (expired && !isOwner) notFound();

  return (
    <>
      <Breadcrumb
        className="mb-4"
      items={[
        { title: <Link href="/">Home</Link> },
        ...(ad.category.parent
          ? [{ title: <Link href={`/search?category=${ad.category.parent.slug}`}>{ad.category.parent.name}</Link> }]
        : []),
        { title: <Link href={`/search?category=${ad.category.slug}`}>{ad.category.name}</Link> },
        { title: ad.title },
    ]}
      />

      {expired && (
        <Alert
          className="mb-4"
          type="warning"
          showIcon
          title="This ad has expired and is hidden from buyers"
          description={<Link href="/my-ads">Renew it from My ads to put it back online for 30 more days.</Link>}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <AdGallery images={ad.images} title={ad.title} />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <div className="flex max-[300px]:flex-col items-start justify-between gap-2">
              <h1 className="text-4xl tracking-tight text-brand-dark">{formatPrice(ad.price)}{ad.category.slug.startsWith("jobs-") && <small className="text-sm"> / month</small>}</h1>
              <div className="flex items-center gap-2">
               <ShareButton
                 iconOnly
                 path={`/ads/${ad._id}`}
                 title={ad.title}
                 text={`${formatPrice(ad.price)} on SellBee`}
               />
               <WishlistButton adId={ad._id} />
              </div>
            </div>
            <p className="mt-1 text-lg text-gray-700">{ad.title}</p>
            {ad.status === "sold" && <Tag color="red" className="mt-2">This item has been sold</Tag>}
            <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm text-gray-500">
              <span>
                <EnvironmentOutlined /> {ad.location.city}, {ad.location.state}
              </span>
              <span>
                <CalendarOutlined /> {timeAgo(ad.createdAt)}
              </span>
              <ViewsCount adId={ad._id} initial={ad.views} />
            </div>
          </Card>

          <Card title="Details">
            <Descriptions column={1}>
              <Descriptions.Item label="Category">
                {ad.category.parent ? `${ad.category.parent.name} › ` : ""}
                {ad.category.name}
              </Descriptions.Item>
              <Descriptions.Item label="Condition">
                <Tag color={ad.condition === "new" ? "green" : "blue"}>{ad.condition.toUpperCase()}</Tag>
              </Descriptions.Item>
              {specifications(ad.category.slug, ad.attributes).map(({ key, label, text }) => (
                <Descriptions.Item key={key} label={label}>
                  <span className="[overflow-wrap:anywhere]">{text}</span>
                </Descriptions.Item>
              ))}
            </Descriptions>
            <h3 className="mb-2 mt-4 font-semibold">Description</h3>
            <p className="whitespace-pre-line [overflow-wrap:anywhere] text-gray-700">{ad.description}</p>
          </Card>
          <Card id="seller" className="scroll-mt-56" title="Seller">
            <Link href={`/users/${ad.seller._id}`} className="group flex max-[300px]:flex-col items-center gap-3 text-inherit!">
              <UserAvatar size={56} name={ad.seller.name} src={ad.seller.avatar} />
              <div>
                <p className="text-lg font-semibold group-hover:underline">{ad.seller.name}</p>
                <p className="text-sm text-gray-500">Member since {new Date(ad.seller.createdAt).getFullYear()}</p>
                <p className="text-sm font-semibold text-brand-dark">View all ads →</p>
              </div>
            </Link>
            {ad.showPhoneNumber && ad.seller.phone && (
              <a
                href={`tel:${ad.seller.phone}`}
                className="mt-4 flex items-center justify-center gap-2 rounded-full border-2 border-brand py-2 font-semibold text-brand"
              >
                <PhoneOutlined /> {ad.seller.phone}
              </a>
            )}
            {isOwner && <Link href={"/chat?listing=" + ad._id} className="mt-4 block rounded-full bg-brand-dark p-3 text-center text-white!">Buyer chats</Link>}
            {!isOwner && ad.status === "active" && !expired && (
              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 max-[300px]:grid-cols-1 gap-2 text-center text-sm font-semibold">
                  <Link href={"/chat?ad=" + ad._id} className="rounded-full bg-brand-dark px-2 py-3 text-white! hover:bg-blue-900">Chat with seller</Link>
                  <Link href={"/chat?ad=" + ad._id + "&offer=1"} className="rounded-full border border-brand-dark px-2 py-3 text-brand-dark hover:bg-brand-light">Make offer</Link>
                </div>
                <InterestButton adId={ad._id} />
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  );

}

