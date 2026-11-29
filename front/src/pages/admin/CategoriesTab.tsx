import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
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
  Table,
  Tooltip,
  Typography,
  type TableProps,
} from "antd";
import { useEffect, useState } from "react";
import {
  categoriesApi,
  type Category,
  type CategoryInput,
} from "../../api/categories";
import { errorMessage } from "../../api/client";
import { useFormSubmit } from "../../hooks/useFormSubmit";
import { invalidateCategories } from "../../hooks/useCategories";

export function CategoriesTab() {
  const { message } = App.useApp();
  const [version, setVersion] = useState(0);
  const [loadedVersion, setLoadedVersion] = useState<number | null>(null);
  const [items, setItems] = useState<Category[]>();
  const [editor, setEditor] = useState<{ open: boolean; category?: Category }>({
    open: false,
  });
  const [form] = Form.useForm<CategoryInput>();

  useEffect(() => {
    let active = true;
    categoriesApi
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

  function refresh() {
    invalidateCategories();
    setVersion((current) => current + 1);
  }

  const { onFinish, submitting, formError, clearFormError } = useFormSubmit(
    form,
    async (values) => {
      const input = {
        name: values.name,
        description: values.description ?? null,
      };
      if (editor.category) {
        await categoriesApi.update(editor.category.id, input);
        message.success("Categoria atualizada.");
      } else {
        await categoriesApi.create(input);
        message.success("Categoria criada.");
      }
      setEditor((current) => ({ ...current, open: false }));
      refresh();
    },
  );

  function openEditor(category?: Category) {
    clearFormError();
    setEditor({ open: true, category });
  }

  async function remove(category: Category) {
    try {
      await categoriesApi.remove(category.id);
      message.success(`Categoria "${category.name}" removida.`);
      refresh();
    } catch (error) {
      message.error(errorMessage(error));
    }
  }

  const columns: TableProps<Category>["columns"] = [
    {
      title: "Categoria",
      key: "category",
      render: (_, item) => (
        <Flex vertical>
          <Typography.Text strong>{item.name}</Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            {item.description ?? "Sem descrição."}
          </Typography.Text>
        </Flex>
      ),
    },
    {
      title: "Tópicos",
      dataIndex: "topicsCount",
      width: 100,
      align: "center",
      responsive: ["sm"],
    },
    {
      key: "actions",
      width: 100,
      align: "right",
      render: (_, item) => (
        <Flex gap={4} justify="end">
          <Tooltip title="Editar">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              aria-label={`Editar ${item.name}`}
              onClick={() => openEditor(item)}
            />
          </Tooltip>
          {item.topicsCount > 0 ? (
            <Tooltip title="Não é possível remover: a categoria tem tópicos">
              <Button
                type="text"
                size="small"
                danger
                disabled
                icon={<DeleteOutlined />}
                aria-label={`Remover ${item.name}`}
              />
            </Tooltip>
          ) : (
            <Popconfirm
              title={`Remover "${item.name}"?`}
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
                aria-label={`Remover ${item.name}`}
              />
            </Popconfirm>
          )}
        </Flex>
      ),
    },
  ];

  return (
    <Card>
      <Flex justify="end" style={{ marginBottom: 16 }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => openEditor()}
        >
          Nova categoria
        </Button>
      </Flex>
      <Table<Category>
        rowKey="id"
        columns={columns}
        dataSource={items}
        loading={loadedVersion !== version}
        pagination={false}
      />
      <Modal
        open={editor.open}
        title={
          editor.category
            ? `Editar "${editor.category.name}"`
            : "Nova categoria"
        }
        okText={editor.category ? "Salvar" : "Criar categoria"}
        cancelText="Cancelar"
        okButtonProps={{ htmlType: "submit" }}
        confirmLoading={submitting}
        onCancel={() => setEditor((current) => ({ ...current, open: false }))}
        destroyOnHidden
        modalRender={(dom) => (
          <Form
            form={form}
            layout="vertical"
            requiredMark={false}
            preserve={false}
            initialValues={{
              name: editor.category?.name,
              description: editor.category?.description ?? "",
            }}
            onFinish={onFinish}
            onValuesChange={clearFormError}
          >
            {dom}
          </Form>
        )}
      >
        <Form.Item
          label="Nome"
          name="name"
          validateFirst
          rules={[
            { required: true, whitespace: true, message: "Informe o nome" },
            {
              min: 2,
              max: 60,
              message: "O nome deve ter entre 2 e 60 caracteres",
            },
          ]}
        >
          <Input maxLength={60} placeholder="Ex.: Paraquedismo" autoFocus />
        </Form.Item>
        <Form.Item label="Descrição" name="description">
          <Input.TextArea
            maxLength={300}
            showCount
            autoSize={{ minRows: 2, maxRows: 5 }}
            placeholder="Sobre o que são os tópicos desta categoria"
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
