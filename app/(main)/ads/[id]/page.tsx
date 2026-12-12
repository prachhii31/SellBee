import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumb, Card, Descriptions, Skeleton, Tag } from "antd";
import { CalendarOutlined, EnvironmentOutlined, PhoneOutlined } from "@/components/ui/icons";
import { PageContainer } from "@/components/ui/page-container";
import { UserAvatar } from "@/components/ui/user-avatar";
import { AdGallery } from "@/features/ads/components/ad-gallery";
import { getAdById } from "@/features/ads/ads.service";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import { formatPrice, timeAgo } from "@/lib/utils";
import { AdStatsProvider, CommentsCount, ViewsCount } from "@/features/ads/components/ad-stats";
import { CommentSection } from "@/features/comments/components/comment-section";

export default function AdPage({ params }: PageProps<"/ads/[id]">) {
  return (
    <PageContainer>
      <Suspense fallback={<Skeleton active paragraph={{ rows: 12 }} />}>
        <AdDetails params={params} />
      </Suspense>
    </PageContainer>
  );
}

async function AdDetails({ params }: { params: PageProps<"/ads/[id]">["params"] }) {
  const { id } = await params;
  const ad = await getAdById(id);
  if (!ad) notFound();

  return (
    <AdStatsProvider adId={ad._id} initial={{ views: ad.views, commentsCount: ad.commentsCount ?? 0 }}>
      <Breadcrumb
        className="mb-4"
        items={[
          { title: <Link href="/">Home</Link> },
          { title: <Link href={`/search?category=${ad.category.slug}`}>{ad.category.name}</Link> },
          { title: ad.title },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          <AdGallery images={ad.images} title={ad.title} />
          <Card title="Details">
            <Descriptions column={{ xs: 1, sm: 2 }}>
              <Descriptions.Item label="Category">{ad.category.name}</Descriptions.Item>
              <Descriptions.Item label="Condition">
                <Tag color={ad.condition === "new" ? "green" : "blue"}>{ad.condition.toUpperCase()}</Tag>
              </Descriptions.Item>
            </Descriptions>
            <h3 className="mb-2 mt-4 font-semibold">Description</h3>
            <p className="whitespace-pre-line text-gray-700">{ad.description}</p>
          </Card>
          <CommentSection adId={ad._id} sellerId={ad.seller._id} />
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <div className="flex items-start justify-between gap-2">
              <h1 className="text-3xl font-extrabold">{formatPrice(ad.price)}</h1>
              <WishlistButton adId={ad._id} />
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
              <ViewsCount />
              <CommentsCount />
            </div>
          </Card>

          <Card title="Seller">
            <div className="flex items-center gap-3">
              <UserAvatar size={56} name={ad.seller.name} src={ad.seller.avatar} />
              <div>
                <p className="text-lg font-semibold">{ad.seller.name}</p>
                <p className="text-sm text-gray-500">Member since {new Date(ad.seller.createdAt).getFullYear()}</p>
              </div>
            </div>
            {ad.seller.phone && (
              <a
                href={`tel:${ad.seller.phone}`}
                className="mt-4 flex items-center justify-center gap-2 rounded-lg border-2 border-brand py-2 font-semibold text-brand"
              >
                <PhoneOutlined /> {ad.seller.phone}
              </a>
            )}
          </Card>
        </div>
      </div>
    </AdStatsProvider>
  );
}
