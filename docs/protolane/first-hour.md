# Your first hour

From a new computer to a shared prototype. Keep the [cheat sheet](cheat-sheet.md) open beside you.

## Before you start (once, about 20 minutes)

1. **Ask your engineer for:** an invitation to the proceso-ai/focusdeck repository on GitHub (accept it from the email), and a Claude plan that includes Claude Code.
2. **Install the Claude app** from [claude.ai/download](https://claude.ai/download), open it from Applications and sign in.
3. **Download setup:** on GitHub open the proceso-ai/focusdeck repository, then `scripts`, `protolane`, `setup.sh`, and click **Download raw file**. It lands in Downloads.
4. **Run it in Terminal:** press Cmd+Space, type Terminal, press Return. Type `sh` and a space, drag `setup.sh` from Downloads into the window, press Return.
5. **Do each `todo` it lists**, then run it again (press the Up arrow, then Return). It installs what it can, signs you in to GitHub, copies the app into a folder called focusdeck in your home folder, and opens the app when everything is ready.
6. **Open the app in Claude:** in the Claude app click **Code**, pick **Local**, then **Open folder…** and choose the focusdeck folder. Leave **Worktree** off. When Claude offers to install the protolane plugin for this folder, say yes; then say "set me up": it should say nothing needed changing.

## 1. Brief

Say "here are my notes for <feature>" and paste them, attach the file, or give a link to the page. Claude asks at most three questions and saves the feature's brief, which every later step reads.

## 2. Start

Say "start <feature>". Claude makes your own copy of the app for this feature and opens the preview. The badge in the corner shows the feature name and how many things are faked.

## 3. Three instructions

Say what you want, one instruction at a time, and look at the preview after each:

1. "<Feature> needs its own page, like every other list in the app."
2. Correct something you see, for example "that tag should be amber, not red". Say yes when Claude asks "Save this as a rule?"
3. "Show me three ways to open one." Switch between them in the preview, then say "keep option B" (or whichever you like).

## 4. Checkpoint

Say "save a checkpoint called v1". Claude saves this version with screenshots. "Show my history" lists every checkpoint; "go back to v1" brings one back without losing later work.

## 5. Share

Say "share it". Claude sends your work and gives you a preview link and a three-line summary to paste into chat. If the link asks for a login, Claude says so.

## Claude app or Terminal

Checked 2026-11-28 against [Claude Code on desktop](https://code.claude.com/docs/en/desktop) and [Get started with the desktop app](https://code.claude.com/docs/en/desktop-quickstart).

**Use the Claude app's Code tab.** Its preview gives you:

| What                             | How                                                                                                                                                               |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The running app beside the chat  | The **Browser** pane shows the app at its local address; `.claude/launch.json` points it at the server "start" runs. You can click through it while Claude works. |
| Claude checks its own changes    | After an edit Claude takes screenshots, clicks and fills forms in the pane, and fixes what it finds (**Auto-verify changes** in the pane's ⋮ menu).               |
| Start and stop the app           | The **Dev servers** menu at the top of the Browser pane.                                                                                                          |
| Stay signed in                   | **Keep cookies** in the pane's ⋮ menu.                                                                                                                            |
| Pick up a session                | Click it in the sidebar, or type `/resume` to continue one started in Terminal.                                                                                   |
| Connectors for briefs            | **Customize → Connectors** (Notion, Google Drive and others); attach files and images to the chat.                                                                |
| A terminal when a step needs one | The **Terminal** pane (Ctrl+\`), in the app's folder.                                                                                                             |

**Only in a terminal** (Terminal, or the app's Terminal pane once the folder is open):

- **The first setup run.** The app opens a folder on your computer but cannot copy one from GitHub, so step 4 above runs in Terminal.
- **Installing Homebrew and signing in to GitHub.** Both wait for you to type (your Mac password, Return at each question); setup gives the exact line.
- **Changing Claude's permission rules.** `/permissions` is not available in the app; an engineer edits `.claude/settings.json`.
- **Scripted runs** (`claude -p`), which the app does not offer.

Keep **Worktree** off: a worktree is a separate copy of the folder and does not get the settings file, so the app cannot sign in there.
