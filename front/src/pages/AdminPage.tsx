import { CheckCircleOutlined, StopOutlined } from "@ant-design/icons";
import {
  App,
  Button,
  Card,
  Flex,
  Input,
  Popconfirm,
  Select,
  Table,
  Tabs,
  Tag,
  Typography,
  type TableProps,
} from "antd";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { adminApi, type AdminUser } from "../api/admin";
import type { UserType } from "../api/auth";
import { errorMessage } from "../api/client";
import type { Page } from "../api/types";
import { useAuth } from "../auth/auth-context";
import { UserAvatar } from "../components/UserAvatar";
import { ROLE_LABELS } from "../utils/roles";

export function AdminPage() {
  const [params, setParams] = useSearchParams();
  const tabs = [{ key: "usuarios", label: "Usuários", children: <UsersTab /> }];
  const activeTab =
    tabs.find((tab) => tab.key === params.get("aba"))?.key ?? "usuarios";

  return (
    <>
      <Typography.Title level={2} style={{ marginBottom: 4 }}>
        Painel de moderação
      </Typography.Title>
      <Typography.Paragraph type="secondary">
        Gerencie usuários, remova conteúdo que viole as regras e publique avisos
        para a comunidade.
      </Typography.Paragraph>
      <Tabs
        activeKey={activeTab}
        onChange={(key) =>
          setParams(key === "usuarios" ? {} : { aba: key }, { replace: true })
        }
        destroyOnHidden
        items={tabs}
      />
    </>
  );
}

function UsersTab() {
  const { user: me } = useAuth();
  const { message } = App.useApp();
  const [query, setQuery] = useState({ q: "", page: 1 });
  const [loadedQuery, setLoadedQuery] = useState<typeof query | null>(null);
  const [data, setData] = useState<Page<AdminUser> | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    adminApi
      .users({ ...query, pageSize: 15 })
      .then((result) => {
        if (!active) return;
        setData(result);
        setLoadedQuery(query);
      })
      .catch((error: unknown) => {
        if (!active) return;
        message.error(errorMessage(error));
        setLoadedQuery(query);
      });
    return () => {
      active = false;
    };
  }, [query, message]);

  async function update(
    target: AdminUser,
    input: { type?: UserType; suspended?: boolean },
  ) {
    setPendingId(target.id);
    try {
      const updated = await adminApi.updateUser(target.id, input);
      setData(
        (current) =>
          current && {
            ...current,
            items: current.items.map((item) =>
              item.id === updated.id ? updated : item,
            ),
          },
      );
      message.success(
        input.suspended === undefined
          ? `@${updated.username} agora é ${ROLE_LABELS[updated.type].toLowerCase()}.`
          : input.suspended
            ? `@${updated.username} foi suspenso.`
            : `@${updated.username} foi reativado.`,
      );
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setPendingId(null);
    }
  }

  const columns: TableProps<AdminUser>["columns"] = [
    {
      title: "Usuário",
      key: "user",
      render: (_, item) => (
        <Flex align="center" gap="small">
          <UserAvatar name={item.name} size={32} />
          <Flex vertical style={{ minWidth: 0 }}>
            <Typography.Text strong>{item.name}</Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 13 }}>
              @{item.username} · {item.email}
            </Typography.Text>
          </Flex>
        </Flex>
      ),
    },
    {
      title: "Cadastro",
      dataIndex: "createdAt",
      width: 170,
      responsive: ["md"],
      render: (value: string) =>
        new Date(value).toLocaleDateString("pt-BR", { dateStyle: "medium" }),
    },
    {
      title: "Papel",
      key: "type",
      width: 170,
      render: (_, item) =>
        item.id === me?.id ? (
          ROLE_LABELS[item.type]
        ) : (
          <Select<UserType>
            size="small"
            value={item.type}
            style={{ width: 150 }}
            disabled={pendingId === item.id}
            onChange={(type) => void update(item, { type })}
            options={(["member", "moderator", "admin"] as const).map(
              (type) => ({ value: type, label: ROLE_LABELS[type] }),
            )}
          />
        ),
    },
    {
      title: "Situação",
      key: "status",
      width: 110,
      render: (_, item) =>
        item.suspendedAt ? (
          <Tag color="error">Suspenso</Tag>
        ) : (
          <Tag color="success">Ativo</Tag>
        ),
    },
    {
      key: "actions",
      width: 130,
      align: "right",
      render: (_, item) =>
        item.id !== me?.id &&
        (item.suspendedAt ? (
          <Button
            size="small"
            icon={<CheckCircleOutlined />}
            loading={pendingId === item.id}
            onClick={() => void update(item, { suspended: false })}
          >
            Reativar
          </Button>
        ) : (
          <Popconfirm
            title={`Suspender @${item.username}?`}
            description="A conta não poderá mais entrar nem publicar."
            okText="Suspender"
            okButtonProps={{ danger: true }}
            cancelText="Cancelar"
            onConfirm={() => update(item, { suspended: true })}
          >
            <Button
              size="small"
              danger
              icon={<StopOutlined />}
              loading={pendingId === item.id}
            >
              Suspender
            </Button>
          </Popconfirm>
        )),
    },
  ];

  return (
    <Card>
      <Input.Search
        placeholder="Buscar por nome, usuário ou e-mail"
        allowClear
        onSearch={(value) => setQuery({ q: value.trim(), page: 1 })}
        style={{ maxWidth: 380, marginBottom: 16 }}
      />
      <Table<AdminUser>
        rowKey="id"
        columns={columns}
        dataSource={data?.items}
        loading={loadedQuery !== query}
        scroll={{ x: 640 }}
        pagination={{
          current: query.page,
          pageSize: 15,
          total: data?.total,
          onChange: (page) => setQuery((current) => ({ ...current, page })),
          showSizeChanger: false,
        }}
      />
    </Card>
  );
}
