export const paths = {
  home: "/",
  login: "/login",
  register: "/cadastro",
  admin: "/moderacao",
  topic: (id: number) => `/topicos/${id}`,
  topicPattern: "/topicos/:id",
  profile: (username: string) => `/u/${username}`,
  profilePattern: "/u/:username",
} as const;
