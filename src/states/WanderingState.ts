//takes a random step + gets a bit hungrier
//when hungry - enters hungry state

import type{CreatureState} from "./CreatureState.ts";
import type {Creature} from "../Creature.ts";
import type {World} from "../World.ts";
import {HungryState} from "./HungryState.ts";

export const HUNGRY_AT = 15;//hunger lvl that makes creature go look for food

export class WanderingState implements CreatureState{
    public readonly name="wandering";
    public update(creature: Creature, world: World): void {
        creature.hunger++;
        if (creature.hunger >= HUNGRY_AT) {
            world.changeState(creature, new HungryState());
            return;
        }

    //pick a random direction: 0 - up, 1 - down, 2 - left, 3 - right
    const direction = Math.floor(Math.random() * 4);
    if (direction === 0) {
        world.moveCreature(creature, -1, 0);
    } 
    else if (direction === 1) {
        world.moveCreature(creature, 1, 0);
    } 
    else if (direction === 2) {
        world.moveCreature(creature, 0, -1);
    } 
    else {
        world.moveCreature(creature, 0, 1);
    }
  }
}