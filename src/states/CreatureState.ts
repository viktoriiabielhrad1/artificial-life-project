//state interface
//creatures actions depend on the state they are in

import type {Creature} from "../Creature.ts";
import type {World} from "../World.ts";

export interface CreatureState {
    readonly name: string;//will be shown on the page ,for example "hungry"

    update(creature: Creature, world: World): void;

}