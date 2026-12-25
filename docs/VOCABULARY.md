# Starter vocabulary

Every starter word, with its picture and its place, is in `js/starter-boards.js`: 9 boards and 145 different words.

## Where the words come from

The home board starts from the **Universal Core vocabulary**: 36 words chosen by the Center for Literacy and Disability Studies at the University of North Carolina at Chapel Hill, for Project Core. License: CC BY 4.0, so credit them on the About screen. Checked on 2026-12-24 at https://www.med.unc.edu/healthsciences/clds/universal-core-vocabulary/

> all, can, different, do, finished, get, go, good, he, help, here, I, in, it, like, look, make, more, not, on, open, put, same, she, some, stop, that, turn, up, want, what, when, where, who, why, you

`SPEC.md` needs these too, and they aren't in the Universal Core:

| Word | Why |
| --- | --- |
| yes, no | Answering and refusing. "Maybe" joins them on the one-tap Yes / No board. |
| hurt | Pain and illness. |
| break | Asking for a pause. |
| I don't know | So nobody has to pick the nearest wrong word. "Something else" comes later. |

The Universal Core's "finished" is labeled "all done" here, which is what many families say.

## Rules for places

1. **A word never moves.** `tests/fixtures/starter-places.json` holds every place, and a test fails if one changes.
2. **Start with few, big buttons.** Every board has 6 rows and 8 columns, split into 12 blocks of 2 by 2. Level 1 shows one button in each block, level 2 shows up to two, and level 3 will show all four. A button grows into the empty places in its own block, so it always covers its own place.
3. **Each word lives in one place**, so the way to it is always the same. The only exception is the Yes / No board.
4. New words go into empty places. Add the word, its picture and its place, then run `tools/make-clips.py`, listen to it in all four voices, and run `tools/make-file-list.mjs`.

## The home board

**Bold** shows from level 1 (12 buttons), plain from level 2 (24), and *italic* places are saved for level 3 (48), which isn't built yet. Folders are marked with ▸.

| | | | | | | | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| I | **want** | **go** | look | **more** | different | **Food ▸** | People ▸ |
| *it* | *get* | *make* | *open* | *that* | *some* | *Clothes ▸* | *About Me ▸* |
| you | **like** | **stop** | not | **all done** | break | **Drinks ▸** | Feelings ▸ |
| *he* | *do* | *turn* | *put* | *good* | *same* | *Animals ▸* | *School ▸* |
| yes | **help** | **hurt** | Body ▸ | **Bathroom ▸** | no | **Play ▸** | Places ▸ |
| *she* | *can* | *in* | *on* | *up* | *all* | *here* | *Questions ▸* |

The question words (what, when, where, who, why) will go in Questions.

**Still to do:** ask a speech-language pathologist to check the boards before other families start learning them.

## Pictures

Look at every picture before using it. A matching name isn't enough. In Mulberry, `cross` is a religious cross, `cracker` is a Christmas cracker, `chips` are fries and `crisps` are potato chips.

There's nothing suitable yet for all, can, do, he, she and it. Find or draw them before level 3.
