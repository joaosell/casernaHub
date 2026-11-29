import { CloseOutlined, HistoryOutlined } from "@ant-design/icons";
import { AutoComplete, Avatar, Button, Flex, Typography } from "antd";
import { useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { useRecentSearches } from "../hooks/useRecentSearches";
import { paths } from "../routes/paths";

export function HeaderSearch() {
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { recent, add, remove, clear } = useRecentSearches();
  const onHome = pathname === paths.home;
  const q = onHome ? (params.get("q") ?? "") : "";

  const [value, setValue] = useState(q);
  const [focused, setFocused] = useState(false);
  const selectedOption = useRef(false);
  const [syncedQ, setSyncedQ] = useState(q);
  if (syncedQ !== q) {
    setSyncedQ(q);
    setValue(q);
  }

  function search(text: string) {
    const term = text.trim();
    if (term) add(term);
    const next = new URLSearchParams(onHome ? params : undefined);
    if (term) next.set("q", term);
    else next.delete("q");
    const query = next.toString();
    navigate(query ? `${paths.home}?${query}` : paths.home);
  }

  const typed = value.trim().toLowerCase();
  const matches = recent.filter(
    (item) =>
      item.toLowerCase().includes(typed) && item.toLowerCase() !== typed,
  );
  const options = matches.length
    ? [
        {
          label: (
            <Flex justify="space-between" align="center">
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                Buscas recentes
              </Typography.Text>
              <Button
                type="link"
                size="small"
                onMouseDown={(event) => event.preventDefault()}
                onClick={clear}
              >
                Limpar
              </Button>
            </Flex>
          ),
          options: matches.map((item) => ({
            value: item,
            label: (
              <Flex align="center" gap={10}>
                <HistoryOutlined style={{ opacity: 0.55 }} />
                <Typography.Text ellipsis style={{ flex: 1 }}>
                  {item}
                </Typography.Text>
                <Button
                  type="text"
                  size="small"
                  icon={<CloseOutlined />}
                  aria-label={`Remover "${item}" do histórico`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={(event) => {
                    event.stopPropagation();
                    remove(item);
                  }}
                />
              </Flex>
            ),
          })),
        },
      ]
    : [];

  const align = focused || value ? "left" : "center";

  return (
    <AutoComplete
      size="large"
      variant="filled"
      allowClear
      placeholder="Buscar no CasernaHub"
      aria-label="Buscar no CasernaHub"
      prefix={
        <Avatar
          src="/favicon.png"
          alt=""
          shape="square"
          size={20}
          style={{ background: "transparent" }}
        />
      }
      value={value}
      options={options}
      onChange={setValue}
      onSelect={(selected: string) => {
        selectedOption.current = true;
        search(selected);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter") return;
        const input = event.target as HTMLInputElement;
        setTimeout(() => {
          if (!selectedOption.current) search(input.value);
          selectedOption.current = false;
          input.blur();
        });
      }}
      onClear={() => q && search("")}
      defaultActiveFirstOption={false}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{ width: "100%" }}
      styles={{
        root: { borderRadius: 999 },
        input: { textAlign: align },
        placeholder: { textAlign: align, flex: 1 },
      }}
    />
  );
}
