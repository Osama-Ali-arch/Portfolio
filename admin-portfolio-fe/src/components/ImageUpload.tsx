import { Upload, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { uploadApi } from "../api/endpoints";
import { resolveUrl } from "../api/client";

interface ImageUploadProps {
  value?: string;
  onChange?: (url: string) => void;
  label?: string;
}

export const ImageUpload = ({ value, onChange, label = "Upload Image" }: ImageUploadProps) => {
  return (
    <div>
      {value && (
        <img
          src={resolveUrl(value)}
          alt="preview"
          style={{ maxWidth: 200, maxHeight: 120, objectFit: "cover", marginBottom: 8, borderRadius: 8 }}
        />
      )}
      <Upload
        showUploadList={false}
        customRequest={async ({ file, onSuccess, onError }) => {
          try {
            const res = await uploadApi.upload(file as File);
            onChange?.(res.data.url);
            message.success("Uploaded");
            onSuccess?.(res.data);
          } catch {
            message.error("Upload failed");
            onError?.(new Error("Upload failed"));
          }
        }}
      >
        <button type="button" style={{ border: 0, background: "none", cursor: "pointer" }}>
          <UploadOutlined /> {label}
        </button>
      </Upload>
    </div>
  );
};
