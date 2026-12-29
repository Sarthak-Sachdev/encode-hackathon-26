// PROTOTYPE (stage 3 of the redesign): fonts for the three Invoice Check directions. Throwaway.
import {
  Bricolage_Grotesque,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  JetBrains_Mono,
  Public_Sans,
  Schibsted_Grotesk,
  Source_Serif_4,
} from "next/font/google";

export const serif = Source_Serif_4({ subsets: ["latin"], weight: ["400", "600", "700"] });
export const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });
export const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"] });
export const schibsted = Schibsted_Grotesk({ subsets: ["latin"], weight: ["400", "500", "700", "800"] });
export const jetMono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"] });
export const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "700", "800"] });
export const publicSans = Public_Sans({ subsets: ["latin"], weight: ["400", "500", "600"] });
