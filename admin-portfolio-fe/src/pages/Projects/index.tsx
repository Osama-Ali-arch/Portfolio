import { PageHeader } from "../../components/PageHeader";
import { useState } from "react";
import { Table, Button, Modal, Form, Input, Switch, Tag, Space, Popconfirm, message } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectsApi } from "../../api/endpoints";
import { ImageUpload } from "../../components/ImageUpload";
import { resolveUrl } from "../../api/client";
import type { Project } from "../../types";

const { TextArea } = Input;

export const Projects = () => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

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

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ featured: false, technologies: [], images: [] });
    setOpen(true);
  };

  const openEdit = (record: Project) => {
    setEditing(record);
    form.setFieldsValue({ ...record, technologies: record.technologies.join(", ") });
    setOpen(true);
  };

  const onFinish = (values: Record<string, unknown>) => {
    const payload: Project = {
      ...values,
      technologies: String(values.technologies || "").split(",").map((t: string) => t.trim()).filter(Boolean),
      images: values.images ? String(values.images).split(",").map((t: string) => t.trim()).filter(Boolean) : [],
      featured: Boolean(values.featured),
    } as Project;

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
        onCancel={() => setOpen(false)}
        footer={null}
        width={600}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="title" label="Title" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="description" label="Description" rules={[{ required: true }]}><TextArea rows={3} /></Form.Item>
          <Form.Item name="thumbnail" label="Thumbnail"><ImageUpload /></Form.Item>
          <Form.Item name="technologies" label="Technologies (comma-separated)"><Input placeholder="React, Node.js" /></Form.Item>
          <Form.Item name="githubUrl" label="GitHub URL"><Input /></Form.Item>
          <Form.Item name="liveUrl" label="Live URL"><Input /></Form.Item>
          <Form.Item name="featured" label="Featured" valuePropName="checked"><Switch /></Form.Item>
          <Form.Item name="images" label="Extra Images (comma-separated URLs)"><Input /></Form.Item>
          <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
            {editing ? "Update" : "Create"}
          </Button>
        </Form>
      </Modal>
    </div>
  );
};
