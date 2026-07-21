import { useState } from "react";
import { Table, Button, Modal, Form, Input, Slider, Space, Popconfirm, message } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { skillsApi } from "../../api/endpoints";
import type { Skill } from "../../types";

export const Skills = () => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Skill | null>(null);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["skills"],
    queryFn: async () => (await skillsApi.getAll()).data.data,
  });

  const createMutation = useMutation({
    mutationFn: (values: Skill) => skillsApi.create(values),
    onSuccess: () => { message.success("Skill created"); queryClient.invalidateQueries({ queryKey: ["skills"] }); setOpen(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: Skill }) => skillsApi.update(id, values),
    onSuccess: () => { message.success("Skill updated"); queryClient.invalidateQueries({ queryKey: ["skills"] }); setOpen(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => skillsApi.delete(id),
    onSuccess: () => { message.success("Deleted"); queryClient.invalidateQueries({ queryKey: ["skills"] }); },
  });

  const openCreate = () => { setEditing(null); form.resetFields(); form.setFieldsValue({ level: 50 }); setOpen(true); };
  const openEdit = (record: Skill) => { setEditing(record); form.setFieldsValue(record); setOpen(true); };

  const onFinish = (values: Skill) => {
    if (editing?._id) updateMutation.mutate({ id: editing._id, values });
    else createMutation.mutate(values);
  };

  const columns = [
    { title: "Name", dataIndex: "name" },
    { title: "Category", dataIndex: "category" },
    { title: "Level", dataIndex: "level", render: (v: number) => `${v}%` },
    {
      title: "Actions",
      render: (_: unknown, record: Skill) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm title="Delete?" onConfirm={() => record._id && deleteMutation.mutate(record._id)}>
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="admin-page-toolbar">
        <h2>Skills</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Add Skill</Button>
      </div>
      <div className="admin-table-scroll">
        <Table
          size="small"
          rowKey="_id"
          columns={columns}
          dataSource={Array.isArray(data) ? data : []}
          loading={isLoading}
          scroll={{ x: 480 }}
        />
      </div>
      <Modal title={editing ? "Edit Skill" : "New Skill"} open={open} onCancel={() => setOpen(false)} footer={null} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="category" label="Category" rules={[{ required: true }]}><Input placeholder="Frontend, Backend, etc." /></Form.Item>
          <Form.Item name="level" label="Level"><Slider min={0} max={100} /></Form.Item>
          <Form.Item name="icon" label="Icon name"><Input placeholder="optional" /></Form.Item>
          <Button type="primary" htmlType="submit">Save</Button>
        </Form>
      </Modal>
    </div>
  );
};
