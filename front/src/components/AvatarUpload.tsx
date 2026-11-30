import {
  CameraOutlined,
  DeleteOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import { App, Button, Flex, Upload } from "antd";
import { useState } from "react";
import { errorMessage } from "../api/client";
import { uploadImage } from "../api/uploads";
import { UserAvatar } from "./UserAvatar";

const SIZE = 96;

interface AvatarUploadProps {
  name: string;
  value: string | null;
  onChange: (url: string | null) => void;
}

export function AvatarUpload({ name, value, onChange }: AvatarUploadProps) {
  const { message } = App.useApp();
  const [uploading, setUploading] = useState(false);

  return (
    <Flex
      style={{ position: "relative", width: SIZE, height: SIZE, flex: "none" }}
    >
      <Upload
        accept="image/png,image/jpeg,image/webp,image/gif"
        showUploadList={false}
        disabled={uploading}
        beforeUpload={(file) => {
          void (async () => {
            setUploading(true);
            try {
              const { url } = await uploadImage(file as File);
              onChange(url);
            } catch (error) {
              message.error(errorMessage(error));
            } finally {
              setUploading(false);
            }
          })();
          return false;
        }}
      >
        <Flex
          align="flex-end"
          justify="center"
          aria-label={
            value ? "Alterar foto de perfil" : "Adicionar foto de perfil"
          }
          style={{
            position: "relative",
            width: SIZE,
            height: SIZE,
            borderRadius: "50%",
            overflow: "hidden",
            cursor: uploading ? "default" : "pointer",
          }}
        >
          <UserAvatar name={name} src={value} size={SIZE} />
          <Flex
            align="center"
            justify="center"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: "36%",
              background: "rgba(0, 0, 0, 0.5)",
              color: "#fff",
              fontSize: 16,
            }}
          >
            {uploading ? <LoadingOutlined /> : <CameraOutlined />}
          </Flex>
        </Flex>
      </Upload>
      {value && !uploading && (
        <Button
          danger
          shape="circle"
          size="small"
          icon={<DeleteOutlined />}
          aria-label="Excluir foto"
          onClick={() => onChange(null)}
          style={{ position: "absolute", top: -4, right: -4 }}
        />
      )}
    </Flex>
  );
}
