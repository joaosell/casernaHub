import { Flex, Input } from "antd";
import type {
  ChangeEventHandler,
  FocusEventHandler,
  KeyboardEventHandler,
} from "react";
import { ImageAttachments } from "./ImageAttachments";
import { ImageUploadButton } from "./ImageUploadButton";

interface ImageTextFieldProps {
  value?: string;
  onChange?: ChangeEventHandler<HTMLTextAreaElement>;
  onBlur?: FocusEventHandler<HTMLTextAreaElement>;
  id?: string;
  attachments: string[];
  onAttach: (url: string) => void;
  onRemove: (index: number) => void;
  placeholder?: string;
  minRows?: number;
  maxRows?: number;
  maxLength?: number;
  autoFocus?: boolean;
  onKeyDown?: KeyboardEventHandler<HTMLTextAreaElement>;
}

export function ImageTextField({
  value,
  onChange,
  onBlur,
  id,
  attachments,
  onAttach,
  onRemove,
  placeholder,
  minRows = 4,
  maxRows = 16,
  maxLength,
  autoFocus,
  onKeyDown,
}: ImageTextFieldProps) {
  return (
    <Flex vertical gap={10}>
      <span style={{ position: "relative", display: "block" }}>
        <Input.TextArea
          id={id}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoSize={{ minRows, maxRows }}
          maxLength={maxLength}
          autoFocus={autoFocus}
          onKeyDown={onKeyDown}
          style={{ paddingRight: 44 }}
        />
        <span style={{ position: "absolute", bottom: 8, right: 8, zIndex: 1 }}>
          <ImageUploadButton
            iconOnly
            tooltip="Anexar imagem"
            onUploaded={onAttach}
          />
        </span>
      </span>
      <ImageAttachments images={attachments} onRemove={onRemove} />
    </Flex>
  );
}
