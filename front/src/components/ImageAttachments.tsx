import { CloseOutlined } from "@ant-design/icons";
import { Button, Flex, Image } from "antd";
import { colors } from "../theme";

interface ImageAttachmentsProps {
  images: string[];
  onRemove: (index: number) => void;
  size?: number;
}

export function ImageAttachments({
  images,
  onRemove,
  size = 78,
}: ImageAttachmentsProps) {
  if (images.length === 0) return null;
  return (
    <Flex wrap gap={8}>
      {images.map((url, index) => (
        <Flex key={`${url}-${index}`} style={{ position: "relative" }}>
          <Image
            src={url}
            alt="Imagem anexada"
            width={size}
            height={size}
            style={{
              objectFit: "cover",
              borderRadius: 6,
              border: `1px solid ${colors.border}`,
            }}
          />
          <Button
            size="small"
            danger
            shape="circle"
            icon={<CloseOutlined />}
            aria-label="Remover imagem"
            onClick={() => onRemove(index)}
            style={{ position: "absolute", top: -8, right: -8, zIndex: 2 }}
          />
        </Flex>
      ))}
    </Flex>
  );
}
