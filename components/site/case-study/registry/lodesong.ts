// MDX blocks used only by the lodesong case study. Keep them in
// components/site/case-study/interactive/lodesong/ and register them here.
import { LodesongPrecache } from "@/components/site/case-study/interactive/lodesong/precache-demo"
import { LodesongScroll } from "@/components/site/case-study/interactive/lodesong/scroll-demo"
import { LodesongSearch } from "@/components/site/case-study/interactive/lodesong/search-demo"

export const LODESONG_BLOCKS = {
  LodesongSearch,
  LodesongScroll,
  LodesongPrecache,
}
