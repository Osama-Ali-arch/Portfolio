import { useState } from "react";
import { Table, Button, Modal, Form, Input, InputNumber, Space, Popconfirm, message } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { academiaApi } from "../../api/endpoints";
import type { Academia as AcademiaType } from "../../types";

const { TextArea } = Input;

export const AcademiaPage = () => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AcademiaType | null>(null);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["academia"],
    queryFn: async () => (await academiaApi.getAll()).data.data,
  });

  const createMutation = useMutation({
    mutationFn: (values: AcademiaType) => academiaApi.create(values),
    onSuccess: () => { message.success("Created"); queryClient.invalidateQueries({ queryKey: ["academia"] }); setOpen(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: AcademiaType }) => academiaApi.update(id, values),
    onSuccess: () => { message.success("Updated"); queryClient.invalidateQueries({ queryKey: ["academia"] }); setOpen(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => academiaApi.delete(id),
    onSuccess: () => { message.success("Deleted"); queryClient.invalidateQueries({ queryKey: ["academia"] }); },
  });

  const columns = [
    { title: "Institute", dataIndex: "instituteName" },
    { title: "Degree", dataIndex: "degree" },
    { title: "Field", dataIndex: "fieldOfStudy" },
    { title: "Years", render: (_: unknown, r: AcademiaType) => `${r.startYear} - ${r.endYear ?? "Present"}` },
    {
      title: "Actions",
      render: (_: unknown, record: AcademiaType) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => { setEditing(record); form.setFieldsValue(record); setOpen(true); }} />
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
        <h2>Education</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditing(null); form.resetFields(); setOpen(true); }}>Add Entry</Button>
      </div>
      <div className="admin-table-scroll">
        <Table
          size="small"
          rowKey="_id"
          columns={columns}
          dataSource={Array.isArray(data) ? data : []}
          loading={isLoading}
          scroll={{ x: 640 }}
        />
      </div>
      <Modal title={editing ? "Edit Education" : "New Education"} open={open} onCancel={() => setOpen(false)} footer={null} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={(values) => editing?._id ? updateMutation.mutate({ id: editing._id, values }) : createMutation.mutate(values)}>
          <Form.Item name="instituteName" label="Institute" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="degree" label="Degree" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="fieldOfStudy" label="Field of Study" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="startYear" label="Start Year" rules={[{ required: true }]}><InputNumber style={{ width: "100%" }} /></Form.Item>
          <Form.Item name="endYear" label="End Year"><InputNumber style={{ width: "100%" }} /></Form.Item>
          <Form.Item name="grade" label="Grade"><Input /></Form.Item>
          <Form.Item name="description" label="Description"><TextArea rows={2} /></Form.Item>
          <Button type="primary" htmlType="submit">Save</Button>
        </Form>
      </Modal>
    </div>
  );
};
