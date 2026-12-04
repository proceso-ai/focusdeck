# Your first hour

From a new computer to a shared prototype. Keep the [cheat sheet](cheat-sheet.md) open beside you.

## Before you start (once, about 20 minutes)

Nobody else sets anything up: your own Claude does it, on your own copy of the app, and nothing reaches the live app until you hand a design over.

1. **Have ready:** access to the proceso-ai/focusdeck repository on GitHub with permission to send work (accept the invitation from the email), a Claude plan that includes Claude Code, and the protolane kit zip.
2. **Install the Claude app** from [claude.ai/download](https://claude.ai/download), open it from Applications and sign in.
3. **Unpack the kit:** double-click the zip in Downloads.
4. **Paste the prompt:** in the Claude app click **Code**, pick **Local**, open the unpacked kit folder, and paste the text of its `paste-in-prompt.md`. Claude installs the protolane plugin from the kit, copies the app into a folder called focusdeck in your home folder, and says what to do next.
5. **Open the app in Claude:** **Open folder…** and choose the focusdeck folder. Leave **Worktree** off. Say "set me up": Claude sets the kit up on your first feature's own branch, checks your computer and GitHub sign-in, and opens the app. Do each step it lists, then say "set me up" again.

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

- **Adding a GitHub permission.** If setup asks for one (`workflow`, which handover needs), it gives the exact line to type in Terminal.
- **Installing Homebrew and signing in to GitHub.** Both wait for you to type (your Mac password, Return at each question); setup gives the exact line.
- **Changing Claude's permission rules.** `/permissions` is not available in the app; setup and start keep yours in `.claude/settings.local.json`, on this computer only.
- **Scripted runs** (`claude -p`), which the app does not offer.

Keep **Worktree** off: a worktree is a separate copy of the folder and does not get the settings file, so the app cannot sign in there.
