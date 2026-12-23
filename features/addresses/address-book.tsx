"use client";

import { useState } from "react";
import { Alert, Button, Form, Input, Popconfirm, Skeleton } from "antd";
import { EnvironmentOutlined } from "@ant-design/icons";
import { useAction } from "@/hooks/use-action";
import { useFetch } from "@/hooks/use-fetch";
import { api } from "@/lib/api";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { addressSchema, type Address, type AddressBook, type AddressChange } from "./address.schema";

const endpoint = "/api/account/addresses";
const fields = [
  ["street", "House / flat, building and street", "address-line1"],
  ["locality", "Area, locality or village", "address-line2"],
  ["landmark", "Landmark (optional)", "address-line3"],
  ["city", "City or town", "address-level2"],
  ["district", "District (optional)", "address-level3"],
  ["state", "State or union territory", "address-level1"],
  ["pin", "PIN code", "postal-code"],
] as const;

function AddressEntry({ role, address, update }: {
  role: AddressChange["role"];
  address?: Address;
  update: (change: AddressChange) => void;
}) {
  const [editing, setEditing] = useState(false);
  const label = role === "buyer" ? "Buyer address" : "Seller address";
  const save = useAction((value: Address | null) =>
    api.patch<AddressChange>(endpoint, { role, address: value }), {
    success: result => label + (result.address ? " saved" : " removed"),
    onSuccess: result => { update(result); setEditing(false); },
  });

  return (
    <section id={role + "-address"} className="scroll-mt-32 rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-blue-950"><EnvironmentOutlined /> {label}</h3>
        {!editing && <Button disabled={save.pending} onClick={() => setEditing(true)}>
          {address ? "Edit" : "Add"} {role} address
        </Button>}
      </div>
      {editing ? (
        <Form<Address> name={role + "-address-form"} layout="vertical" initialValues={address}
          disabled={save.pending} requiredMark={false} className="mt-4!" onFinish={save.run}>
          {fields.map(([key, title, token]) => (
            <Form.Item key={key} name={key} label={title} rules={[{ validator: async (_, value) => {
              const parsed = addressSchema.shape[key].safeParse(value ?? "");
              if (!parsed.success) throw new Error(parsed.error.issues[0].message);
            } }]}>
              <Input autoComplete={"section-" + role + " " + token} inputMode={key === "pin" ? "numeric" : "text"}
                maxLength={key === "pin" ? 6 : key === "street" ? 160 : 100} />
            </Form.Item>
          ))}
          <div className="flex flex-wrap gap-2">
            <Button type="primary" htmlType="submit" loading={save.pending}>Save address</Button>
            <Button onClick={() => setEditing(false)}>Cancel</Button>
          </div>
        </Form>
      ) : address && (
        <>
          <address className="mt-3 leading-relaxed wrap-anywhere text-slate-700 not-italic">
            {address.street}<br />
            {[address.locality, address.landmark].filter(Boolean).join(", ")}<br />
            {[address.city, address.district, address.state].filter(Boolean).join(", ")}<br />
            India &middot; {address.pin}
          </address>
          <Popconfirm title={"Remove " + role + " address?"} onConfirm={() => save.run(null)} okText="Remove">
            <Button className="mt-2!" danger loading={save.pending}>Remove</Button>
          </Popconfirm>
        </>
      )}
    </section>
  );
}

function SavedAddresses() {
  const { data, setData, error, refetch } = useFetch<AddressBook>(endpoint);
  if (error) return <Alert type="error" title={error} action={<Button onClick={refetch}>Retry</Button>} />;
  if (!data) return <Skeleton active />;
  return (
    <div className="space-y-4">
      <p className="text-muted">Only you can see these addresses. Your ads show the listing city and state.</p>
      {(["buyer", "seller"] as const).map(role => (
        <AddressEntry key={role} role={role} address={data[role]}
          update={change => setData(book => ({ ...book, [role]: change.address ?? undefined }))} />
      ))}
    </div>
  );
}

export function PrivateAddresses() {
  const { user } = useAuth();
  return user ? <SavedAddresses key={user.id} /> : null;
}
