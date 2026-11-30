import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  DeleteOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import {
  Alert,
  App,
  Button,
  Card,
  Flex,
  Form,
  Input,
  Modal,
  Popconfirm,
  Segmented,
  Table,
  Tag,
  Typography,
  type TableProps,
} from "antd";
import { useEffect, useState } from "react";
import {
  announcementsApi,
  type Announcement,
  type AnnouncementInput,
  type AnnouncementType,
} from "../../api/announcements";
import { errorMessage } from "../../api/client";
import { useFormSubmit } from "../../hooks/useFormSubmit";
import { colors } from "../../theme";

export function AnnouncementsTab() {
  const { message } = App.useApp();
  const [version, setVersion] = useState(0);
  const [loadedVersion, setLoadedVersion] = useState<number | null>(null);
  const [items, setItems] = useState<Announcement[]>();
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm<AnnouncementInput>();

  useEffect(() => {
    let active = true;
    announcementsApi
      .list()
      .then((list) => {
        if (!active) return;
        setItems(list);
        setLoadedVersion(version);
      })
      .catch((error: unknown) => {
        if (!active) return;
        message.error(errorMessage(error));
        setLoadedVersion(version);
      });
    return () => {
      active = false;
    };
  }, [version, message]);

  const { onFinish, submitting, formError, clearFormError } = useFormSubmit(
    form,
    async (values) => {
      await announcementsApi.create(values);
      message.success(
        values.type === "rule" ? "Regra adicionada." : "Aviso publicado.",
      );
      setOpen(false);
      setVersion((current) => current + 1);
    },
  );

  async function move(index: number, direction: -1 | 1) {
    if (!items) return;
    const current = items[index];
    const neighbor = items[index + direction];
    if (!neighbor || neighbor.type !== current.type) return;

    const next = [...items];
    next[index] = neighbor;
    next[index + direction] = current;
    const previous = items;
    setItems(next);

    try {
      const ids = next
        .filter((item) => item.type === current.type)
        .map((item) => item.id);
      await announcementsApi.reorder(ids);
    } catch (error) {
      setItems(previous);
      message.error(errorMessage(error));
    }
  }

  async function remove(item: Announcement) {
    try {
      await announcementsApi.remove(item.id);
      message.success(
        item.type === "rule" ? "Regra removida." : "Aviso removido.",
      );
      setVersion((current) => current + 1);
    } catch (error) {
      message.error(errorMessage(error));
    }
  }

  const columns: TableProps<Announcement>["columns"] = [
    {
      title: "Conteúdo",
      key: "content",
      render: (_, item) => (
        <Flex vertical>
          <Flex align="center" gap={8} wrap>
            <Typography.Text strong>{item.title}</Typography.Text>
            {item.type === "rule" ? (
              <Tag>Regra</Tag>
            ) : (
              <Tag color={colors.olive} variant="solid">
                Aviso
              </Tag>
            )}
          </Flex>
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            {item.content}
          </Typography.Text>
        </Flex>
      ),
    },
    {
      title: "Publicado em",
      dataIndex: "createdAt",
      width: 170,
      responsive: ["md"],
      render: (value: string) =>
        new Date(value).toLocaleDateString("pt-BR", { dateStyle: "medium" }),
    },
    {
      title: "Ordem",
      key: "order",
      width: 96,
      render: (_, item, index) => {
        const list = items ?? [];
        const canUp = index > 0 && list[index - 1]?.type === item.type;
        const canDown =
          index < list.length - 1 && list[index + 1]?.type === item.type;
        return (
          <Flex gap={2}>
            <Button
              type="text"
              size="small"
              icon={<ArrowUpOutlined />}
              disabled={!canUp}
              onClick={() => move(index, -1)}
              aria-label={`Subir ${item.title}`}
            />
            <Button
              type="text"
              size="small"
              icon={<ArrowDownOutlined />}
              disabled={!canDown}
              onClick={() => move(index, 1)}
              aria-label={`Descer ${item.title}`}
            />
          </Flex>
        );
      },
    },
    {
      key: "actions",
      width: 60,
      align: "right",
      render: (_, item) => (
        <Popconfirm
          title={`Remover "${item.title}"?`}
          okText="Remover"
          okButtonProps={{ danger: true }}
          cancelText="Cancelar"
          onConfirm={() => remove(item)}
        >
          <Button
            type="text"
            size="small"
            danger
            icon={<DeleteOutlined />}
            aria-label={`Remover ${item.title}`}
          />
        </Popconfirm>
      ),
    },
  ];

  return (
    <Card>
      <Flex
        justify="space-between"
        align="center"
        gap={16}
        wrap
        style={{ marginBottom: 16 }}
      >
        <Typography.Text type="secondary">
          Avisos e regras aparecem no painel lateral do fórum. Use as setas para
          mudar a ordem.
        </Typography.Text>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            clearFormError();
            setOpen(true);
          }}
        >
          Novo aviso ou regra
        </Button>
      </Flex>
      <Table<Announcement>
        rowKey="id"
        columns={columns}
        dataSource={items}
        loading={loadedVersion !== version}
        pagination={false}
      />
      <Modal
        open={open}
        title="Novo aviso ou regra"
        okText="Publicar"
        cancelText="Cancelar"
        okButtonProps={{ htmlType: "submit" }}
        confirmLoading={submitting}
        onCancel={() => setOpen(false)}
        destroyOnHidden
        modalRender={(dom) => (
          <Form
            form={form}
            layout="vertical"
            requiredMark={false}
            preserve={false}
            initialValues={{ type: "announcement" }}
            onFinish={onFinish}
            onValuesChange={clearFormError}
          >
            {dom}
          </Form>
        )}
      >
        <Form.Item name="type">
          <Segmented<AnnouncementType>
            options={[
              { value: "announcement", label: "Aviso" },
              { value: "rule", label: "Regra" },
            ]}
          />
        </Form.Item>
        <Form.Item
          label="Título"
          name="title"
          validateFirst
          rules={[
            { required: true, whitespace: true, message: "Informe o título" },
            {
              min: 3,
              max: 120,
              message: "O título deve ter entre 3 e 120 caracteres",
            },
          ]}
        >
          <Input maxLength={120} autoFocus />
        </Form.Item>
        <Form.Item
          label="Texto"
          name="content"
          rules={[
            { required: true, whitespace: true, message: "Informe o texto" },
          ]}
        >
          <Input.TextArea
            maxLength={1000}
            showCount
            autoSize={{ minRows: 3, maxRows: 8 }}
          />
        </Form.Item>
        {formError && (
          <Alert
            type="error"
            showIcon
            title={formError}
            style={{ marginBottom: 16 }}
          />
        )}
      </Modal>
    </Card>
  );
}
