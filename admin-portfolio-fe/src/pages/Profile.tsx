import { Form, Input, Button, Card, message, Spin } from "antd";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { profileApi } from "../api/endpoints";
import { PageHeader } from "../components/PageHeader";
import { ImageUpload } from "../components/ImageUpload";
import type { Profile as ProfileType } from "../types";

const { TextArea } = Input;

export const Profile = () => {
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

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
      <PageHeader title="Profile" subtitle="Update your public profile, contact details, and resume." />
      <Card className="admin-panel-card admin-form-card">
        <Form
          className="admin-form-grid"
          form={form}
          layout="vertical"
          initialValues={data ?? undefined}
          onFinish={(values) => mutation.mutate(values)}
          key={data?._id ?? "empty"}
        >
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="designation"
            label="Designation"
            rules={[{ required: true }]}
            extra="Multiple roles? Separate with commas (e.g. Full Stack Developer, UI Designer)"
          >
            <Input placeholder="Full Stack Developer, UI Designer" />
          </Form.Item>
          <Form.Item className="admin-form-wide" name="bio" label="Bio" rules={[{ required: true }]}>
            <TextArea rows={4} />
          </Form.Item>
          <Form.Item className="admin-form-wide" name="profileImage" label="Profile Image">
            <ImageUpload />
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
            <Button type="primary" htmlType="submit" loading={mutation.isPending}>
              Save Profile
            </Button>
          </div>
        </Form>
      </Card>
    </>
  );
};
