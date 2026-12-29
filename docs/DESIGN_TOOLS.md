# Design tools

Plugins (Impeccable, Frontend Design, UI UX Pro Max, Unslop) are declared in `.claude/settings.json`, and the
shadcn and 21st MCP servers in `.mcp.json`. Claude Code asks you to approve them when you open the project.
Impeccable adds hooks that check UI files after each edit; on first use it downloads its engine from its
GitHub releases (checksum-verified).

The rest installs per machine (a new cloud session needs these again):

```bash
npx skills add nutlope/hallmark -g -a claude-code
npx skills add https://github.com/Leonxlnx/taste-skill --skill design-taste-frontend -g -a claude-code
npx skills add https://github.com/mattpocock/skills --skill prototype -g -a claude-code
claude mcp add chrome-devtools --scope user -- npx -y chrome-devtools-mcp@latest --no-usage-statistics --no-performance-crux
git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack
cd ~/.claude/skills/gstack && ./setup --pack core,design
```

21st MCP needs an API key from https://21st.dev/settings/api-keys. On your own machine, set
`API_KEY_21ST` in your shell before starting Claude Code. In a cloud session, save it as a network
secret for `21st.dev` (header `x-api-key`). Never commit it or paste it into chat.
