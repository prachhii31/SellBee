"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { App, Button, Card, Form, Input, InputNumber, Radio, Select, Upload, type UploadFile } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { api } from "@/lib/api";
import { useAction } from "@/hooks/use-action";
import { ALLOWED_IMAGE_TYPES, MAX_AD_IMAGES, MAX_UPLOAD_BYTES } from "@/config/constants";
import type { CategoryDTO } from "@/features/categories/categories.types";
import type { CreateAdInput } from "../ads.schema";
import type { AdDTO } from "../ads.types";

type FormValues = Omit<CreateAdInput, "images">;

type Props = {
  categories: CategoryDTO[];
  /** Pass an existing ad to switch the form into edit mode. */
  ad?: AdDTO;
};

function imageUrl(file: UploadFile): string | undefined {
  return file.url ?? (file.response as { data?: { url: string } } | undefined)?.data?.url;
}

export function AdForm({ categories, ad }: Props) {
  const router = useRouter();
  const { message } = App.useApp();
  const [fileList, setFileList] = useState<UploadFile[]>(
    ad?.images.map((url, i) => ({ uid: String(-i - 1), name: `photo-${i + 1}`, status: "done", url })) ?? [],
  );

  const save = useAction(
    (body: CreateAdInput) =>
      ad ? api.patch<{ _id: string }>(`/api/ads/${ad._id}`, body) : api.post<{ _id: string }>("/api/ads", body),
    {
      success: ad ? "Ad updated" : "Your ad is live!",
      onSuccess: ({ _id }) => {
        router.push(`/ads/${_id}`);
        router.refresh();
      },
    },
  );

  const onFinish = async (values: FormValues) => {
    if (fileList.some((f) => f.status === "uploading")) {
      message.warning("Please wait for photos to finish uploading");
      return;
    }
    const images = fileList.filter((f) => f.status === "done").map(imageUrl).filter(Boolean) as string[];
    if (images.length === 0) {
      message.error("Add at least one photo");
      return;
    }

    await save.run({ ...values, images });
  };

  return (
    <Card title={ad ? "Edit your ad" : "Post your ad"}>
      <Form<FormValues>
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
        initialValues={
          ad
            ? {
                title: ad.title,
                description: ad.description,
                price: ad.price,
                category: ad.category._id,
                condition: ad.condition,
                location: ad.location,
              }
            : { condition: "used" }
        }
      >
        <Form.Item name="category" label="Category" rules={[{ required: true, message: "Choose a category" }]}>
          <Select
            placeholder="Choose a category"
            showSearch={{ optionFilterProp: "label" }}
            options={categories.map((c) => ({ value: c._id, label: c.name }))}
          />
        </Form.Item>

        <Form.Item
          name="title"
          label="Ad title"
          rules={[{ required: true, min: 5, max: 100, message: "Title must be 5–100 characters" }]}
        >
          <Input showCount maxLength={100} placeholder="Mention the key features (e.g. brand, model, age)" />
        </Form.Item>

        <Form.Item
          name="description"
          label="Description"
          rules={[{ required: true, min: 10, message: "Description must be at least 10 characters" }]}
        >
          <Input.TextArea rows={5} showCount maxLength={4000} placeholder="Include condition, features and reason for selling" />
        </Form.Item>

        <div className="grid gap-x-4 sm:grid-cols-2">
          <Form.Item name="price" label="Price (₹)" rules={[{ required: true, message: "Set a price" }]}>
            <InputNumber<number>
              min={0}
              className="w-full!"
              formatter={(v) => `${v ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
              parser={(v) => Number(v?.replace(/,/g, "") ?? 0)}
            />
          </Form.Item>
          <Form.Item name="condition" label="Condition">
            <Radio.Group
              optionType="button"
              buttonStyle="solid"
              options={[
                { value: "new", label: "New" },
                { value: "used", label: "Used" },
              ]}
            />
          </Form.Item>
        </div>

        <div className="grid gap-x-4 sm:grid-cols-2">
          <Form.Item name={["location", "city"]} label="City" rules={[{ required: true, message: "City is required" }]}>
            <Input placeholder="e.g. Pune" />
          </Form.Item>
          <Form.Item name={["location", "state"]} label="State" rules={[{ required: true, message: "State is required" }]}>
            <Input placeholder="e.g. Maharashtra" />
          </Form.Item>
        </div>

        <Form.Item label={`Photos (up to ${MAX_AD_IMAGES})`} required>
          <Upload
            action="/api/upload"
            name="file"
            listType="picture-card"
            accept={ALLOWED_IMAGE_TYPES.join(",")}
            fileList={fileList}
            onChange={({ fileList: next }) => setFileList(next.map((f) => ({ ...f, url: imageUrl(f) })))}
            beforeUpload={(file) => {
              if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
                message.error("Only JPG, PNG, WEBP or GIF images are allowed");
                return Upload.LIST_IGNORE;
              }
              if (file.size > MAX_UPLOAD_BYTES) {
                message.error("Image must be smaller than 5 MB");
                return Upload.LIST_IGNORE;
              }
              return true;
            }}
          >
            {fileList.length < MAX_AD_IMAGES && (
              <div>
                <PlusOutlined />
                <div className="mt-2">Upload</div>
              </div>
            )}
          </Upload>
        </Form.Item>

        <Button type="primary" htmlType="submit" size="large" loading={save.pending} block>
          {ad ? "Save changes" : "Post now"}
        </Button>
      </Form>
    </Card>
  );
}
