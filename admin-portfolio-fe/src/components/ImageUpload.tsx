import { useState } from "react";
import { Button, Input, Space, Upload, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { uploadApi } from "../api/endpoints";
import { resolveUrl } from "../api/client";

interface ImageUploadProps {
  id?: string;
  value?: string;
  onChange?: (url: string) => void;
  label?: string;
  defaultSrc?: string;
  editableUrl?: boolean;
  onUploadingChange?: (uploading: boolean) => void;
}

const imageTypes = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];

export const ImageUpload = ({ id, value, onChange, label = "Upload Image", defaultSrc, editableUrl, onUploadingChange }: ImageUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const path = value?.trim();
  const preview = path && /^(?:https?:\/\/|\/(?!\/))/i.test(path) ? resolveUrl(path) : defaultSrc;

  return (
    <Space orientation="vertical" align="start">
      {preview && (
        <img
          src={preview}
          alt="Image preview"
          style={{ maxWidth: 200, maxHeight: 120, objectFit: "contain", borderRadius: 8 }}
        />
      )}
      {editableUrl && <Input id={id} aria-label="Image URL" placeholder="Paste an image URL" value={value ?? ""} disabled={uploading} onChange={(event) => onChange?.(event.target.value)} />}
      <Space wrap>
        <Upload
          accept={imageTypes.join(",")}
          beforeUpload={(file) => {
            if (imageTypes.includes(file.type)) return true;
            message.error("Choose a JPG, PNG, WebP, or SVG image");
            return Upload.LIST_IGNORE;
          }}
          disabled={uploading}
          showUploadList={false}
          customRequest={async ({ file, onSuccess, onError }) => {
            setUploading(true);
            onUploadingChange?.(true);
            try {
              const res = await uploadApi.upload(file as File);
              onChange?.(res.data.url);
              message.success("Uploaded");
              onSuccess?.(res.data);
            } catch {
              message.error("Upload failed");
              onError?.(new Error("Upload failed"));
            } finally {
              setUploading(false);
              onUploadingChange?.(false);
            }
          }}
        >
          <Button id={editableUrl ? undefined : id} icon={<UploadOutlined />} loading={uploading}>{label}</Button>
        </Upload>
        {defaultSrc && value && (
          <Button type="text" disabled={uploading} onClick={() => onChange?.("")}>Use default image</Button>
        )}
      </Space>
    </Space>
  );
};
