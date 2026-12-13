// The photo behind each page title. `at` is the part to keep in view; `place` is shown as a caption,
// so it must be where the photo was taken (see config/photoCredits.js).
import camping from "../../Assets/india/camping-1920.webp";
import campingSmall from "../../Assets/india/camping-900.webp";
import flowers from "../../Assets/india/flowers-1920.webp";
import flowersSmall from "../../Assets/india/flowers-900.webp";
import majuli from "../../Assets/india/majuli-1920.webp";
import majuliSmall from "../../Assets/india/majuli-900.webp";
import mountains from "../../Assets/india/mountains-1920.webp";
import mountainsSmall from "../../Assets/india/mountains-900.webp";
import paragliding from "../../Assets/india/paragliding-1920.webp";
import paraglidingSmall from "../../Assets/india/paragliding-900.webp";
import rafting from "../../Assets/india/rafting-1920.webp";
import raftingSmall from "../../Assets/india/rafting-900.webp";
import rootBridge from "../../Assets/india/root-bridge-1920.webp";
import rootBridgeSmall from "../../Assets/india/root-bridge-900.webp";
import spiti from "../../Assets/india/spiti-1920.webp";
import spitiSmall from "../../Assets/india/spiti-900.webp";
import thar from "../../Assets/india/thar-1920.webp";
import tharSmall from "../../Assets/india/thar-900.webp";
import varanasi from "../../Assets/india/varanasi-1920.webp";
import varanasiSmall from "../../Assets/india/varanasi-900.webp";
import ridge from "../../Assets/about-ridge.webp";

export const SCENES = {
  camping: { wide: camping, small: campingSmall, at: "50% 74%", place: "Triund, Himachal Pradesh" },
  flowers: { wide: flowers, small: flowersSmall, at: "50% 55%", place: "Valley of Flowers, Uttarakhand" },
  majuli: { wide: majuli, small: majuliSmall, at: "50% 60%", place: "Majuli, Assam" },
  mountains: { wide: mountains, small: mountainsSmall, at: "50% 30%" },
  paragliding: { wide: paragliding, small: paraglidingSmall, at: "50% 25%", place: "Bir, Himachal Pradesh" },
  rafting: { wide: rafting, small: raftingSmall, at: "60% 46%", place: "River Beas, Manali" },
  ridge: { wide: ridge, small: ridge, at: "50% 60%" },
  rootBridge: { wide: rootBridge, small: rootBridgeSmall, at: "50% 45%", place: "Nongriat, Meghalaya" },
  spiti: { wide: spiti, small: spitiSmall, at: "50% 50%", place: "Key Monastery, Spiti" },
  thar: { wide: thar, small: tharSmall, at: "50% 50%", place: "Thar Desert, Rajasthan" },
  caravan: { wide: thar, small: tharSmall, at: "50% 6%", place: "Thar Desert, Rajasthan" },
  varanasi: { wide: varanasi, small: varanasiSmall, at: "50% 55%", place: "Varanasi, Uttar Pradesh" },
};
