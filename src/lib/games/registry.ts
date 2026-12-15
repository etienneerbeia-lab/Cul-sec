import type { GameModule } from "../game/module";
import type { RoundTypeId } from "../game/types";
import { duelModule } from "./duel";
import { bombModule } from "./bomb";
import { holdemModule } from "./poker";
import { highlowModule } from "./highlow";
import { justeCompteModule } from "./justeCompte";
import { memeModule, undercoverModule, voteModule } from "./party";
import { synchroModule } from "./synchro";
import { qcmModule } from "./qcm";
import { archeryModule, blackjackModule } from "./skill";
import { dice421Module } from "./dice421";
import { reflexModule } from "./reflex";

export const MODULES: Record<RoundTypeId, GameModule> = {
  high: highlowModule,
  bomb: bombModule,
  holdem: holdemModule,
  duel: duelModule,
  quiz: qcmModule,
  justeCompte: justeCompteModule,
  vote: voteModule,
  meme: memeModule,
  synchro: synchroModule,
  dice: dice421Module,
  undercover: undercoverModule,
  blackjack: blackjackModule,
  archery: archeryModule,
  reflex: reflexModule,
};
