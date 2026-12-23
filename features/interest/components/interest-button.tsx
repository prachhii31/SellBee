"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Button, Checkbox, Input, Modal } from "antd";
import { EnvironmentOutlined } from "@ant-design/icons";
import { api } from "@/lib/api";
import { useAction } from "@/hooks/use-action";
import { useAuth } from "@/features/auth/hooks/use-auth";
import type { MyInterest } from "../interest.types";
import type { PickedLocation } from "./location-picker";

const LocationPicker = dynamic(() => import("./location-picker").then((m) => m.LocationPicker), {
  ssr: false,
  loading: () => <div className="h-72 animate-pulse rounded-md bg-gray-100" />,
});

/** "I'm interested" on an ad page: the buyer shares a meetup pin with the seller for 24 hours. */
export function InterestButton({ adId }: { adId: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loc, setLoc] = useState<PickedLocation | null>(null);
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [mine, setMine] = useState<MyInterest | null>(null);

  useEffect(() => {
    if (user) api.get<MyInterest | null>(`/api/ads/${adId}/interest`).then(setMine).catch(() => {});
  }, [adId, user]);

  const send = useAction(
    () => api.post<MyInterest>(`/api/ads/${adId}/interest`, { ...loc, message: message.trim() || undefined, consent }),
    {
      success: "Sent! The seller can see your pin for 24 hours.",
      onSuccess: (result) => {
        setMine(result);
        setOpen(false);
      },
    },
  );
  const withdraw = useAction((id: string) => api.delete(`/api/interests/${id}`), {
    success: "Your shared location was removed",
    onSuccess: () => setMine(null),
  });

  const openModal = () => {
    setLoc(null);
    setConsent(false);
    setOpen(true);
  };

  if (!user) {
    return (
      <Button block size="large" icon={<EnvironmentOutlined />} onClick={() => router.push(`/login?next=/ads/${adId}`)}>
        I&apos;m interested
      </Button>
    );
  }

  return (
    <>
      {mine ? (
        <div className="flex flex-col gap-2">
          <p className="text-center text-sm text-gray-500">
            You shared a meetup pin with the seller until {new Date(mine.expiresAt).toLocaleString("en-IN")}
          </p>
          <div className="flex gap-2">
            <Button block onClick={openModal}>Update pin</Button>
            <Button block danger loading={withdraw.pending} onClick={() => withdraw.run(mine._id)}>
              Withdraw
            </Button>
          </div>
        </div>
      ) : (
        <Button block size="large" type="primary" icon={<EnvironmentOutlined />} onClick={openModal}>
          I&apos;m interested
        </Button>
      )}

      <Modal
        title="Tell the seller you're interested"
        open={open}
        onCancel={() => setOpen(false)}
        okText="Send to seller"
        okButtonProps={{ disabled: !loc || !consent }}
        confirmLoading={send.pending}
        onOk={() => send.run()}
        destroyOnHidden
        width={560}
      >
        <p className="mb-3 text-sm text-gray-500">
          Choose where you&apos;d like to meet. Your current location is only a starting point. Move the pin to a
          public place.
        </p>
        <LocationPicker onChange={setLoc} />
        <Input.TextArea
          className="mt-3!"
          rows={2}
          maxLength={300}
          showCount
          placeholder="Message (optional), e.g. Can we meet at the metro station on Saturday?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <Checkbox className="mt-3!" checked={consent} onChange={(e) => setConsent(e.target.checked)}>
          Share this pin with the seller for 24 hours. I can withdraw it any time.
        </Checkbox>
      </Modal>
    </>
  );
}
