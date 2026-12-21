import { Card, Statistic } from "antd";

export type StatItem = { title: string; value: number };

export function StatGrid({ items }: { items: StatItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {items.map((i) => (
        <Card key={i.title} size="small">
          <Statistic title={i.title} value={i.value} />
        </Card>
      ))}
    </div>
  );
}