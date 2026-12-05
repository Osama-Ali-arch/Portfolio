import { Alert, Button, Form, Input } from "antd";
import { ExternalLink, KeyRound, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLogin } from "../hooks/useAuth";
import { publicSiteUrl } from "../site";

export const Login = () => {
  const navigate = useNavigate();
  const login = useLogin();

  const onFinish = async (values: { username: string; password: string }) => {
    try {
      await login.mutateAsync(values);
      navigate("/", { replace: true });
    } catch {
      // The mutation exposes the failure beside the form.
    }
  };

  return (
    <main className="login-page">
      <div className="login-layout">
        <section className="login-brand" aria-label="Portfolio admin">
          <div className="login-brand__identity"><span className="admin-brand__mark" aria-hidden="true">OA</span> Osama Ali</div>
          <div>
            <p>Portfolio admin</p>
            <strong>Manage your portfolio.</strong>
          </div>
          <a href={publicSiteUrl} target="_blank" rel="noreferrer"><ExternalLink size={17} aria-hidden="true" /> View portfolio</a>
        </section>
        <section className="login-card" aria-labelledby="sign-in">
          <h1 id="sign-in" className="admin-heading">Sign in</h1>
          <p>Use your admin account to continue.</p>
          {login.isError && <Alert type="error" showIcon title="Sign-in failed. Check your credentials and try again." />}
          <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
            <Form.Item name="username" label="Username" rules={[{ required: true, message: "Enter your username." }]}>
              <Input size="large" autoComplete="username" prefix={<UserRound size={17} aria-hidden="true" />} />
            </Form.Item>
            <Form.Item name="password" label="Password" rules={[{ required: true, message: "Enter your password." }]}>
              <Input.Password size="large" autoComplete="current-password" prefix={<KeyRound size={17} aria-hidden="true" />} />
            </Form.Item>
            <Button type="primary" htmlType="submit" block size="large" loading={login.isPending}>Sign in</Button>
          </Form>
        </section>
      </div>
    </main>
  );
};
