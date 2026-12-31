import stills from "./portfolio-stills.json";

export type Still = { src: string; w: number; h: number; alt: string; /** Has a white paper border, so it hangs slightly tilted with square corners. */ print?: boolean };

export type Film = {
  title: string;
  /** Short line under the title: kind of film, place or your role. */
  note: string;
  /** Google Drive share link. In Drive, set sharing to "Anyone with the link". */
  drive: string;
  /** Preview image in /public/portfolio-page/film, with a copy 828px wide in /public/portfolio-page/small/film. */
  poster: string;
  /** Width divided by height of the preview: 16 / 9, or 9 / 16 for vertical video. */
  ratio: number;
};

const film = (title: string, note: string, driveId: string, poster: string, ratio = 16 / 9): Film => ({
  title,
  note,
  drive: `https://drive.google.com/file/d/${driveId}/view`,
  poster: `/portfolio-page/film/${poster}.webp`,
  ratio,
});

/** Each inner list is one row on a desktop screen. Films in a row share one height. */
export const filmRows: Film[][] = [
  [film("In Between", "Short film, 6 min. Cinematographer, with Kuenzang Namgyal", "1zHys3vsfRmoNEP1IHwodFAt69s_2gEDM", "in-between", 1920 / 934)],
  [
    film("Unfortunately", "Short film", "1_l95jZ7nc6uunnbRdST-j5F7BF6pQDlR", "unfortunately"),
    film("The People of Thimphu", "Thimphu Collectives, A Documentary Series", "1BGcH7mdLj2eFeJrZd_IXZ2KYvpU5hCnV", "thimphu"),
  ],
  [
    film("IceKa", "Product film", "1zVsZ0ZpVZXuqIQOVJx9eeIeLU5ymhxj5", "iceka", 720 / 1218),
    film("The Morning Routine", "A morning trip to Paro", "1ZrwhTKKsCjh_TI58Ue_SuddTazO3hTbf", "morning-routine", 9 / 16),
    film("0814", "Camera test", "1V6axheUz6L-1T8249XwRd2E1EOUNhlW7", "0814"),
  ],
  [
    film("Dolce far niente", "Lungchutse, Thimphu", "1OXvPZPEyZAivUARf9whP9sxkFmC79EWp", "lungchutse"),
    film("Walk to the lake", "Travel film", "1JCpipGXsvtSoh8VcSQWAR77oUJH3Tfcu", "lake"),
  ],
  [
    film("Days Like These", "Thimphu", "1FU-LdwNLdQCNtuQlLrQGCDdr9E3lJxw8", "days", 1920 / 964),
    film("Hackathon", "Event film", "1rsdWeRzcWTbTtkNGTrFCFlKsJaZQgjsl", "hackathon"),
  ],
  [
    film("In the garden", "Reel", "1KpOZhToPSn8UbMJWY424gNUyTD3mhLEU", "garden", 1),
    film("Above the clouds", "Landscape study", "1-bfuM4_P1fsObsN2S0gY89DuW4W1f0ZG", "clouds", 1916 / 893),
    film("November", "The month in stills", "1YfcK0KyP1tUmrVHlHxjxQcWIgVv9zf51", "november"),
  ],
];

const photo = (index: number): Still => stills.photo[index];
const print = (index: number): Still => ({ ...stills.print[index], print: true });

/** Images float up the page in this order. */
export const photos: Still[] = [
  photo(0), photo(6), print(2), photo(9), photo(2), print(0), photo(11), photo(12), photo(7), print(8),
  photo(4), photo(5), print(1), photo(3), photo(1), print(4), photo(10), photo(17), print(3), photo(13),
  photo(8), print(6), photo(14), photo(15), print(5), photo(16), print(9), print(7),
];
export const art: Still[] = [0, 4, 2, 9, 14, 1, 6, 3, 11, 12, 7, 5, 15, 10, 8, 13, 16].map((index) => stills.art[index]);

export const contact = {
  email: "sujal75.n@gmail.com",
  instagram: "https://www.instagram.com/meow0_0kun/",
  handle: "@meow0_0kun",
  site: "https://meowkun.art",
};
