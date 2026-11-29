export const paths = {
  home: "/",
  login: "/login",
  register: "/cadastro",
  admin: "/moderacao",
  profile: (username: string) => `/u/${username}`,
  profilePattern: "/u/:username",
} as const;
