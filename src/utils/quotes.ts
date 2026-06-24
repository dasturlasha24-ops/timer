/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MotivationalQuote } from '../types';

export const quotes: MotivationalQuote[] = [
  {
    id: '1',
    textUz: "Vaqtingizni boshqara olmasangiz, hayotingizni boshqara olmaysiz.",
    textEn: "If you cannot manage your time, you cannot manage your life.",
    author: "Robin Sharma"
  },
  {
    id: '2',
    textUz: "Diqqat - bu muvaffaqiyatning asosi. Har bir daqiqani qadrlang.",
    textEn: "Focus is the cornerstone of success. Value every single minute.",
    author: "Anonim"
  },
  {
    id: '3',
    textUz: "Kichik qadamlar katta maqsadlarga olib boradi. Hozir boshlang.",
    textEn: "Small steps lead to great achievements. Begin right now.",
    author: "Lao Tzu"
  },
  {
    id: '4',
    textUz: "O'z vaqtingizni biron foydali ishga sarflash - kelajakka kiritilgan eng yaxshi investitsiyadir.",
    textEn: "Spending your time on something useful is the best investment in your future.",
    author: "Benjamin Franklin"
  },
  {
    id: '5',
    textUz: "Diqqatni jamlash kuchi barcha imkonsiz narsalarni imkonli qiladi.",
    textEn: "The power of concentration makes all impossible things possible.",
    author: "Nikola Tesla"
  },
  {
    id: '6',
    textUz: "Ertangi kunning muvaffaqiyati bugungi tayyorgarlikka bog'liq.",
    textEn: "The secret of success tomorrow is preparation today.",
    author: "Malcolm X"
  },
  {
    id: '7',
    textUz: "Chalg'ituvchi narsalardan qoching, maqsad sari dadil qadam tashlang.",
    textEn: "Ignore distractions, take bold steps towards your goal.",
    author: "Steve Jobs"
  }
];

export function getRandomQuote(): MotivationalQuote {
  const index = Math.floor(Math.random() * quotes.length);
  return quotes[index];
}
