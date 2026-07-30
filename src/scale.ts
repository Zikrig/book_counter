import { LString, L } from "./i18n";

/**
 * Progressive volume scale — everyday stuff + familiar franchises.
 * Thresholds ≈ English text length (words × ~6).
 */
export interface Milestone {
  id: string;
  chars: number;
  title: LString;
  author: LString;
  object: LString;
  joke: LString;
}

export const MILESTONES: readonly Milestone[] = [
  {
    id: "long-tweet",
    chars: 280,
    title: { en: "A Tweet", ru: "Твит" },
    author: { en: "X", ru: "X" },
    object: { en: "a tweet", ru: "твит" },
    joke: {
      en: "The timeline already knows.",
      ru: "Лента уже в курсе.",
    },
  },
  {
    id: "newspaper-brief",
    chars: 2_500,
    title: { en: "A Newspaper Brief", ru: "Газетная заметка" },
    author: { en: "The press", ru: "Пресса" },
    object: {
      en: "an average newspaper brief",
      ru: "среднюю газетную заметку",
    },
    joke: {
      en: "Perfect with morning coffee.",
      ru: "Как раз под утренний кофе.",
    },
  },
  {
    id: "school-essay",
    chars: 12_000,
    title: { en: "A School Essay", ru: "Школьное сочинение" },
    author: { en: "Homework", ru: "Домашка" },
    object: {
      en: "a school essay",
      ru: "школьное сочинение",
    },
    joke: {
      en: "They asked for five pages. You brought a novella.",
      ru: "Просили пять страниц — вышла повесть.",
    },
  },
  {
    id: "rick-morty",
    chars: 50_000,
    title: { en: "Rick and Morty", ru: "«Рик и Морти»" },
    author: {
      en: "Dan Harmon & Justin Roiland",
      ru: "Дэн Хармон и Джастин Ройланд",
    },
    object: {
      en: "an episode of Rick and Morty",
      ru: "серию «Рика и Морти»",
    },
    joke: {
      en: "Don't blink — the credits are coming.",
      ru: "Не моргай: титры уже близко.",
    },
  },
  {
    id: "gilgamesh",
    chars: 80_000,
    title: { en: "The Epic of Gilgamesh", ru: "Эпос о Гильгамеше" },
    author: { en: "Anonymous", ru: "Неизвестен" },
    object: {
      en: "the Epic of Gilgamesh",
      ru: "эпос о Гильгамеше",
    },
    joke: {
      en: "Immortality not included.",
      ru: "Бессмертие в комплект не входит.",
    },
  },
  {
    id: "batman-v-superman",
    chars: 120_000,
    title: { en: "Batman v Superman", ru: "«Бэтмен против Супермена»" },
    author: { en: "DC", ru: "DC" },
    object: {
      en: "Batman v Superman",
      ru: "«Бэтмен против Супермена»",
    },
    joke: {
      en: "Martha!",
      ru: "Martha!",
    },
  },
  {
    id: "onegin",
    chars: 180_000,
    title: { en: "Eugene Onegin", ru: "«Евгений Онегин»" },
    author: { en: "Alexander Pushkin", ru: "Александр Пушкин" },
    object: {
      en: "Eugene Onegin",
      ru: "«Евгения Онегина»",
    },
    joke: {
      en: "Tatyana is still writing that letter.",
      ru: "Татьяна всё ещё пишет то письмо.",
    },
  },
  {
    id: "gatsby",
    chars: 280_000,
    title: { en: "The Great Gatsby", ru: "«Великий Гэтсби»" },
    author: { en: "F. Scott Fitzgerald", ru: "Ф. Скотт Фицджеральд" },
    object: {
      en: "The Great Gatsby",
      ru: "«Великого Гэтсби»",
    },
    joke: {
      en: "So we beat on, boats against the merge conflicts.",
      ru: "И так мы гребём против merge-конфликтов.",
    },
  },
  {
    id: "nineteen84",
    chars: 530_000,
    title: { en: "1984", ru: "«1984»" },
    author: { en: "George Orwell", ru: "Джордж Оруэлл" },
    object: { en: "1984", ru: "«1984»" },
    joke: {
      en: "Big Brother says hi.",
      ru: "Большой Брат передаёт привет.",
    },
  },
  {
    id: "nyt-weekday",
    chars: 650_000,
    title: { en: "The New York Times", ru: "The New York Times" },
    author: { en: "The New York Times", ru: "The New York Times" },
    object: {
      en: "The New York Times",
      ru: "The New York Times",
    },
    joke: {
      en: "All the news that's fit to print.",
      ru: "Все новости, достойные печати.",
    },
  },
  {
    id: "got-book1",
    chars: 1_800_000,
    title: { en: "A Game of Thrones", ru: "«Игра престолов»" },
    author: { en: "George R. R. Martin", ru: "Джордж Р. Р. Мартин" },
    object: {
      en: "A Game of Thrones",
      ru: "«Игру престолов»",
    },
    joke: {
      en: "Winter is coming.",
      ru: "Зима близко.",
    },
  },
  {
    id: "war-peace",
    chars: 3_500_000,
    title: { en: "War and Peace", ru: "«Война и мир»" },
    author: { en: "Leo Tolstoy", ru: "Лев Толстой" },
    object: {
      en: "War and Peace",
      ru: "«Войну и мир»",
    },
    joke: {
      en: "And Pierre still hasn't figured it out.",
      ru: "А Пьер всё ещё ничего не понял.",
    },
  },
  {
    id: "hp-series",
    chars: 6_500_000,
    title: { en: "Harry Potter", ru: "«Гарри Поттер»" },
    author: { en: "J. K. Rowling", ru: "Дж. К. Роулинг" },
    object: {
      en: "Harry Potter",
      ru: "«Гарри Поттера»",
    },
    joke: {
      en: "Mischief managed?",
      ru: "Шалость удалась?",
    },
  },
  {
    id: "proust",
    chars: 7_500_000,
    title: {
      en: "In Search of Lost Time",
      ru: "«В поисках утраченного времени»",
    },
    author: { en: "Marcel Proust", ru: "Марсель Пруст" },
    object: {
      en: "In Search of Lost Time",
      ru: "«В поисках утраченного времени»",
    },
    joke: {
      en: "One bite of a madeleine — seven volumes later…",
      ru: "Один кусочек madeline — и семь томов спустя…",
    },
  },
  {
    id: "wikipedia-fanfic",
    chars: 10_000_000,
    title: { en: "Wikipedia", ru: "Википедия" },
    author: { en: "Everyone", ru: "Все вместе" },
    object: { en: "Wikipedia", ru: "Википедию" },
    joke: {
      en: "Touch grass?",
      ru: "Может, на улицу?",
    },
  },
] as const;

export function milestoneTitle(m: Milestone): string {
  return L(m.title);
}

export function milestoneAuthor(m: Milestone): string {
  return L(m.author);
}

export function milestoneObject(m: Milestone): string {
  return L(m.object);
}

export function milestoneJoke(m: Milestone): string {
  return L(m.joke);
}

export function formatChars(n: number): string {
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    const s = Number.isInteger(m) ? String(m) : m.toFixed(1);
    return `${s}M`;
  }
  if (n >= 1_000) {
    return `${Math.round(n / 1_000)}k`;
  }
  return String(n);
}

export function currentMilestone(totalChars: number): Milestone | undefined {
  let current: Milestone | undefined;
  for (const m of MILESTONES) {
    if (totalChars >= m.chars) {
      current = m;
    } else {
      break;
    }
  }
  return current;
}

export function nextMilestone(totalChars: number): Milestone | undefined {
  return MILESTONES.find((m) => totalChars < m.chars);
}
