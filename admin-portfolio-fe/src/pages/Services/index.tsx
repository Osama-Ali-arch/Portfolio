import { PageHeader } from "../../components/PageHeader";
import { useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Space,
  Popconfirm,
  message,
  Switch,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { servicesApi } from "../../api/endpoints";
import type { Service } from "../../types";

const { TextArea } = Input;

export const ServicesPage = () => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["services"],
    queryFn: async () => (await servicesApi.getAll()).data.data,
  });

  const createMutation = useMutation({
    mutationFn: (values: Service) => servicesApi.create(values),
    onSuccess: () => {
      message.success("Service created");
      queryClient.invalidateQueries({ queryKey: ["services"] });
      setOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: Service }) =>
      servicesApi.update(id, values),
    onSuccess: () => {
      message.success("Service updated");
      queryClient.invalidateQueries({ queryKey: ["services"] });
      setOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => servicesApi.delete(id),
    onSuccess: () => {
      message.success("Deleted");
      queryClient.invalidateQueries({ queryKey: ["services"] });
    },
  });

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ order: 0, featured: false });
    setOpen(true);
  };

  const openEdit = (record: Service) => {
    setEditing(record);
    form.setFieldsValue(record);
    setOpen(true);
  };

  const onFinish = (values: Service) => {
    if (editing?._id) updateMutation.mutate({ id: editing._id, values });
    else createMutation.mutate(values);
  };

  const columns = [
    { title: "Title", dataIndex: "title" },
    {
      title: "Description",
      dataIndex: "description",
      ellipsis: true,
    },
    { title: "Icon", dataIndex: "icon", render: (v?: string) => v || "—" },
    { title: "Order", dataIndex: "order", width: 80 },
    {
      title: "Featured",
      dataIndex: "featured",
      width: 90,
      render: (v: boolean) => (v ? "Yes" : "No"),
    },
    {
      title: "Actions",
      render: (_: unknown, record: Service) => (
        <Space>
          <Button aria-label="Edit service" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm
            title="Delete?"
            onConfirm={() => record._id && deleteMutation.mutate(record._id)}
          >
            <Button aria-label="Delete service" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Services"
        subtitle="Manage the services listed on your portfolio."
        action={
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            Add Service
          </Button>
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
        title={editing ? "Edit Service" : "New Service"}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="title" label="Title" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Description" rules={[{ required: true }]}>
            <TextArea rows={3} />
          </Form.Item>
          <Form.Item name="icon" label="Icon key">
            <Input placeholder="e.g. layers, layout, server" />
          </Form.Item>
          <Form.Item name="order" label="Order" rules={[{ required: true }]}>
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="featured" label="Featured" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Button type="primary" htmlType="submit">
            Save
          </Button>
        </Form>
      </Modal>
    </div>
  );
};
