"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { App, AutoComplete, Button, Card, Checkbox, Form, Input, InputNumber, Radio, Select, Upload, type UploadFile } from "antd";
import { AimOutlined, PlusOutlined } from "@ant-design/icons";
import { api } from "@/lib/api";
import { useAction } from "@/hooks/use-action";
import { useFetch } from "@/hooks/use-fetch";
import type { PublicSettings } from "@/features/settings/settings.types";
import { useLocations } from "@/features/location/use-locations";
import { ALLOWED_IMAGE_TYPES, MAX_AD_IMAGES, MAX_UPLOAD_BYTES } from "@/config/constants";
import type { CategoryDTO } from "@/features/categories/categories.types";
import type { CreateAdInput } from "../ads.schema";
import type { AdDTO } from "../ads.types";
import { categoryFields as getFields, fields, requiredField, unit, type Field } from "@/config/category-fields";
import { suggestions } from "@/config/suggestions";
import type { AddressBook } from "@/features/addresses/address.schema";

type FormValues = Omit<CreateAdInput, "images">;

type Props = {
  categories: CategoryDTO[];
  initialCategory?: string;
  /** Pass an existing ad to switch the form into edit mode. */
  ad?: AdDTO;
  privateAddress?: CreateAdInput["privateAddress"];
};

function imageUrl(file: UploadFile): string | undefined {
  return file.url ?? (file.response as { data?: { url: string } } | undefined)?.data?.url;
}

function validPhoto(file: File) {
  return ALLOWED_IMAGE_TYPES.includes(file.type) && file.size <= MAX_UPLOAD_BYTES;
}

export function AdForm({ categories, ad, initialCategory, privateAddress }: Props) {
  const router = useRouter();
  const { message } = App.useApp();
  const [fileList, setFileList] = useState<UploadFile[]>(
    ad?.images.map((url, i) => ({ uid: String(-i - 1), name: `photo-${i + 1}`, status: "done", url })) ?? [],
  );
  // Photo limit comes from site settings (falls back to the default while loading).
  const { data: site } = useFetch<PublicSettings>("/api/settings");
  const maxImages = site?.maxAdImages ?? MAX_AD_IMAGES;
  const remaining = Math.max(0, maxImages - fileList.length);
  const [form] = Form.useForm<FormValues>();
  const fillAddress = useAction(async () => {
    const { seller } = await api.get<AddressBook>("/api/account/addresses");
    if (!seller) {
      message.info("Add a seller address in My Profile first.");
      return;
    }
    // The profile stores the building and street together. Keep that line intact.
    form.setFieldsValue({
      location: { state: seller.state, city: seller.city },
      privateAddress: {
        houseNumber: "", street: seller.street, locality: seller.locality,
        district: seller.district ?? "", landmark: seller.landmark ?? "", pin: seller.pin,
      },
    });
  });
  const selectedState = Form.useWatch(["location", "state"], form);
  // Watch selected category
  const selectedCategory = Form.useWatch("category", form);

  // Watch selected bike brand
  const selectedBrand = Form.useWatch(
    ["attributes", "brand"],
    form,
  );

  // Find selected subcategory
  const selectedSubcategory = categories
    .flatMap((category) => category.children)
    .find((subcategory) => subcategory._id === selectedCategory);

  // Get category slug
  const categorySlug = selectedSubcategory?.slug ?? "";

  const categoryFields = getFields(categorySlug);
  const bike = categorySlug.startsWith("bikes-");

  function attributeInput(key: Field) {
    const field = fields[key];
    if ("unit" in field) {
      const whole = ["year", "owners", "bhk", "bathrooms", "kmDriven"].includes(key);
      return <InputNumber className="w-full!" precision={whole ? 0 : undefined}
        min={key === "year" ? 1900 : ["kmDriven","bhk","bathrooms","experience","age","mileage"].includes(key) ? 0 : 1}
        max={key === "year" ? new Date().getFullYear() : undefined} />;
    }
    if ("choices" in field) {
      const choices = bike && key === "fuel" ? ["Petrol", "Electric", "Other"] : field.choices;
      return <Select allowClear placeholder="Select an option" options={choices.map(value => ({ value }))} />;
    }
    const options = suggestions(categorySlug, key, selectedBrand);
    if (options.length > 0) {
      return <AutoComplete
        placeholder={"Select or enter " + field.label.toLowerCase()}
        onChange={key === "brand" ? () => form.setFieldValue(["attributes", "model"], "") : undefined}
        options={options.map(value => ({ value }))}
        showSearch={{ filterOption: (text, option) => String(option?.value).toLowerCase().includes(text.toLowerCase()) }}
      />;
    }
    return <Input maxLength={100} />;
  }

  const { states: stateList, cities: cityList } = useLocations(selectedState);
  const { data: states = [], loading: statesLoading } = stateList;
  const { data: cities = [], loading: citiesLoading } = cityList;

  // "Use my location": browser GPS → city + state names
  const [locating, setLocating] = useState(false);
  const detectLocation = () => {
    if (!navigator.geolocation) {
      message.error("Your browser can't share its location");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${coords.latitude}&longitude=${coords.longitude}&localityLanguage=en`,
          );
          const place = (await res.json()) as { city?: string; locality?: string; principalSubdivision?: string };
          // Use the spelling from our states list when it matches
          const state =
            states.find((s) => s.toLowerCase() === place.principalSubdivision?.toLowerCase()) ??
            place.principalSubdivision;
          form.setFieldsValue({ location: { state, city: place.city || place.locality } });
        } catch {
          message.error("Couldn't find your city, please choose it yourself");
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        message.error("Location permission was denied");
      },
    );
  };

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
    if (fileList.some(f => f.status === "error" || !imageUrl(f))) {
      message.error("Remove or re-upload failed photos before saving.");
      return;
    }
    const images = fileList.filter((f) => f.status === "done").map(imageUrl).filter(Boolean) as string[];
    if (images.length === 0) {
      message.error("Add at least one photo");
      return;
    }

    // Only submit fields belonging to the selected subcategory.
    const attributes = Object.fromEntries(
      Object.entries(values.attributes ?? {}).filter(([key]) => categoryFields.includes(key as Field)),
    );
    const address = values.privateAddress;
    await save.run({
      ...values, images, attributes,
      privateAddress: address && Object.values(address).some(value => value?.trim()) ? address : null,
    });
  };

  const batches = useRef(new WeakMap<File[], Set<File>>());
  return (
    <Card title={ad ? "Edit your ad" : "Post your ad"}>
      <Form<FormValues>
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={onFinish}
        initialValues={
          ad
            ? {
              title: ad.title,
              description: ad.description,
              price: ad.price,
              category: ad.category._id,
              condition: ad.condition,
              location: ad.location,
              privateAddress,
              attributes: ad.attributes,
            }
            : { condition: "used", category: initialCategory }
        }
      >
        <Form.Item name="category" label="Category" rules={[{ required: true, message: "Choose a subcategory" }]}>
          <Select
            placeholder="Choose a subcategory"
            onChange={() => {
              form.setFieldValue("attributes", {});
            }}
            showSearch={{ optionFilterProp: "label" }}
            options={categories.map((c) => ({
              label: c.name,
              title: c.name,
              options: c.children.map((s) => ({
                value: s._id,
                label: s.name,
              })),
            }))}
          />
        </Form.Item>
        {categoryFields.length > 0 && (
          <div key={categorySlug} className="mb-5 rounded-3xl border border-blue-100 bg-blue-50/60 p-5">
            <h3 className="mb-4 text-lg font-semibold">
              {selectedSubcategory?.name} Details
            </h3>

            <div className="grid gap-x-4 sm:grid-cols-2">

              {categoryFields.map(key => (
                <Form.Item key={key} name={["attributes", key]}
                  label={[fields[key].label, unit(key) && "(" + unit(key) + ")"].filter(Boolean).join(" ")}
                  normalize={value => value ?? undefined}
                  rules={[{ required: requiredField(categorySlug, key), message: "Enter " + fields[key].label.toLowerCase() }]}>
                  {attributeInput(key)}
                </Form.Item>
              ))}
            </div>
          </div>
        )}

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
          <Form.Item name="price" label={categorySlug.startsWith("jobs-") ? "Monthly salary (₹)" : "Price (₹)"} rules={[{ required: true, message: "Set a price" }]}>
            <InputNumber<number>
              min={0}
              className="w-full!"
              formatter={(v) => `${v ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
              parser={(v) => Number(v?.replace(/,/g, "") ?? 0)}
            />
          </Form.Item>
          <Form.Item
            name="showPhoneNumber"
            valuePropName="checked"
            initialValue={ad?.showPhoneNumber ?? false}
            extra="If disabled, buyers must request your number through chat."
          >
            <Checkbox>
              Allow buyers to see my phone number
            </Checkbox>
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

        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium">Location</span>
          <Button size="small" icon={<AimOutlined />} loading={locating} onClick={detectLocation}>
            Use my location
          </Button>
        </div>

        <div className="grid gap-x-4 sm:grid-cols-2">
          <Form.Item name={["location", "state"]} label="State" extra={stateList.error} rules={[{ required: true, message: "State is required" }]}>
            <Select
              placeholder="Choose a state"
              loading={statesLoading}
              showSearch={{ optionFilterProp: "label" }}
              options={states.map((s) => ({ value: s, label: s }))}
              // a new state means the old city no longer fits
              onChange={() => form.setFieldValue(["location", "city"], undefined)}
            />
          </Form.Item>

          <Form.Item name={["location", "city"]} label="City" extra={cityList.error} rules={[{ required: true, message: "City is required" }]}>
            <AutoComplete
              placeholder={selectedState ? (citiesLoading ? "Loading cities…" : "Type or pick a city") : "Choose a state first"}
              disabled={!selectedState}
              options={cities.map((c) => ({ value: c }))}
              showSearch={{
                filterOption: (input, option) =>
                  String(option?.value ?? "").toLowerCase().includes(input.toLowerCase()),
              }}
            />
          </Form.Item>
        </div>

        <fieldset className="mb-6 min-w-0 rounded-3xl border border-blue-100 bg-blue-50/60 p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-semibold text-blue-950">Pickup address (optional)</h3>
            <Button htmlType="button" size="small" loading={fillAddress.pending} onClick={() => fillAddress.run()}>
              Use saved seller address
            </Button>
          </div>
          <p className="mb-4 text-sm text-muted">Only you can see these details. Buyers see the city and state above.</p>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Form.Item name={["privateAddress", "houseNumber"]} label="House / flat number">
              <Input placeholder="e.g. 12B" maxLength={60} />
            </Form.Item>
            <Form.Item name={["privateAddress", "street"]} label="Street name / building">
              <Input placeholder="Street, road or building" autoComplete="address-line1" maxLength={160} />
            </Form.Item>
            <Form.Item name={["privateAddress", "locality"]} label="Area / locality / village">
              <Input placeholder="Enter locality" autoComplete="address-line2" maxLength={100} />
            </Form.Item>
            <Form.Item name={["privateAddress", "landmark"]} label="Nearby landmark">
              <Input placeholder="e.g. Near the post office" maxLength={100} />
            </Form.Item>
            <Form.Item name={["privateAddress", "district"]} label="District">
              <Input placeholder="Enter district" maxLength={100} />
            </Form.Item>
            <Form.Item name={["privateAddress", "pin"]} label="PIN code"
              rules={[{ pattern: /^[1-9][0-9]{5}$/, message: "Enter a valid six-digit PIN code" }]}>
              <Input placeholder="6-digit PIN" inputMode="numeric" autoComplete="postal-code" maxLength={6} />
            </Form.Item>
          </div>
        </fieldset>

        <Form.Item label={`Photos (${fileList.length}/${maxImages})`} required
          extra={remaining ? "Select multiple photos at once or drag them here. Up to 5 MB each. The first photo is the cover." : "Remove a photo to add another."}>
          <Upload
            multiple
            maxCount={maxImages}
            action="/api/upload"
            name="file"
            listType="picture-card"
            accept={ALLOWED_IMAGE_TYPES.join(",")}
            fileList={fileList}
            onChange={({ fileList: next }) => setFileList(next.map((f) => ({ ...f, url: imageUrl(f) })))}
            beforeUpload={(file, batch) => {
              // Check the whole selection before any excess files reach storage.
              let accepted = batches.current.get(batch);
              if (!accepted) {
                const valid = [...new Set(batch.filter(validPhoto))];
                accepted = new Set(valid.slice(0, remaining));
                batches.current.set(batch, accepted);
                if (valid.length !== batch.length) {
                  message.warning("Skipped invalid or repeated photos. Choose JPG, PNG, WEBP or GIF files up to 5 MB each.");
                }
                if (valid.length > remaining) {
                  message.warning(`Limit: ${maxImages} photos. Skipped ${valid.length - remaining} extra.`);
                }
              }
              return accepted.delete(file) ? true : Upload.LIST_IGNORE;
            }}
          >
            {fileList.length < maxImages && (
              <div>
                <PlusOutlined />
                <div className="mt-2">Add photos</div>
              </div>
            )}
          </Upload>
        </Form.Item>

        <Button type="primary" htmlType="submit" size="large" loading={save.pending}
          disabled={fileList.some(file => file.status === "uploading")} block>
          {ad ? "Save changes" : "Post now"}
        </Button>
      </Form>
    </Card>
  );
}
