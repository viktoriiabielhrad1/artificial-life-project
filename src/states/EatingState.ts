//stays still until the hunger goes down
//when finished eating - goes to wandering state

import type {Creature} from "../Creature.ts";
import type {World} from "../World.ts";
import type {CreatureState} from "./CreatureState.ts";
import {WanderingState} from "./WanderingState.ts";

export class EatingState implements CreatureState{
    public readonly name="eating";
    private stepLeft = 3;

    public update(creature: Creature, world:World): void{
        creature.hunger = Math.max(0, creature.hunger-3);
        this.stepLeft--;
        if(this.stepLeft <=0){
            world.changeState(creature,new WanderingState());
        }
    }

}