"use client";

import { useState } from "react";
import { App, Button, Input, Popconfirm, Select, Space, Table, Tag } from "antd";
import Link from "next/link";
import { useFetch } from "@/hooks/use-fetch";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { AdminAd } from "../admin.service";

export function AdsTable() {
  const { message } = App.useApp();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string | undefined>();
  const { data, loading, setData } = useFetch<AdminAd[]>(
    `/api/admin/ads?q=${encodeURIComponent(q)}${status ? `&status=${status}` : ""}`,
  );

  const changeStatus = async (id: string, s: "active" | "sold") => {
    try {
      await api.patch(`/api/admin/ads/${id}`, { status: s });
      setData((list) => list.map((a) => (a._id === id ? { ...a, status: s } : a)));
      message.success("Status updated");
    } catch (e) { message.error((e as Error).message); }
  };

  const remove = async (id: string) => {
    try {
      await api.delete(`/api/admin/ads/${id}`);
      setData((list) => list.filter((a) => a._id !== id));
      message.success("Ad deleted");
    } catch (e) { message.error((e as Error).message); }
  };

  return (
    <>
      <Space className="mb-4" wrap>
        <Input.Search placeholder="Search title" allowClear onSearch={setQ} />
        <Select allowClear placeholder="Status" style={{ width: 140 }} onChange={setStatus}
          options={[{ value: "active", label: "Active" }, { value: "sold", label: "Sold" }]} />
      </Space>
      <Table<AdminAd>
        rowKey="_id"
        loading={loading}
        dataSource={data ?? []}
        scroll={{ x: true }}
        columns={[
          { title: "Title", dataIndex: "title", render: (t, a) => <Link href={`/ads/${a._id}`}>{t}</Link> },
          { title: "Price", dataIndex: "price", render: (p) => formatPrice(p) },
          { title: "Category", render: (_, a) => a.category?.name },
          { title: "Seller", render: (_, a) => a.seller ? <Link href={`/users/${a.seller._id}`}>{a.seller.name}</Link> : "—" },
          { title: "Views", dataIndex: "views" },
          { title: "Status", dataIndex: "status", render: (s) => <Tag color={s === "active" ? "green" : "default"}>{s}</Tag> },
          { title: "Posted", dataIndex: "createdAt", render: (d) => new Date(d).toLocaleDateString() },
          { title: "Actions", render: (_, a) => (
            <Space>
              <Button size="small" onClick={() => changeStatus(a._id, a.status === "active" ? "sold" : "active")}>
                {a.status === "active" ? "Mark sold" : "Mark active"}
              </Button>
              <Popconfirm title="Delete this ad?" onConfirm={() => remove(a._id)}>
                <Button size="small" danger type="primary">Delete</Button>
              </Popconfirm>
            </Space>
          ) },
        ]}
      />
    </>
  );
}