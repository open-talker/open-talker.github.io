# Data model, version 1

**Status: proposed on 2026-12-24, waiting for the maintainer's OK.** Once agreed, `schemaVersion` is 1, and every later change follows the migration rules at the bottom and gets recorded in `docs/DECISIONS.md`.

All data lives in IndexedDB on the device. Images and audio are stored as Blobs in their own store, and other records point to them by id.

## What changed from the draft, and why

1. **Deleted boards, buttons, photos and recordings can come back.** They're marked `deletedAt` instead of being erased. This also stops a second tablet from bringing deleted things back during sync.
2. **Undo works for every layout change.** A `layoutChanges` record now keeps a copy of each button before and after. The draft lost a deleted button's contents, and could only describe one of the two buttons in a swap.
3. **The database itself refuses to put two buttons in one place.** It's not left to the app's code.
4. **Automatic backups have a home,** the new `backups` store.
5. **Starter buttons remember which starter word they came from** (`starterKey`), so an update can improve a built-in picture or clip without touching anything the family changed.
6. **Boards shared with other people never carry private data,** and that's written down as a rule.

Stores that only later phases need are added by a migration when that phase is built.

## Rules for every store

- `id` is a random UUID, so records made on two tablets never clash.
- Anything a family can change has `createdAt`, `updatedAt` and `deletedAt` (null while in use). Times are epoch milliseconds.
- Things that happened (`log`, `outcomes`, `contexts`) also keep `tzOffsetMin`, because time-of-day patterns are local. When these are deleted, they're erased for real, because they hold private patterns. Sync (Phase 8) will need to remember the erased ids, and only the ids, so another tablet can't bring them back.

## Stores

| Store | What it holds |
| --- | --- |
| `meta` | `schemaVersion`, `appVersion`, install date, last backup date |
| `profiles` | one record per communicator |
| `boards` | grids, scenes, schedules, first-then boards, choice boards |
| `buttons` | every button, with a fixed position on its board |
| `assets` | image and audio Blobs, with license and source |
| `log` | tap and speak events |
| `outcomes` | what happened after a request |
| `contexts` | context tag periods (meal, bath, car and so on) |
| `layoutChanges` | every move, swap, delete or resize made in Arrange mode |
| `edits` | edit history for labels, pictures, sounds and hiding |
| `messages` | message history and favorites |
| `focusLists` | saved Focus mode word lists |
| `goals` | communication goals and their targets |
| `clips` | voice clips made on this device. The built-in clips are files in `/audio`. |
| `aboutMe` | About Me facts, with a flag for which may go to AI |
| `sync` | device id and last-synced times |
| `lock` | the caregiver key (hashed), passkeys, recovery code hash, wrong-guess state |
| `backups` | the last 3 automatic backups, made before a migration, restore or import |
| `notes` | caregiver notes |
| `reports` | saved AI answers |
| `settings` | per-profile and app-wide settings |

## Records

```js
// profiles
{ id, name, ageRange: "6-9", homeBoardId, createdAt, updatedAt, deletedAt }

// boards
{
  id, profileId, name,
  kind: "grid" | "scene" | "schedule" | "firstThen" | "choice" | "story" | "keyboard",
  rows, cols,              // grid size; growing adds empty cells at the edges,
                           // shrinking is blocked while edge cells are in use
  backgroundAssetId,       // for scenes
  starterKey,              // which starter board this came from, or null
  createdAt, updatedAt, deletedAt
}

// buttons — position is permanent once placed
// A unique index on [boardId, row, col] makes a second button in the same place impossible.
// To swap two buttons, set one's place to null first, then move both, all in one transaction.
{
  id, boardId,
  row, col,                // never changed automatically; null only when deleted, or on a scene
  label,                   // what's shown
  speak,                   // what's spoken (defaults to label)
  wordType: "person" | "action" | "describe" | "thing" | "social" | "question" | "negation" | "other",
  color,                   // null = use the wordType color
  symbol: { kind: "bundled" | "photo" | "arasaac" | "none", ref, assetId },
  audioAssetId,            // recorded clip overrides text-to-speech
  action: "word" | "phrase" | "folder" | "home" | "back",
  opensBoardId,            // for folders
  hidden: false,           // hidden buttons keep their slot
  level: 1,                // starting level that reveals this button
  clipId,                  // a clip from the `clips` store; null = look for a built-in clip of `speak`
  lang,                    // for two-language boards
  hotspot: { x, y, w, h }, // scenes only, as fractions of the image
  starterKey,              // such as "home.want", or null for the family's own buttons
  createdAt, updatedAt, deletedAt
}

// assets
{ id, kind: "image" | "audio", blob, mime, source, license, attribution, createdAt, deletedAt }

// clips
{ id, voiceId, text, blob, mime, createdAt }

// log
{
  id, ts, tzOffsetMin, profileId, sessionId,
  type: "tap" | "speak" | "clear" | "backspace" | "openBoard" | "aiHelp",
  buttonId, label, boardId,
  message,                 // the full message, for "speak" events
  source: "independent" | "modeled" | "babble",
  aiOriginal,              // for "aiHelp": the message before AI help
  contextId                // the active context period, if any
}

// outcomes
{ id, logId, ts, tzOffsetMin, value: "accepted" | "refused" | "notAvailable" | "notNow" | "unclear", note }

// contexts
{ id, profileId, tag: "meal", startedAt, endedAt, tzOffsetMin }

// layoutChanges — one record per action, written only in Arrange mode
{
  id, ts, tzOffsetMin, boardId,
  type: "move" | "swap" | "delete" | "resize",
  before: [button, ...],   // full copies: one button for move and delete, two for swap, none for resize
  after: [button, ...],
  size: { from: { rows, cols }, to: { rows, cols } }   // resize only
}

// edits — label, picture, sound, color and hiding changes, which never touch position
{ id, ts, tzOffsetMin, boardId, buttonId, before: { ...changed fields }, after: { ...changed fields } }

// messages
{ id, profileId, text, parts: [{ label, speak, buttonId }], favorite: false, spokenCount, lastSpokenAt, createdAt, updatedAt, deletedAt }

// aboutMe
{ id, profileId, field, value, mayGoToAi: false, createdAt, updatedAt, deletedAt }

// settings — profileId is null for app-wide settings
{ key, profileId, value, updatedAt }

// backups
{ id, ts, reason: "migration" | "restore" | "import", schemaVersion, file /* Blob, in the backup file format below */ }

// lock — one record
{
  keyType: "pin" | "password",
  hash, salt, iterations,  // PBKDF2 via Web Crypto
  passkeys: [{ credentialId, publicKey, label, createdAt }],
  recoveryHash, recoverySalt,
  arrangeKey: null | { keyType, hash, salt, iterations },  // optional separate key
  failedAttempts, lockedUntil
}

// notes
{ id, profileId, ts, tzOffsetMin, text, tags: ["sleep", "sick"], updatedAt, deletedAt }

// reports
{ id, profileId, ts, template, rangeStart, rangeEnd, text, deletedAt }
```

## Backup file

One JSON file: `{ format: "open-talker-backup", schemaVersion, exportedAt, appVersion, data: { ...every store except `backups` }, assets: [{ id, mime, base64 }] }`.

- API keys are left out unless the caregiver opts in.
- Restoring an older `schemaVersion` runs the same migrations as an app update.
- Restoring never merges silently. It asks: replace everything, or add as a new profile.

## Board file, for sharing with other people

`{ format: "open-talker-board", schemaVersion, boards, buttons, assets }`, for the chosen boards only.

- It never includes the lock, log, outcomes, notes, reports, About Me or messages. A full backup does, so it's for the family only. A short PIN could be guessed from a backup file that falls into the wrong hands.
- Importing gives everything new ids and adds it as a new folder. It never changes existing boards.

## AI board format (for the paste-back loop)

Keep this small and stable, because AI models write it. The app fills in ids, colors and symbols.

```json
{
  "type": "board",
  "name": "Dentist visit",
  "rows": 3,
  "cols": 4,
  "buttons": [
    { "row": 0, "col": 0, "label": "open", "speak": "open", "wordType": "action", "symbolSearch": "open mouth" }
  ]
}
```

Validation rejects anything outside the grid, two buttons in one slot, and unknown fields. Error messages explain the problem in plain words.

## Migration rules

1. Bump `schemaVersion`.
2. Save an automatic backup before migrating.
3. Write the migration as a pure function from old data to new, and test it with a saved fixture of the old version.
4. Add a test proving every button's `boardId`, `row` and `col` are unchanged after migrating.
5. If a migration fails, restore the automatic backup and tell the caregiver in plain words.
