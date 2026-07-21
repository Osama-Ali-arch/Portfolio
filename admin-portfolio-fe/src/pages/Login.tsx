import { Card, Form, Input, Button, Typography, message } from "antd";
import { useNavigate } from "react-router-dom";
import { useLogin } from "../hooks/useAuth";

const { Title } = Typography;

export const Login = () => {
  const navigate = useNavigate();
  const login = useLogin();

  const onFinish = async (values: { username: string; password: string }) => {
    try {
      await login.mutateAsync(values);
      message.success("Welcome back!");
      navigate("/");
    } catch {
      message.error("Invalid credentials");
    }
  };

  return (
    <div className="login-page">
      <Card className="login-card">
        <Title level={3} className="login-card__title">
          Portfolio Admin
        </Title>
        <p className="login-card__subtitle">Sign in to manage your portfolio</p>
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="username" label="Username" rules={[{ required: true }]}>
            <Input size="large" />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true }]}>
            <Input.Password size="large" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={login.isPending}>
            Login
          </Button>
        </Form>
      </Card>
    </div>
  );
};
