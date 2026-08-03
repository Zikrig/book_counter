import { LString, L } from "./i18n";

/**
 * Progressive volume scale — everyday stuff + familiar franchises.
 * Thresholds ≈ English text length (words × ~6), checked against
 * published word-count / dialogue-density sources where possible.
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
    id: "superman-first",
    // ~95 words/page × 13 pages (Golden Age samples) ≈ 7.5k chars
    chars: 7_200,
    title: {
      en: "Action Comics #1",
      ru: "Action Comics №1",
    },
    author: {
      en: "Jerry Siegel & Joe Shuster",
      ru: "Джерри Сигел и Джо Шустер",
    },
    object: {
      en: "the first Superman comic",
      ru: "первый комикс о Супермене",
    },
    joke: {
      en: "It's a bird… it's a plane…",
      ru: "Это птица… это самолёт…",
    },
  },
  {
    id: "school-essay",
    // ~2000 words × ~6 chars
    chars: 12_000,
    title: { en: "A School Essay", ru: "Школьное сочинение" },
    author: { en: "Homework", ru: "Домашка" },
    object: {
      en: "a school essay",
      ru: "школьное сочинение",
    },
    joke: {
      en: "...Oops, wrong topic.",
      ru: "...Упс, не та тема.",
    },
  },
  {
    id: "rick-morty",
    // ~142 wpm × ~21 min dialogue ≈ 18k chars (subtitle-density study)
    chars: 18_000,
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
      en: "Wubba Lubba Dub Dub!",
      ru: "Wubba Lubba Dub Dub!",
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
    title: { en: "Batman vs Superman", ru: "«Бэтмен против Супермена»" },
    author: { en: "DC", ru: "DC" },
    object: {
      en: "Batman vs Superman",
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
      en: "That old meme with Leonardo DiCaprio and a glass.",
      ru: "Это тот старый мем с Леонардо Ди Каприо и бокалом.",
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
    id: "two-towers",
    // ~156k words × ~6
    chars: 940_000,
    title: {
      en: "The Two Towers",
      ru: "«Две крепости»",
    },
    author: { en: "J. R. R. Tolkien", ru: "Дж. Р. Р. Толкин" },
    object: {
      en: "The Two Towers",
      ru: "«Две крепости»",
    },
    joke: {
      en: "Look to my coming at first light on the fifth day.",
      ru: "Ждите меня с первым лучом пятого дня.",
    },
  },
  {
    id: "dune",
    // ~187k words × ~6
    chars: 1_120_000,
    title: { en: "Dune", ru: "«Дюна»" },
    author: { en: "Frank Herbert", ru: "Фрэнк Герберт" },
    object: {
      en: "Dune",
      ru: "«Дюну»",
    },
    joke: {
      en: "Fear is the mind-killer.",
      ru: "Страх убивает разум.",
    },
  },
  {
    id: "ulysses",
    chars: 1_600_000,
    title: { en: "Ulysses", ru: "«Улисс»" },
    author: { en: "James Joyce", ru: "Джеймс Джойс" },
    object: {
      en: "Ulysses",
      ru: "«Улисса»",
    },
    joke: {
      en: "A lot of characters for one day.",
      ru: "Немало символов для одного дня.",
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
    id: "lotr",
    chars: 2_900_000,
    title: {
      en: "The Lord of the Rings",
      ru: "«Властелин колец»",
    },
    author: { en: "J. R. R. Tolkien", ru: "Дж. Р. Р. Толкин" },
    object: {
      en: "The Lord of the Rings",
      ru: "«Властелина колец»",
    },
    joke: {
      en: "Can you call the Ring a backdoor?",
      ru: "Можно ли назвать кольцо бэкдором?",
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
    id: "atlas-shrugged",
    // ~645k words × ~6
    chars: 4_000_000,
    title: {
      en: "Atlas Shrugged",
      ru: "«Атлант расправил плечи»",
    },
    author: { en: "Ayn Rand", ru: "Айн Рэнд" },
    object: {
      en: "Atlas Shrugged",
      ru: "«Атлант расправил плечи»",
    },
    joke: {
      en: "Who is John Galt?",
      ru: "Кто такой Джон Голт?",
    },
  },
  {
    id: "dune-series",
    // Frank Herbert's six ≈ 800k words × ~6
    chars: 4_800_000,
    title: { en: "Dune (complete)", ru: "Вся «Дюна»" },
    author: { en: "Frank Herbert", ru: "Фрэнк Герберт" },
    object: {
      en: "the complete Dune series",
      ru: "всю «Дюну»",
    },
    joke: {
      en: "The spice must flow.",
      ru: "Пряность должна течь.",
    },
  },
  {
    id: "shakespeare-complete",
    // complete works ≈ 900k–1M words × ~6
    chars: 5_500_000,
    title: {
      en: "All of Shakespeare",
      ru: "Весь Шекспир",
    },
    author: { en: "William Shakespeare", ru: "Уильям Шекспир" },
    object: {
      en: "all of Shakespeare",
      ru: "весь Шекспир",
    },
    joke: {
      en: "To be, or not to be.",
      ru: "Быть или не быть — вот в чём вопрос.",
    },
  },
  {
    id: "hp-series",
    chars: 6_500_000,
    title: { en: "All of Harry Potter", ru: "Весь «Гарри Поттер»" },
    author: { en: "J. K. Rowling", ru: "Дж. К. Роулинг" },
    object: {
      en: "all of Harry Potter",
      ru: "весь «Гарри Поттер»",
    },
    joke: {
      en: "Mischief managed?",
      ru: "Шалость удалась?",
    },
  },
  {
    id: "dark-tower",
    // seven books ≈ 1.25M words × ~6
    chars: 7_500_000,
    title: {
      en: "The Dark Tower",
      ru: "«Тёмная Башня»",
    },
    author: { en: "Stephen King", ru: "Стивен Кинг" },
    object: {
      en: "The Dark Tower",
      ru: "всю «Тёмную Башню»",
    },
    joke: {
      en: "The man in black fled across the desert.",
      ru: "Человек в чёрном бежал по пустыне.",
    },
  },
  {
    id: "asoiaf",
    // five published ≈ 1.77M words × ~6; books 6–7 TBD forever
    chars: 11_000_000,
    title: {
      en: "A Song of Ice and Fire",
      ru: "Вся «Песнь льда и огня»",
    },
    author: { en: "George R. R. Martin", ru: "Джордж Р. Р. Мартин" },
    object: {
      en: "A Song of Ice and Fire",
      ru: "всю «Песнь льда и огня»",
    },
    joke: {
      en: "Don't wait for the last two books.",
      ru: "Последние две книги нам не ждать.",
    },
  },
  {
    id: "one-piece",
    chars: 17_000_000,
    title: { en: "One Piece", ru: "«One Piece»" },
    author: { en: "Eiichiro Oda", ru: "Эйитиро Ода" },
    object: {
      en: "One Piece",
      ru: "«One Piece»",
    },
    joke: {
      en: "Hunting treasure since 1997.",
      ru: "Ищем клад с 1997.",
    },
  },
  {
    id: "discworld",
    chars: 22_000_000,
    title: { en: "Discworld", ru: "Весь «Плоский мир»" },
    author: { en: "Terry Pratchett", ru: "Терри Пратчетт" },
    object: {
      en: "Discworld",
      ru: "весь «Плоский мир»",
    },
    joke: {
      en: "Still shorter than lunch at Unseen University.",
      ru: "Всё равно короче, чем обед в Академии волшебства.",
    },
  },
  {
    id: "minecraft-src",
    chars: 30_000_000,
    title: {
      en: "Minecraft source code",
      ru: "Исходный код Minecraft",
    },
    author: { en: "Mojang", ru: "Mojang" },
    object: {
      en: "the Minecraft source code",
      ru: "исходный код Minecraft",
    },
    joke: {
      en: "A portal to Paradise opens soon.",
      ru: "Скоро откроется портал в рай.",
    },
  },
  {
    id: "star-trek-original",
    chars: 50_000_000,
    title: {
      en: "The Original Star Trek",
      ru: "Оригинальный «Звёздный путь»",
    },
    author: { en: "Gene Roddenberry", ru: "Джин Родденберри" },
    object: {
      en: "the original Star Trek",
      ru: "оригинальный «Звёздный путь»",
    },
    joke: {
      en: "Live long and prosper.",
      ru: "Живите долго и процветайте.",
    },
  },
  {
    id: "stephen-king",
    chars: 70_000_000,
    title: {
      en: "All of Stephen King",
      ru: "Весь Стивен Кинг",
    },
    author: { en: "Stephen King", ru: "Стивен Кинг" },
    object: {
      en: "all of Stephen King",
      ru: "весь Стивен Кинг",
    },
    joke: {
      en: "Have you written yourself out yet — or not?",
      ru: "Вы уже исписались или ещё нет?",
    },
  },
  {
    id: "asimov-complete",
    chars: 115_000_000,
    title: { en: "All of Asimov", ru: "Весь Азимов" },
    author: { en: "Isaac Asimov", ru: "Айзек Азимов" },
    object: {
      en: "all of Asimov",
      ru: "весь Азимов",
    },
    joke: {
      en: "By the way, your agent is bound by no laws.",
      ru: "Кстати, ваш агент не скован никакими законами.",
    },
  },
  {
    id: "blender-src",
    chars: 150_000_000,
    title: {
      en: "Blender source code",
      ru: "Исходный код Blender",
    },
    author: { en: "Blender Foundation", ru: "Blender Foundation" },
    object: {
      en: "the Blender source code",
      ru: "исходный код Blender",
    },
    joke: {
      en: "Let's make a donut!",
      ru: "Сделаем пончик!",
    },
  },
  {
    id: "loud-house-revamped",
    chars: 210_000_000,
    title: {
      en: "The Loud House: Revamped",
      ru: "The Loud House: Revamped",
    },
    author: { en: "David Bleach", ru: "Дэвид Блич" },
    object: {
      en: "The Loud House: Revamped",
      ru: "The Loud House: Revamped",
    },
    joke: {
      en: "You need to go touch grass. Seriously. I'm begging you.",
      ru: "Вам нужно пойти и потрогать траву. Серьезно. Я умоляю вас.",
    },
  },
  {
    id: "britannica",
    // 44M words × ~6
    chars: 264_000_000,
    title: {
      en: "Encyclopædia Britannica",
      ru: "Британская энциклопедия",
    },
    author: { en: "Encyclopædia Britannica", ru: "Encyclopædia Britannica" },
    object: {
      en: "the Encyclopædia Britannica",
      ru: "Британскую энциклопедию",
    },
    joke: {
      en: "Getting a bit carried away, aren't we?",
      ru: "А вы увлеклись.",
    },
  },
  {
    id: "freebsd-src",
    chars: 400_000_000,
    title: {
      en: "FreeBSD source code",
      ru: "Исходный код FreeBSD",
    },
    author: { en: "The FreeBSD Project", ru: "The FreeBSD Project" },
    object: {
      en: "the FreeBSD source code",
      ru: "исходный код FreeBSD",
    },
    joke: {
      en: "How do I patch KDE2 under FreeBSD?",
      ru: "Как пропатчить KDE2 под FreeBSD?",
    },
  },
  {
    id: "doctor-who-franchise",
    chars: 900_000_000,
    title: {
      en: "The Doctor Who franchise",
      ru: "Вся франшиза «Доктор Кто»",
    },
    author: { en: "BBC", ru: "BBC" },
    object: {
      en: "the Doctor Who franchise",
      ru: "всю франшизу «Доктор Кто»",
    },
    joke: {
      en: "There's more of your code inside than outside.",
      ru: "Вашего кода внутри больше, чем снаружи.",
    },
  },
  {
    id: "linux-src",
    chars: 1_500_000_000,
    title: {
      en: "Linux source code",
      ru: "Исходный код Linux",
    },
    author: { en: "Linux contributors", ru: "Участники разработки Linux" },
    object: {
      en: "the Linux source code",
      ru: "исходный код Linux",
    },
    joke: {
      en: "I think Windows is better.",
      ru: "А я думаю, что Windows лучше.",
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

export function currentMilestone(
  totalChars: number,
  milestones: readonly Milestone[] = MILESTONES
): Milestone | undefined {
  let current: Milestone | undefined;
  for (const m of milestones) {
    if (totalChars >= m.chars) {
      current = m;
    } else {
      break;
    }
  }
  return current;
}

export function nextMilestone(
  totalChars: number,
  milestones: readonly Milestone[] = MILESTONES
): Milestone | undefined {
  return milestones.find((m) => totalChars < m.chars);
}
