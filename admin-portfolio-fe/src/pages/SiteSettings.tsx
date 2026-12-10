import { useState } from "react";
import { Alert, Button, Card, Form, Input, Radio, Space, Spin, Tabs } from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { siteSettingsApi } from "../api/endpoints";
import { PageHeader } from "../components/PageHeader";
import { ImageUpload } from "../components/ImageUpload";
import { publicSiteUrl } from "../site";
import type { JourneyContent, PortfolioPalette, SiteSettings as SiteSettingsData } from "../types";

const palettes = [
  { value: "burgundy", label: "Burgundy", colors: ["#583038", "#f5b3bf"] },
  { value: "maroon", label: "Maroon", colors: ["#772538", "#ffc3bf"] },
  { value: "plum", label: "Plum", colors: ["#5a326d", "#e5bbfa"] },
  { value: "slate", label: "Midnight blue", colors: ["#324d77", "#bad6fb"] },
] as const;

const imageFields = [
  { name: "darkLogo", label: "Navbar logo (dark theme)", path: "/favicon.svg?v=12" },
  { name: "lightLogo", label: "Navbar logo (light theme)", path: "/favicon-light.svg?v=12" },
  { name: "heroArtwork", label: "Hero artwork poster", path: "/neural.webp", help: "Shown while the 3D artwork loads and when reduced motion is enabled." },
] as const;

type ImageFields = Pick<SiteSettingsData, (typeof imageFields)[number]["name"]>;

function ImagesEditor({ settings, onSave, saving }: {
  settings: SiteSettingsData;
  onSave: (updates: ImageFields) => void;
  saving: boolean;
}) {
  const [pendingUploads, setPendingUploads] = useState(0);
  const trackUpload = (uploading: boolean) => setPendingUploads((count) => count + (uploading ? 1 : -1));

  return (
    <Form<ImageFields> className="admin-form-grid" layout="vertical" initialValues={settings} disabled={saving} onFinish={(values) => {
      if (!pendingUploads) onSave(values);
    }}>
      {imageFields.map((field) => (
        <Form.Item key={field.name} name={field.name} label={field.label} extra={"help" in field ? field.help : undefined}>
          <ImageUpload defaultSrc={new URL(field.path, publicSiteUrl).href} onUploadingChange={trackUpload} />
        </Form.Item>
      ))}
      <div className="admin-form-wide admin-form-footer">
        <Button type="primary" htmlType="submit" disabled={pendingUploads > 0} loading={saving}>Save images</Button>
      </div>
    </Form>
  );
}

type JourneyFields = Omit<JourneyContent, "chapters"> & {
  chapters: { date: string; title: string; paragraphs: string }[];
};

function JourneyEditor({ journey, onSave, saving }: {
  journey: JourneyContent;
  onSave: (updates: Partial<SiteSettingsData>) => void;
  saving: boolean;
}) {
  const initialValues: JourneyFields = {
    ...journey,
    chapters: journey.chapters.map(({ body, ...chapter }) => ({ ...chapter, paragraphs: body.join("\n\n") })),
  };

  return (
    <Form<JourneyFields> layout="vertical" initialValues={initialValues} onFinish={({ chapters, ...fields }) => onSave({
      journey: { ...fields, chapters: chapters.map(({ paragraphs, ...chapter }) => ({
        ...chapter, body: paragraphs.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean),
      })) },
    })}>
      <Form.Item name="heading" label="Page heading" rules={[{ required: true, whitespace: true, max: 100 }]}>
        <Input maxLength={100} />
      </Form.Item>
      <Form.Item name="intro" label="Introduction" rules={[{ required: true, whitespace: true, max: 1000 }]}>
        <Input.TextArea rows={3} maxLength={1000} />
      </Form.Item>
      <Form.List name="chapters">
        {(fields, { add, remove, move }) => (
          <div className="admin-journey-fields">
            {fields.map((field, index) => (
              <Card key={field.key} size="small" className="admin-panel-card" title={`Milestone ${index + 1}`} extra={
                <Space size={2}>
                  <Button type="text" aria-label="Move milestone up" disabled={index === 0} icon={<ArrowUp size={16} />} onClick={() => move(index, index - 1)} />
                  <Button type="text" aria-label="Move milestone down" disabled={index + 1 === fields.length} icon={<ArrowDown size={16} />} onClick={() => move(index, index + 1)} />
                  <Button type="text" aria-label="Remove milestone" danger disabled={fields.length < 2} icon={<Trash2 size={16} />} onClick={() => remove(index)} />
                </Space>
              }>
                <div className="admin-form-grid">
                  <Form.Item name={[field.name, "date"]} label="Date or label" rules={[{ required: true, whitespace: true, max: 100 }]}>
                    <Input maxLength={100} />
                  </Form.Item>
                  <Form.Item name={[field.name, "title"]} label="Milestone title" rules={[{ required: true, whitespace: true, max: 150 }]}>
                    <Input maxLength={150} />
                  </Form.Item>
                  <Form.Item className="admin-form-wide" name={[field.name, "paragraphs"]} label="Details" extra="Leave a blank line between paragraphs." rules={[
                    { required: true, whitespace: true },
                    { validator: (_, value: string | undefined) => {
                      const paragraphs = value?.trim().split(/\n\s*\n/) ?? [];
                      return paragraphs.length <= 10 && paragraphs.every((paragraph) => paragraph.length <= 3000)
                        ? Promise.resolve()
                        : Promise.reject(new Error("Use up to 10 paragraphs with 3,000 characters each."));
                    } },
                  ]}>
                    <Input.TextArea autoSize={{ minRows: 2, maxRows: 8 }} />
                  </Form.Item>
                </div>
              </Card>
            ))}
            <Button disabled={fields.length >= 30} icon={<Plus size={16} />} onClick={() => add({ date: "", title: "", paragraphs: "" })}>Add milestone</Button>
          </div>
        )}
      </Form.List>
      <div className="admin-form-footer">
        <Button type="primary" htmlType="submit" loading={saving}>Save journey</Button>
      </div>
    </Form>
  );
}

export function SiteSettings() {
  const client = useQueryClient();
  const settings = useQuery({ queryKey: ["site-settings"], queryFn: async () => (await siteSettingsApi.get()).data.data });
  const update = useMutation({
    mutationFn: async (changes: Partial<SiteSettingsData>) => (await siteSettingsApi.update(changes)).data.data,
    onSuccess: (data) => client.setQueryData(["site-settings"], data),
  });

  return (
    <>
      <PageHeader title="Site settings" subtitle="Edit the public portfolio’s color palette, site images, and Journey page." />
      {settings.isPending && <Spin aria-label="Loading site settings" />}
      {settings.isError && <Alert type="error" showIcon title="Site settings couldn’t load." action={<Button onClick={() => settings.refetch()}>Retry</Button>} />}
      {settings.data && (
        <Card className="admin-panel-card admin-form-card">
          {update.isError && <Alert className="admin-settings-status" type="error" showIcon title="Your changes couldn’t be saved. Try again." />}
          {update.isSuccess && <Alert className="admin-settings-status" type="success" showIcon title="Changes saved." />}
          <Tabs destroyOnHidden={false} items={[
            { key: "appearance", label: "Appearance", children: (
              <Form<{palette: PortfolioPalette}> layout="vertical" initialValues={{ palette: settings.data.palette }} onFinish={(values) => update.mutate(values)}>
                <Form.Item name="palette" label="Portfolio palette">
                  <Radio.Group className="admin-palette-options">
                    {palettes.map(({ value, label, colors }) => (
                      <Radio key={value} value={value}>
                        <span className="admin-palette-swatch" aria-hidden="true" style={{ background: `linear-gradient(135deg, ${colors[0]} 50%, ${colors[1]} 50%)` }} />
                        {label}
                      </Radio>
                    ))}
                  </Radio.Group>
                </Form.Item>
                <Button type="primary" htmlType="submit" loading={update.isPending}>Save appearance</Button>
              </Form>
            ) },
            { key: "images", label: "Images", children: <ImagesEditor settings={settings.data} onSave={update.mutate} saving={update.isPending} /> },
            { key: "journey", label: "Journey", children: <JourneyEditor journey={settings.data.journey} onSave={update.mutate} saving={update.isPending} /> },
          ]} />
        </Card>
      )}
    </>
  );
}
