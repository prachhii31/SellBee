"use client";

import { useState } from "react";
import { App, Button, Input, Popconfirm, Space, Table, Tag } from "antd";
import Link from "next/link";
import { useFetch } from "@/hooks/use-fetch";
import { api } from "@/lib/api";
import { downloadCsv } from "@/lib/csv";
import type { AdminUser } from "../admin.service";

export function UsersTable({ type }: { type: "buyer" | "seller" }) {
  const { message } = App.useApp();
  const [q, setQ] = useState("");
  const { data, loading, setData } = useFetch<AdminUser[]>(
    `/api/admin/users?type=${type}&q=${encodeURIComponent(q)}`,
  );

  const patch = async (id: string, changes: Partial<AdminUser>) => {
    try {
      await api.patch(`/api/admin/users/${id}`, changes);
      setData((list) => list.map((u) => (u.id === id ? { ...u, ...changes } : u)));
      message.success("Updated");
    } catch (e) { message.error((e as Error).message); }
  };

  const remove = async (id: string) => {
    try {
      await api.delete(`/api/admin/users/${id}`);
      setData((list) => list.filter((u) => u.id !== id));
      message.success("User deleted");
    } catch (e) { message.error((e as Error).message); }
  };

  const exportCsv = () =>
    downloadCsv(`${type}s.csv`, (data ?? []).map((u) => ({
      Name: u.name,
      Email: u.email,
      Phone: u.phone ?? "",
      ...(type === "seller" && { Ads: u.adsCount }),
      Status: u.isBlocked ? "Blocked" : "Active",
      Joined: new Date(u.createdAt).toLocaleDateString(),
    })));

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{type === "seller" ? "Sellers" : "Buyers"}</h2>
        <Space>
          <Input.Search placeholder="Search name or email" allowClear onSearch={setQ} />
          <Button onClick={exportCsv} disabled={!data?.length}>Export CSV</Button>
        </Space>
      </div>
      <Table<AdminUser>
        rowKey="id"
        loading={loading}
        dataSource={data ?? []}
        scroll={{ x: true }}
        columns={[
          { title: "Name", dataIndex: "name", render: (n, u) => <Link href={`/admin/${type}s/${u.id}`}>{n}</Link> },
          { title: "Email", dataIndex: "email" },
          { title: "Phone", dataIndex: "phone" },
          ...(type === "seller" ? [{ title: "Ads", dataIndex: "adsCount" }] : []),
          { title: "Status", render: (_, u) => (
            <Space>
              {u.role === "admin" && <Tag color="purple">Admin</Tag>}
              {u.isBlocked ? <Tag color="red">Blocked</Tag> : <Tag color="green">Active</Tag>}
            </Space>
          ) },
          { title: "Joined", dataIndex: "createdAt", render: (d) => new Date(d).toLocaleDateString() },
          { title: "Actions", render: (_, u) => (
            <Space wrap>
              <Link href={`/admin/${type}s/${u.id}`}>
                <Button size="small">View</Button>
              </Link>
              <Button size="small" danger={!u.isBlocked} onClick={() => patch(u.id, { isBlocked: !u.isBlocked })}>
                {u.isBlocked ? "Unblock" : "Block"}
              </Button>
              <Button size="small" onClick={() => patch(u.id, { role: u.role === "admin" ? "user" : "admin" })}>
                {u.role === "admin" ? "Remove admin" : "Make admin"}
              </Button>
              <Popconfirm title="Delete this user and all their ads?" onConfirm={() => remove(u.id)}>
                <Button size="small" danger type="primary">Delete</Button>
              </Popconfirm>
            </Space>
          ) },
        ]}
      />
    </>
  );
}
