import type { PixelGrid } from "./types";

// The two bands are SKY rows tall (scene/layout.ts) and share their bottom rows of treetops, which
// meet the forest's top row. The night band is drawn under the dark like the forest, so its
// fixed stars are faint; the twinkling stars and the moon are the ones drawn lit.
// rainA and rainB tile in both directions; B is A half a tile lower.
// cspell:disable (rows are palette keys, not words)

export const skyDay: PixelGrid = [
  "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
  "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
  "nnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvnnnvn",
  "nvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnvnv",
  "vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv",
  "vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv",
  "vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv",
  "vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv",
  "vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv",
  "vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv",
  "vvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVvvvVv",
  "vVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvVvV",
  "VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV",
  "VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV",
  "VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV",
  "VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV",
  "VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV",
  "VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMMMVVVVVVVVVVVVVVVVVVVVLMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMMMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV",
  "xVxVxVxVxVxVxVxVxVxVxVxVxVxVxVxMMMMMMMxMMMxVxVMLMVxVxVMMMMMMMVxVxVxVxVxVxVxVxVxVxVxVMMMVxVxVxVxVxVxVxMMMMMLMxVLMLVxVxVxVxVxVxVxVxMMMxVxVMLMVxVxVxVxVxVxVxVxVxLLLMMLMxVMMLVxVxVxVxVxVxVxVLMMVxVxM",
  "LMxxVxxxVxxxMMMxVxxxVxMMLxxxVxLLLllMMMMMMMLLMMMMMMMxVMLMMmlLLMxxVxMMMxxxVxxxVxMMMxLMLMLLMxxxVxxxVxxxMLMMllLMLLLMMLLxVLMMVxxxVxxMMLLLMLMMMMLMMLMxVMMMVxxxVMMMMMMlMMLMLLMLMMMxVxxxVxxMMMMMLMLMMLMG",
  "LMMMxxMLMxxLMMLMxxLMLLLMLMxMMMLmMMMmmMLmllLMLMMmMMLMxMllMlllMLMxxMMLMMxLMMxxLMMMMMMMlmmLMMMMLxxxMMLxMmMMMMmMLLMMMLLMMMMLMMMMMxxMMmmMMLMMMmMLLLMMMLMLMLxMMMMMMMlMmlmMMMmmMMGxxLMMxMLLLLLLMMMLMLMG",
  "MMLMLLMMMMLLMlMLMMLLLLMllMMLMLMlmmmgMMMmmmMMlMMMMMMLMMMmgmGlMmLMLLmlmLMLLLMMMLMMmMMllMMMMLLLLMMMLMLMlmMGGmMMMMMMlmMLMlllLLMLLMMlMMlMlmMMMlMmMlmMMMlmMMMLLmlmMMmGGmMMMMMMMMMMLMLMMLLMmMMMmMMMmMMM",
  "MmlMMMMmlLMllMMlLLmMMmlMMMLMmMMGgGggGmMmGmmmMMgmGmlMLmmGGmggGlmLMMMMmlLMllLMlMMMMmlMmgGmmllmMMMLMmMLMmmggmmgMmGGgMMlMlMMMMMMMLMMlmGmmMMMmGmMlmlMmlmlMlLmmMmlMmgmmmmGlmmGmMMMMMMMLllMlmMMmggmMMMm",
  "mmMlMmMMmlmlmmgmlMMmmMmmGMMlMmmmmgmGmmmmmmmmmmGgmGGMlggmGGGmmmMMMMmGglMmmMMmllgmmMgGmmmmgllmmMlMMlmmmmgmgGGGmggggmmMlmgmmllmmMMmmmGGgmmgmmgmmggllmmgMmMMMgmgmgGgmGmmmmmmggmlllMMmMlmGGGmmgGGgmGG",
];

export const skyNight: PixelGrid = [
  "kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk",
  "kkkkkkkkkkkkkkkkkxkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkykkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkxkkkkkkkkkkkkkkkxkkkkkkkkkkkkkk",
  "kkkkkkkkkxkkkkkkkkkkkkkkkkkkkkkkkkkkkkxkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkxkkkVkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk",
  "kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk",
  "dkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdxdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdkdk",
  "ddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkdddkddykdddkdddkdddkdddkVddkdddkd",
  "ddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddyddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
  "ddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddydddddddddddddddddddddddddddddddddddddddddddddddddddddddyddddddddddddddddddddddddddddddddddddd",
  "ddddddddddddddddddddddddddVddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
  "dddddddddddddddddddddddddddddddddddddddddddddddddyddddddddddVdddddddddddddddddddddddddddddddddddddddddddddxddddddddddxdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
  "ddddddddddddddddddddxddddddddddddddddddddddddddddddddddddddddddxdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddxdddddxdddddddddddddddddddddd",
  "dddxdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddVdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
  "ndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndndnd",
  "nndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndnnndn",
  "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
  "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
  "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
  "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnMMMnnnnnnnnnnnnnnnnnnnnLMMnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnMMMnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnMMMnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn",
  "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnMMMMMMMnMMMnnnnMLMnnnnnMMMMMMMnnnnnnnnnnnnnnnnnnnnnnnMMMnnnnnnnnnnnnnnMMMMMLMnnLMLnnnnnnnnnnnnnnnnMMMnnnnMLMnnnnnnnnnnnnnnnnnnLLLMMLMnnMMLnnnnnnnnnnnnnnnLMMnnnnM",
  "LMnnnnnnnnnnMMMnnnnnnnMMLnnnnnLLLllMMMMMMMLLMMMMMMMnnMLMMmlLLMnnnnMMMnnnnnnnnnMMMnLMLMLLMnnnnnnnnnnnMLMMllLMLLLMMLLnnLMMnnnnnnnMMLLLMLMMMMLMMLMnnMMMnnnnnMMMMMMlMMLMLLMLMMMnnnnnnnnMMMMMLMLMMLMG",
  "LMMMnnMLMnnLMMLMnnLMLLLMLMnMMMLmMMMmmMLmllLMLMMmMMLMnMllMlllMLMnnMMLMMnLMMnnLMMMMMMMlmmLMMMMLnnnMMLnMmMMMMmMLLMMMLLMMMMLMMMMMnnMMmmMMLMMMmMLLLMMMLMLMLnMMMMMMMlMmlmMMMmmMMGnnLMMnMLLLLLLMMMLMLMG",
  "MMLMLLMMMMLLMlMLMMLLLLMllMMLMLMlmmmgMMMmmmMMlMMMMMMLMMMmgmGlMmLMLLmlmLMLLLMMMLMMmMMllMMMMLLLLMMMLMLMlmMGGmMMMMMMlmMLMlllLLMLLMMlMMlMlmMMMlMmMlmMMMlmMMMLLmlmMMmGGmMMMMMMMMMMLMLMMLLMmMMMmMMMmMMM",
  "MmlMMMMmlLMllMMlLLmMMmlMMMLMmMMGgGggGmMmGmmmMMgmGmlMLmmGGmggGlmLMMMMmlLMllLMlMMMMmlMmgGmmllmMMMLMmMLMmmggmmgMmGGgMMlMlMMMMMMMLMMlmGmmMMMmGmMlmlMmlmlMlLmmMmlMmgmmmmGlmmGmMMMMMMMLllMlmMMmggmMMMm",
  "mmMlMmMMmlmlmmgmlMMmmMmmGMMlMmmmmgmGmmmmmmmmmmGgmGGMlggmGGGmmmMMMMmGglMmmMMmllgmmMgGmmmmgllmmMlMMlmmmmgmgGGGmggggmmMlmgmmllmmMMmmmGGgmmgmmgmmggllmmgMmMMMgmgmgGgmGmmmmmmggmlllMMmMlmGGGmmgGGgmGG",
];

export const sun: PixelGrid = [
  "....OOOO....",
  "..OOyyyyOO..",
  ".Oyxxyyyyyo.",
  ".Oxxyyyyyyo.",
  "Oyxyyyyyyyyo",
  "Oyyyyyyyyyyo",
  "Oyyyyyyyyyyo",
  "OyyyyyyyyyOo",
  ".OyyyyyyyOo.",
  ".oOyyyyyOOo.",
  "..ooOOOOoo..",
  "....oooo....",
];

export const moon: PixelGrid = [
  "...xxxx...",
  ".xxxxhh...",
  ".xxxh.....",
  "xxxh......",
  "xxxh......",
  "xxch......",
  "xccch.....",
  ".ccchh....",
  ".hcccchh..",
  "...hhhh...",
];

export const star: PixelGrid = [".V.", "VxV", ".V."];

export const starB: PixelGrid = ["...", ".x.", "..."];

export const cloudA: PixelGrid = [
  "..........xxxx..........",
  ".....xxx.xxxxxx.........",
  "....xxxxxxxxxxxV.xxx....",
  "..xxxxxxxxxxxxxxxxxxxx..",
  ".xxxxxxxxxxxxxxxxxxxxxx.",
  "xxxxxxxxxxxxxxxxxxxxxxxV",
  "VxxxxxxVVxxxxxxxxVVxxxVV",
  ".hhhhhhhhhhhhhhhhhhhhhh.",
];

export const cloudB: PixelGrid = [
  ".......xxxx.......",
  "...xx.xxxxxx......",
  "..xxxxxxxxxxV.xx..",
  ".xxxxxxxxxxxxxxxx.",
  "xxxxxxxxxxxxxxxxxV",
  "VxxxxxVVxxxxxxxVVV",
  ".hhhhhhhhhhhhhhhh.",
];

export const rainCloud: PixelGrid = [
  "hhhhhHHhhHhhhhhhhhhhhhhhhhHHhhhHhhhhhhhhhhhhhhhh",
  "hhhhhhhhhhhhhhhhhHhhhhhHhhhhhhHhhhhhHhHhhHhhhhhh",
  "hhhhhhhhhhhhhhHhhhhhhhhhhhhhhhhhhhhhhhHhhhhhhhhh",
  "hhhhhhHhhhhhhhhHhhhhhhhhhhhhhhhhhhhhhhhhhHhhhhhh",
  "HHhhhhhhhhHhhhhHhhhHhhhhhHHhhhHhhhhhhhHhhhhHhhhh",
  "hhhhhhhhhhhhhhHhhhHhhHhHHhhhhhhhhhhhhHhhhhhhhhhH",
  "HhhhHhhHhhhHhHHhhhhhHhhHHhhhhhhhhhhhHHhhhhhhhHhH",
  "HhhhhhhhhhhhhHHHhhhhhhHHHhhhhhhhhhhhHHHhhhhhhhHH",
  "HHHhhhhhhhhHHHpHHHHHHHHpHHHhhhhhhhHHHpHHHHHHHHHp",
  "pHHHHHHHHHHHHp.pHHHHHHp.pHHHHHHHHHHHp.pHHHHHHHp.",
  ".ppHHHHHHHHpp...pppppp...ppHHHHHHHpp...ppppppp..",
  "...pppppppp................ppppppp..............",
];

export const rainA: PixelGrid = [
  "V..................v...V........",
  "...................v..V.........",
  "...................V............",
  "...............v..V.............",
  "...............v................",
  "...............V................",
  "..............V.................",
  "..........v.....................",
  "..........v.....................",
  "..........V.....................",
  ".........V......................",
  "....................v...........",
  "....................v...........",
  "v...................V...........",
  "v..................V............",
  "V.....v.........................",
  "......v........................V",
  "......V...................v.....",
  ".....V....................v.....",
  "..........................V.....",
  ".........................V......",
  "................................",
  "................v.....v.........",
  "................v.....v.........",
  "...........v....V.....V.........",
  "...........v...V.....V..........",
  "...........V....................",
  "..........V.....................",
  "................................",
  ".v..............................",
  ".v.....................v........",
  ".V.....................v........",
];

export const rainB: PixelGrid = [
  ".v........................V.....",
  "V....................v..........",
  "V....................v..........",
  "....................V...........",
  "....................V...........",
  "................................",
  "...........v.....v..............",
  "...........v.....v..............",
  "......v...V.....V...............",
  "......v...V.....V...............",
  ".....V..........................",
  ".....V..........................",
  "................................",
  "............................v...",
  "..................v.........v...",
  "..................v........V....",
  "..............v..V.........V....",
  "..............v..V..............",
  ".............V..................",
  "..........v..V..................",
  "..........v.....................",
  ".........V......................",
  ".........V......................",
  ".....v..........................",
  ".....v..........................",
  "....V...........................",
  "....V...........................",
  "...............v................",
  "...............v................",
  "..............V............v....",
  "..............V............v....",
  ".v........................V.....",
];

export const raindrop: PixelGrid = [".V.", "VxV", "vvn", ".n."];
