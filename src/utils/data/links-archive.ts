import type {LinkItem} from "../../interfaces/navbar/links-items.ts";

import {HOLIDAY_COLLECTION_BY_YEAR} from "../holidays/holidayCollection.ts";

export const linkList: LinkItem[] = [
  {text: "Inicio", target: "_self", href: "/"},
  ...Object.keys(HOLIDAY_COLLECTION_BY_YEAR).reverse().map(year => ({
    text: year, target: "_self", href: `/${year}`,
  })),
];
