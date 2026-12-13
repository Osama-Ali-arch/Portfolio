import { useState } from "react";
import { Form, Input, Button, Card, message, Spin } from "antd";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { profileApi } from "../api/endpoints";
import { PageHeader } from "../components/PageHeader";
import { ImageUpload } from "../components/ImageUpload";
import { publicSiteUrl } from "../site";
import type { Profile as ProfileType } from "../types";

const { TextArea } = Input;
const defaultHeroEyebrow = "Associate Software Engineer (MERN) · AI/ML Trainee";
const defaultDesignation = "Full Stack Developer, MERN Developer, Software Engineer, React & Node.js Developer";

export const Profile = () => {
  const [form] = Form.useForm();
  const [pendingUploads, setPendingUploads] = useState(0);
  const queryClient = useQueryClient();
  const trackUpload = (uploading: boolean) => setPendingUploads((count) => count + (uploading ? 1 : -1));

  const { data, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      try {
        const res = await profileApi.get();
        return res.data.data;
      } catch {
        return null;
      }
    },
    retry: false,
  });

  const mutation = useMutation({
    mutationFn: (values: ProfileType) => profileApi.update(values),
    onSuccess: () => {
      message.success("Profile updated");
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: () => message.error("Failed to update profile"),
  });

  if (isLoading) return <Spin size="large" />;

  return (
    <>
      <PageHeader title="Profile" subtitle="Update your public profile, portraits, contact details, and resume." />
      <Card className="admin-panel-card admin-form-card">
        <Form
          className="admin-form-grid"
          form={form}
          layout="vertical"
          disabled={mutation.isPending}
          initialValues={{
            ...data,
            heroEyebrow: data?.heroEyebrow || defaultHeroEyebrow,
            designation: !data?.designation || (!data.heroEyebrow && data.designation === defaultHeroEyebrow)
              ? defaultDesignation
              : data.designation,
          }}
          onFinish={(values) => {
            if (!pendingUploads) mutation.mutate(values);
          }}
          key={data?._id ?? "empty"}
        >
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="heroEyebrow"
            label="Hero Eyebrow"
            rules={[{ required: true, whitespace: true }]}
            extra="Text above your name in the hero."
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="designation"
            label="Designation"
            rules={[{ required: true, pattern: /[^,;|\s]/, message: "Enter at least one designation" }]}
            extra="Separate roles with commas. The hero types them in this order."
          >
            <Input placeholder="Full Stack Developer, MERN Developer" />
          </Form.Item>
          <Form.Item className="admin-form-wide" name="bio" label="Bio" rules={[{ required: true }]}>
            <TextArea rows={4} />
          </Form.Item>
          {/* <Form.Item className="admin-form-wide" name="profileImage" label="Profile Image">
            <ImageUpload onUploadingChange={trackUpload} />
          </Form.Item> */}
          <Form.Item name="heroPortrait" label="Hero portrait" extra="Use a front-facing portrait for the start of the scroll animation.">
            <ImageUpload defaultSrc={new URL("/osama-about-high-res.webp", publicSiteUrl).href} onUploadingChange={trackUpload} />
          </Form.Item>
          <Form.Item name="aboutPortrait" label="About portrait" extra="Use a side-facing portrait for the end of the scroll animation.">
            <ImageUpload defaultSrc={new URL("/osama-portrait-side-reference.webp", publicSiteUrl).href} onUploadingChange={trackUpload} />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="Phone">
            <Input />
          </Form.Item>
          <Form.Item name="location" label="Location">
            <Input />
          </Form.Item>
          <Form.Item name="resumeUrl" label="Resume URL">
            <Input placeholder="URL or upload path" />
          </Form.Item>
          <div className="admin-form-wide admin-form-footer">
            <Button type="primary" htmlType="submit" disabled={pendingUploads > 0} loading={mutation.isPending}>
              Save Profile
            </Button>
          </div>
        </Form>
      </Card>
    </>
  );
};
