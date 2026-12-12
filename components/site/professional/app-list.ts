export const APP_LIST = [
  { name: "Ghostty", what: "terminal" },
  { name: "Claude", what: "ai assistant" },
  { name: "Cursor", what: "code editor" },
  { name: "Notion", what: "notes and docs" },
  { name: "Google Chrome", what: "browser" },
  { name: "OrbStack", what: "containers" },
  { name: "Notion Calendar", what: "calendar" },
  { name: "Spotify", what: "music" },
  { name: "Raycast", what: "launcher" },
  { name: "Slack", what: "team chat" },
  { name: "Linear", what: "issues" },
] as const

export type AppName = (typeof APP_LIST)[number]["name"]
