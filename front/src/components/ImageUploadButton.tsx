import { PaperClipOutlined, PictureOutlined } from "@ant-design/icons";
import { App, Button, Tooltip, Upload } from "antd";
import type { ReactNode } from "react";
import { useState } from "react";
import { errorMessage } from "../api/client";
import { uploadImage } from "../api/uploads";

interface ImageUploadButtonProps {
  onUploaded: (url: string) => void;
  size?: "small" | "middle" | "large";
  label?: string;
  iconOnly?: boolean;
  icon?: ReactNode;
  tooltip?: string;
}

export function ImageUploadButton({
  onUploaded,
  size = "small",
  label = "Imagem",
  iconOnly = false,
  icon,
  tooltip,
}: ImageUploadButtonProps) {
  const { message } = App.useApp();
  const [uploading, setUploading] = useState(false);

  const resolvedIcon =
    icon ?? (iconOnly ? <PaperClipOutlined /> : <PictureOutlined />);

  const control = (
    <Upload
      accept="image/png,image/jpeg,image/webp,image/gif"
      showUploadList={false}
      disabled={uploading}
      beforeUpload={(file) => {
        void (async () => {
          setUploading(true);
          try {
            const { url } = await uploadImage(file as File);
            onUploaded(url);
            message.success("Imagem anexada.");
          } catch (error) {
            message.error(errorMessage(error));
          } finally {
            setUploading(false);
          }
        })();
        return false;
      }}
    >
      <Button
        type="text"
        size={size}
        shape={iconOnly ? "circle" : "default"}
        icon={resolvedIcon}
        loading={uploading}
        aria-label={iconOnly ? (tooltip ?? "Anexar imagem") : undefined}
      >
        {iconOnly ? null : label}
      </Button>
    </Upload>
  );

  return tooltip ? <Tooltip title={tooltip}>{control}</Tooltip> : control;
}
