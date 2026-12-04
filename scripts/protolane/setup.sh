#!/bin/sh
# Gets a designer's Mac ready for this app, once per designer (the protolane setup skill): tools and versions, GitHub
# sign-in, its permissions (scopes) and repo access, dependencies, the settings file, then opens the preview. Installs what it can
# (Homebrew, `gh auth setup-git`, dependencies); for the rest prints `todo:` lines with exact steps. Plain sh, no Node
# needed: run outside a checkout (a downloaded copy), it clones the repo into the home folder first.
# Prints `key: value` lines; `changed:` says what this run changed, `nothing` on a ready machine.
# Exit 0 ready and the preview open, 1 something to do (the todo lines). The values below are written by adopt.
set -u
repo=proceso-ai/focusdeck
name=focusdeck
app=.
pm=pnpm
install='pnpm install --frozen-lockfile --silent'
settings=example
settings_keys=''
env_file=.env
here=$(cd "$(dirname "$0")/../.." && pwd)
changed=''
todo=0
missing=''

say() { printf '%s: %s\n' "$1" "$2"; }
fixed() { changed="${changed:+$changed; }$1"; }
need() {
  todo=$((todo + 1))
  say todo "$1"
}
has() { command -v "$1" >/dev/null 2>&1; }
stop_if_todo() {
  [ "$todo" -eq 0 ] && return
  say result "$todo to do: do the steps above, then run setup again"
  exit 1
}
brew_get() { has brew && brew install --quiet "$@" >/dev/null 2>&1; }
node_major() { node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0; }
chrome() { [ -x "${CHROME_PATH:-}" ] || [ -x '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' ] || [ -x /usr/bin/google-chrome ]; }
tool() {
  if has brew; then
    need "$1: Homebrew could not install it; type brew install $2 in Terminal to see why"
  else
    need "$1: setup installs it once Homebrew is ready (see below)"
    missing=yes
  fi
}

say setup "checking this computer for $name"

if [ "$(uname)" = Darwin ] && ! /usr/bin/xcode-select -p >/dev/null 2>&1; then
  /usr/bin/xcode-select --install >/dev/null 2>&1
  need "Apple's developer tools (they include git): a window has opened; click Install, wait until it says done"
elif has git; then
  say git "$(git --version | sed 's/^git version //')"
else
  need 'git: install it from https://git-scm.com/downloads'
fi

if [ "$(node_major)" -lt 22 ] && brew_get node; then fixed 'installed Node'; fi
if [ "$(node_major)" -ge 22 ]; then
  say node "$(node --version), npm $(npm --version 2>/dev/null)"
else
  tool 'Node 22 or later, which runs the app' node
fi

if ! has gh && brew_get gh; then fixed 'installed the GitHub app (gh)'; fi
if has gh; then
  say gh "$(gh --version | sed -n 's/^gh version \([^ ]*\).*/\1/p')"
else
  tool 'gh, the GitHub app that share and handover use' gh
fi

if ! chrome && brew_get --cask google-chrome; then fixed 'installed Google Chrome'; fi
if chrome; then
  say chrome 'found (checkpoint screenshots use it)'
elif has brew; then
  need 'Google Chrome, for checkpoint screenshots: download it from https://www.google.com/chrome/, open the file and drag Chrome into Applications'
else
  tool 'Google Chrome, for checkpoint screenshots' '--cask google-chrome'
fi

if [ "$pm" != npm ] && ! has "$pm" && has npm && npm install --global --silent "$pm" >/dev/null 2>&1; then fixed "installed $pm"; fi
if [ "$pm" != npm ] && has "$pm"; then
  say "$pm" "$("$pm" --version)"
elif [ "$pm" != npm ] && has npm; then
  need "$pm, which installs the app's parts: in Terminal type npm install --global $pm and press Return"
fi

if [ -n "$missing" ] && [ -x /opt/homebrew/bin/brew ]; then
  need "Homebrew is installed but Terminal cannot find it: paste this into Terminal and press Return: echo 'eval \"\$(/opt/homebrew/bin/brew shellenv)\"' >> ~/.zprofile && eval \"\$(/opt/homebrew/bin/brew shellenv)\""
elif [ -n "$missing" ]; then
  need 'Homebrew, which installs the tools above: open https://brew.sh, copy the line under "Install Homebrew", paste it into Terminal and press Return, type your Mac password when asked, then paste the lines it shows under "Next steps"'
fi
stop_if_todo

if ! gh auth status --hostname github.com >/dev/null 2>&1 && [ -t 0 ] && [ -t 1 ]; then
  gh auth login --hostname github.com --git-protocol https --web --scopes workflow && fixed 'signed you in to GitHub'
fi
if gh auth status --hostname github.com >/dev/null 2>&1; then
  say github "signed in as $(gh api user --jq .login)"
  scopes=$(gh api --include user 2>/dev/null | tr -d '\r' | sed -n 's/^[Xx]-[Oo][Aa]uth-[Ss]copes: //p')
  lacking=''
  for scope in repo workflow; do
    case ", $scopes," in *", $scope,"*) ;; *) lacking="${lacking:+$lacking,}$scope" ;; esac
  done
  if [ -z "$scopes" ]; then
    say scopes 'not listed (a fine-grained token): it needs contents, pull requests and workflows, read and write'
  elif [ -n "$lacking" ]; then
    need "GitHub permission ($lacking) that share and handover need: in Terminal type gh auth refresh --hostname github.com --scopes $lacking and press Return, then paste the code it shows into the GitHub page that opens"
  else
    say scopes "$scopes"
  fi
else
  need 'GitHub sign-in: in Terminal type gh auth login --web --git-protocol https --scopes workflow and press Return, press Return at each question, then paste the code it shows into the GitHub page that opens'
fi
stop_if_todo

if [ ! -f "$here/protolane.config.json" ]; then
  here="$HOME/$name"
  if [ -e "$here" ] && [ ! -d "$here/.git" ]; then
    need "a folder called $name is already in your home folder and is not the app: rename it"
  elif [ ! -e "$here" ] && gh repo clone "$repo" "$here" -- -q >/dev/null 2>&1; then
    fixed "copied the app into a folder called $name in your home folder"
  elif [ ! -e "$here" ]; then
    need "access to $repo: ask your engineer to invite your GitHub account to it, then accept the invitation in your email"
  fi
  stop_if_todo
fi
cd "$here" || exit 1
say folder "$here"

access() { GIT_TERMINAL_PROMPT=0 git ls-remote -q origin HEAD >/dev/null 2>&1; }
if ! access && gh auth setup-git >/dev/null 2>&1 && access; then fixed 'let git use your GitHub sign-in'; fi
permission=$(gh repo view "$repo" --json viewerPermission --jq .viewerPermission 2>/dev/null)
case "$permission" in
  ADMIN | MAINTAIN | WRITE) access && say repo "$repo, you can send work to it" ;;
  READ | TRIAGE) need "permission to send work to $repo: ask your engineer to give your GitHub account write access" ;;
  *) need "access to $repo: ask your engineer to invite your GitHub account to it, then accept the invitation in your email" ;;
esac
access || [ -z "$permission" ] || need 'git cannot reach GitHub: in Terminal type gh auth setup-git and press Return'

log="$(git rev-parse --absolute-git-dir)/setup-install.log"
cd "$here/$app" || exit 1
if [ -d node_modules ] && [ node_modules -nt package.json ]; then
  say dependencies installed
elif sh -c "$install" >"$log" 2>&1; then
  fixed "installed the app's dependencies"
  say dependencies 'installed now'
else
  need "the app's dependencies did not install; an engineer can see why in $log"
fi

has_keys() {
  for k in $settings_keys; do grep -qE "^$k=." "$env_file" 2>/dev/null || return 1; done
}
case "$settings" in
  downloads)
    if [ ! -f "$env_file" ] && [ -f "$HOME/Downloads/$name.env" ]; then
      cp "$HOME/Downloads/$name.env" "$env_file" && chmod 600 "$env_file" && fixed "moved $name.env from Downloads into the app as its settings file"
    fi
    if has_keys; then
      say settings 'found'
      grep -qE '^PROTOTYPE_EMAIL=.' "$env_file" || say warning 'the settings file has no test account, so checkpoint screenshots show the sign-in page'
    else
      need "the app's settings file: ask your engineer for $name.env, save it in your Downloads folder"
    fi
    ;;
  example)
    if [ ! -f "$env_file" ] && [ -f .env.example ]; then cp .env.example "$env_file" && fixed "made the app's settings file from its example"; fi
    if has_keys; then say settings 'found'; else need "the app's settings file $env_file lacks $settings_keys: ask your engineer"; fi
    ;;
  *) say settings 'none needed' ;;
esac

if [ "$(curl -s -o /dev/null -m 3 -w '%{http_code}' http://localhost:6006/mcp 2>/dev/null)" = 200 ]; then
  say storybook 'running, so Claude looks up component props there'
else
  say storybook 'not running, so Claude reads component code instead (its storybook script starts it)'
fi
stop_if_todo

node "$here/scripts/protolane/feature.mjs" preview || exit 1
say changed "${changed:-nothing, this computer was already ready}"
