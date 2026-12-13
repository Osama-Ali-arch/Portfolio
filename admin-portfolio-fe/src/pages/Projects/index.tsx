import { PageHeader } from "../../components/PageHeader";
import { useState } from "react";
import { Table, Button, Card, Modal, Form, Input, Switch, Tag, Space, Popconfirm, message } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectsApi, uploadApi } from "../../api/endpoints";
import { ImageUpload } from "../../components/ImageUpload";
import { resolveUrl } from "../../api/client";
import type { Project } from "../../types";

async function releaseGalleryImage(url?: string) {
  const target = url?.trim();
  if (!target || !/^https?:\/\/res\.cloudinary\.com\//i.test(target)) return;
  try {
    await uploadApi.delete(target);
  } catch {
    // Backend save/delete still cleans unused assets.
  }
}

const { TextArea } = Input;
type ProjectFields = Omit<Project, "technologies"> & { technologies: string };

export const Projects = () => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [pendingUploads, setPendingUploads] = useState(0);
  const [form] = Form.useForm<ProjectFields>();
  const queryClient = useQueryClient();
  const trackUpload = (uploading: boolean) => setPendingUploads((count) => count + (uploading ? 1 : -1));

  const { data, isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => (await projectsApi.getAll()).data.data,
  });

  const createMutation = useMutation({
    mutationFn: (values: Project) => projectsApi.create(values),
    onSuccess: () => { message.success("Project created"); queryClient.invalidateQueries({ queryKey: ["projects"] }); setOpen(false); },
    onError: () => message.error("Failed to create"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: Project }) => projectsApi.update(id, values),
    onSuccess: () => { message.success("Project updated"); queryClient.invalidateQueries({ queryKey: ["projects"] }); setOpen(false); },
    onError: () => message.error("Failed to update"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => projectsApi.delete(id),
    onSuccess: () => { message.success("Deleted"); queryClient.invalidateQueries({ queryKey: ["projects"] }); },
  });

  const saving = createMutation.isPending || updateMutation.isPending;
  const uploading = pendingUploads > 0;

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ featured: false, technologies: "", images: [] });
    setOpen(true);
  };

  const openEdit = (record: Project) => {
    setEditing(record);
    form.resetFields();
    form.setFieldsValue({ ...record, technologies: record.technologies.join(", "), images: record.images ?? [] });
    setOpen(true);
  };

  const onFinish = (values: ProjectFields) => {
    if (uploading) return;

    const payload: Project = {
      ...values,
      thumbnail: values.thumbnail?.trim() ?? "",
      technologies: (values.technologies ?? "").split(",").map((technology) => technology.trim()).filter(Boolean),
      images: (values.images ?? []).map((image) => image?.trim()).filter(Boolean),
      featured: Boolean(values.featured),
    };

    if (editing?._id) {
      updateMutation.mutate({ id: editing._id, values: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const columns = [
    {
      title: "Thumbnail",
      dataIndex: "thumbnail",
      render: (url: string) => url ? <img src={resolveUrl(url)} alt="" className="admin-project-thumbnail" /> : "—",
    },
    { title: "Title", dataIndex: "title" },
    {
      title: "Technologies",
      dataIndex: "technologies",
      render: (techs: string[]) =>
        (Array.isArray(techs) ? techs : []).map((t) => <Tag key={t}>{t}</Tag>),
    },
    {
      title: "Featured",
      dataIndex: "featured",
      render: (v: boolean) => (v ? <Tag color="gold">Yes</Tag> : <Tag>No</Tag>),
    },
    {
      title: "Actions",
      render: (_: unknown, record: Project) => (
        <Space>
          <Button aria-label="Edit project" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm title="Delete?" onConfirm={() => record._id && deleteMutation.mutate(record._id)}>
            <Button aria-label="Delete project" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Projects"
        subtitle="Manage the case studies and featured work on your portfolio."
        action={
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Add Project</Button>
        }
      />
      <div className="admin-table-scroll admin-data-panel">
        <Table
          size="small"
          rowKey="_id"
          columns={columns}
          dataSource={Array.isArray(data) ? data : []}
          loading={isLoading}
          scroll={{ x: 720 }}
        />
      </div>

      <Modal
        title={editing ? "Edit Project" : "New Project"}
        open={open}
        onCancel={() => {
          if (!uploading && !saving) setOpen(false);
        }}
        closable={!uploading && !saving}
        footer={null}
        width={600}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={onFinish} disabled={saving}>
          <Form.Item name="title" label="Title" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="description" label="Description" rules={[{ required: true }]}><TextArea rows={3} /></Form.Item>
          <Form.Item name="thumbnail" label="Thumbnail"><ImageUpload editableUrl onUploadingChange={trackUpload} /></Form.Item>
          <Form.Item name="technologies" label="Technologies (comma-separated)"><Input placeholder="React, Node.js" /></Form.Item>
          <Form.Item name="githubUrl" label="GitHub URL"><Input /></Form.Item>
          <Form.Item name="liveUrl" label="Live URL"><Input /></Form.Item>
          <Form.Item name="featured" label="Featured" valuePropName="checked"><Switch /></Form.Item>
          <Form.List name="images">
            {(fields, { add, remove, move }) => (
              <Space orientation="vertical" size="middle">
                {fields.map((field, index) => (
                  <Card key={field.key} size="small" title={`Gallery image ${index + 1}`} extra={
                    <Space size={2}>
                      <Button type="text" disabled={uploading || saving || index === 0} onClick={() => move(index, index - 1)}>Move up</Button>
                      <Button type="text" disabled={uploading || saving || index === fields.length - 1} onClick={() => move(index, index + 1)}>Move down</Button>
                      <Button
                        type="text"
                        danger
                        disabled={uploading || saving}
                        onClick={async () => {
                          const url = form.getFieldValue(["images", field.name]) as string | undefined;
                          remove(index);
                          await releaseGalleryImage(url);
                        }}
                      >
                        Remove
                      </Button>
                    </Space>
                  }>
                    <Form.Item name={field.name} style={{ marginBottom: 0 }}>
                      <ImageUpload editableUrl onUploadingChange={trackUpload} />
                    </Form.Item>
                  </Card>
                ))}
                <Button icon={<PlusOutlined />} onClick={() => add("")}>Add gallery image</Button>
              </Space>
            )}
          </Form.List>
          <div className="admin-form-footer">
            <Button type="primary" htmlType="submit" disabled={uploading} loading={saving}>{editing ? "Update" : "Create"}</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
