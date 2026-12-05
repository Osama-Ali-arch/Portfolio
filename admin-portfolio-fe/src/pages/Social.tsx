import { PageHeader } from "../components/PageHeader";
import { useState } from "react";
import { Table, Button, Modal, Form, Input, Space, Popconfirm, message } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { socialApi } from "../api/endpoints";
import type { SocialIcon } from "../types";
import { getLinkProps, linkUrlValidator } from "../utils/linkUrl";

export const Social = () => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SocialIcon | null>(null);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["social"],
    queryFn: async () => (await socialApi.getAll()).data.data,
  });

  const createMutation = useMutation({
    mutationFn: (values: SocialIcon) => socialApi.create(values),
    onSuccess: () => { message.success("Created"); queryClient.invalidateQueries({ queryKey: ["social"] }); setOpen(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: SocialIcon }) => socialApi.update(id, values),
    onSuccess: () => { message.success("Updated"); queryClient.invalidateQueries({ queryKey: ["social"] }); setOpen(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => socialApi.delete(id),
    onSuccess: () => { message.success("Deleted"); queryClient.invalidateQueries({ queryKey: ["social"] }); },
  });

  const columns = [
    { title: "Platform", dataIndex: "platform" },
    { title: "URL", dataIndex: "url", ellipsis: true, render: (url: string) => (
      <a href={url} {...getLinkProps(url)}>{url}</a>
    ) },
    { title: "Icon", dataIndex: "icon" },
    {
      title: "Actions",
      render: (_: unknown, record: SocialIcon) => (
        <Space>
          <Button aria-label="Edit social link" icon={<EditOutlined />} onClick={() => { setEditing(record); form.setFieldsValue(record); setOpen(true); }} />
          <Popconfirm title="Delete?" onConfirm={() => record._id && deleteMutation.mutate(record._id)}>
            <Button aria-label="Delete social link" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Social Links"
        subtitle="Manage the external profiles visitors can reach from your portfolio."
        action={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditing(null); form.resetFields(); setOpen(true); }}>Add Link</Button>
        }
      />
      <div className="admin-table-scroll admin-data-panel">
        <Table
          size="small"
          rowKey="_id"
          columns={columns}
          dataSource={Array.isArray(data) ? data : []}
          loading={isLoading}
          scroll={{ x: 560 }}
        />
      </div>
      <Modal title={editing ? "Edit Link" : "New Link"} open={open} onCancel={() => setOpen(false)} footer={null} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={(values) => editing?._id ? updateMutation.mutate({ id: editing._id, values }) : createMutation.mutate(values)}>
          <Form.Item name="platform" label="Platform" rules={[{ required: true }]}><Input placeholder="GitHub, LinkedIn..." /></Form.Item>
          <Form.Item
            name="url"
            label="URL"
            rules={[{ required: true, validator: linkUrlValidator }]}
          >
            <Input placeholder="https://github.com/you or mailto:email@example.com" />
          </Form.Item>
          <Form.Item name="icon" label="Icon name"><Input placeholder="github, linkedin..." /></Form.Item>
          <Button type="primary" htmlType="submit">Save</Button>
        </Form>
      </Modal>
    </div>
  );
};
