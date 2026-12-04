# Cheat sheet: the ten things you type or say

Type these to Claude in the Claude app's **Code** tab (or in Terminal after `claude`), in the focusdeck folder. Plain words work as well as the commands in brackets.

1. **"Set me up"** (`/protolane:setup`). Checks this computer, fixes what it can, tells you exactly what to do for the rest, then opens the app. Safe to run any time: on a ready computer it changes nothing.
2. **"Here are my notes for spare parts"** (`/protolane:brief`). Paste notes, attach a file or give a page link. Claude asks at most three questions and saves the feature's brief.
3. **"Start spare parts"** (`/protolane:start`). Your own copy of the app for this feature, with the preview open. Saying it again later picks the feature back up.
4. **Say what you want, in your words.** "Spare parts need their own page, like every other list in the app." Missing data is faked for you, and the badge in the corner counts the fakes.
5. **Correct it.** "That tag should be amber, not red." Answer yes to "Save this as a rule?" and it never comes back.
6. **"Show me three ways to open a spare part"** (`/protolane:variants`). Switch between them in the preview; then "keep option B".
7. **"Save a checkpoint called v1"** (`/protolane:checkpoint`). A named version with screenshots. "Show my history" (`/protolane:history`) lists them.
8. **"Share it"** (`/protolane:share`). Sends your work and gives you a link plus a three-line summary to paste into chat.
9. **Pick up where you left off.** In the Claude app, click the session in the sidebar (or type `/resume`), then ask "where am I?" (`/protolane:status`): feature, preview, unsaved work, last checkpoint.
10. **Something looks broken.** Say "something looks broken" and what you see: Claude checks the app and fixes it. Still wrong? "Go back to v1" (`/protolane:restore`) brings a checkpoint back and keeps your later work as its own checkpoint. "Set me up" fixes a computer that stopped working.

When the design is done: **"Hand it over"** (`/protolane:handover`) writes the page engineers build from, and **"Make this reusable"** (`/protolane:promote`) adds a new pattern to the design system on your branch, which goes to engineering with your handover.

You never need git, and you never touch sign-in, permissions, payments or the database: Claude says when something belongs to engineering and offers a faked version.
