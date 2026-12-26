# Chat stacks: pinch the chat list, and people stay in sight

Pinch the chat list with two fingers. All channels fold into one row, all groups into another one.
People stay where they are. Spread your fingers, and the list is as it was.

[![The chat list before and after a pinch](Media/preview.jpg)](Media/demo.mp4)

* [Media/demo.mp4](Media/demo.mp4): the concept (1080×1080, 60 fps, loops)
* [Media/calm.mp4](Media/calm.mp4): the same story with an almost still camera
* [Media/interface.mp4](Media/interface.mp4): a plain screen recording, without the 3D phone

## Why

Channels write all day, and a message from a person sinks under them. Folders help, but they have to be made, filled and switched by hand,
and in "All Chats" everything is mixed again.

* **Pinch** anywhere in the list. The rows go into the stacks right under your fingers, and you can stop halfway and go back.
* **Tap a stack**, and it opens in its place. Tap again, and it closes.
* **Spread** two fingers, and the whole list returns.

A stack stands in the place of its newest chat, so the list does not jump. It shows whose message is the last one and how many are unread.

On a computer it is a pinch on the trackpad, or the wheel with Ctrl.

## Try it

Download [prototype.html](prototype.html) and open it in a browser, on a computer or on a phone. One file, works offline.

Build it yourself (Node 18+):

```sh
npm install
node build.mjs      # dist/chat-stacks.html
```

## Status

This is a **working standalone prototype** in TypeScript: every gesture and animation in the videos runs from this code.
It is not wired into a Telegram client yet, that would be the next step.

The chats are made up. The gesture, the stacks and the scrolling are live.

## How it could plug into Telegram iOS

The prototype follows the metrics and behaviour of the official sources (`4334a025cfdf`, 30 Nov 2026).

| Step | What is already there |
|---|---|
| What is a channel, a group, a person | The chat list knows it already: the filters of the folders use the same types |
| The list | `ChatListNode` gets two more kinds of rows, the stacks |
| The pinch | The list does not use two fingers for anything else now |

**What is open.** A mention in a group has to be seen on the stack. Pinned chats could stay outside. The app should remember how the list was left.

## Repository

| Path | What |
|---|---|
| `src/list.ts` | The list and the stacks |
| `src/chats.ts` | The chats in the prototype |
| `src/tabs.ts` | The tab bar |
| `src/main.ts` | Gestures |
| `src/motion.ts` | Exact springs, finger velocity, scrolling with inertia |
| `src/glass.ts`, `src/liquid.ts` | The glass of the buttons |
| `src/screen.ts` | Title bar and search |

## Good to know

* No libraries. The render loop sleeps when nothing moves.
* The chats and the people are made up. The authors of the photos are in [PHOTOS.md](PHOTOS.md).
* The icons and the sizes come from Telegram iOS, so the code is under [GPL-2.0](LICENSE).

Concept and design: [@waxe07](https://t.me/waxe07)
