import { useState } from "react";
import { Button, Input, Space, Upload, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import axios from "axios";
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

async function releaseUnused(url?: string) {
  const target = url?.trim();
  if (!target || !/^https?:\/\/res\.cloudinary\.com\//i.test(target)) return;
  try {
    await uploadApi.delete(target);
  } catch {
    // Keep UI usable if cleanup fails; save-time cleanup still runs on the backend.
  }
}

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
            const previous = value?.trim();
            try {
              const res = await uploadApi.upload(file as File);
              onChange?.(res.data.url);
              if (previous && previous !== res.data.url) {
                await releaseUnused(previous);
              }
              message.success(res.data.reused ? "Existing file reused" : "Uploaded");
              onSuccess?.(res.data);
            } catch (error) {
              const status = axios.isAxiosError(error) ? error.response?.status : undefined;
              const apiMessage = axios.isAxiosError(error)
                ? (error.response?.data as { message?: string } | undefined)?.message
                : undefined;
              message.error(
                status === 409
                  ? apiMessage || "File already exists"
                  : apiMessage || "Upload failed"
              );
              onError?.(error instanceof Error ? error : new Error("Upload failed"));
            } finally {
              setUploading(false);
              onUploadingChange?.(false);
            }
          }}
        >
          <Button id={editableUrl ? undefined : id} icon={<UploadOutlined />} loading={uploading}>{label}</Button>
        </Upload>
        {defaultSrc && value && (
          <Button
            type="text"
            disabled={uploading}
            onClick={async () => {
              const previous = value;
              onChange?.("");
              await releaseUnused(previous);
            }}
          >
            Use default image
          </Button>
        )}
        {!defaultSrc && value && (
          <Button
            type="text"
            danger
            disabled={uploading}
            onClick={async () => {
              const previous = value;
              onChange?.("");
              await releaseUnused(previous);
            }}
          >
            Remove image
          </Button>
        )}
      </Space>
    </Space>
  );
};
