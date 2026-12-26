import espresso from '../assets/espresso.webp';
import hannah from '../assets/hannah.webp';
import julia from '../assets/julia.webp';
import lamps from '../assets/lamps.webp';
import leo from '../assets/leo.webp';
import neon from '../assets/neon.webp';
import plants from '../assets/plants.webp';
import room from '../assets/room.webp';
import shelves from '../assets/shelves.webp';
import swatch from '../assets/swatch.webp';
import tiles from '../assets/tiles.webp';
import tomas from '../assets/tomas.webp';
import walls from '../assets/walls.webp';

export type Kind = 'person' | 'channel' | 'group';
export type Chat = { kind: Kind; name: string; note: string; when: string; unread?: number; picture?: string; colors?: [string, string] };
// Colours of chats without a photo are from AvatarNode of Telegram iOS.
const RED: [string, string] = ['#ff885e', '#ff516a'], GREEN: [string, string] = ['#a0de7e', '#54cb68'], BLUE: [string, string] = ['#72d5fd', '#2a9ef1'], PINK: [string, string] = ['#e0a2f3', '#d669ed'];

/** The people and the chats are made up. */
export const CHATS: Chat[] = [
  { kind: 'person', name: 'Julia Berg', note: 'Can you look at the contract today?', when: '14:20', unread: 1, picture: julia },
  { kind: 'channel', name: 'Design Weekly', note: 'Twelve posters worth a look', when: '14:19', unread: 1204, picture: swatch },
  { kind: 'channel', name: 'City News', note: 'No trams in the centre on Sunday', when: '14:18', unread: 348, picture: lamps },
  { kind: 'person', name: 'Leo Marten', note: 'The chairs are ordered', when: '14:02', picture: leo },
  { kind: 'channel', name: 'Market Notes', note: 'What changed this morning', when: '13:58', unread: 2130, picture: neon },
  { kind: 'group', name: 'Hotel lobby', note: 'Tomas: The floor is finished', when: '13:40', unread: 56, picture: room },
  { kind: 'channel', name: 'Tile Factory', note: 'New glazes are in stock', when: '13:31', unread: 97, picture: tiles },
  { kind: 'channel', name: 'Coffee Guide', note: 'Five places near the station', when: '13:12', unread: 64, picture: espresso },
  { kind: 'group', name: 'Office plants', note: 'Hannah: Who waters them in January?', when: '12:47', unread: 31, picture: plants },
  { kind: 'person', name: 'Mom', note: 'Did you get home all right?', when: '12:30', unread: 2, colors: PINK },
  { kind: 'group', name: 'Our building', note: 'Paul: The water is off until noon', when: '11:58', unread: 12, picture: walls },
  { kind: 'person', name: 'Tomas Weber', note: 'Thanks, see you on Friday', when: '11:05', picture: tomas },
  { kind: 'channel', name: 'Type Daily', note: 'A new grotesque', when: '10:40', unread: 18, picture: shelves },
  { kind: 'person', name: 'Hannah Lind', note: 'Call me when you are free', when: '10:12', picture: hannah },
  { kind: 'person', name: 'Paul Novak', note: 'The keys are at the front desk', when: '09:41', colors: BLUE },
  { kind: 'person', name: 'Nora Blake', note: 'See you on Sunday', when: 'Fri', colors: GREEN },
  { kind: 'person', name: 'Max Stein', note: 'The meeting moved to Thursday', when: 'Thu', colors: RED },
];
export const STACKS: { kind: Kind; name: string }[] = [{ kind: 'channel', name: 'Channels' }, { kind: 'group', name: 'Groups' }];
