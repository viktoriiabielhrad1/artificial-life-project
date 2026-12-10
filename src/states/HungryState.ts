//walks one step towards the nearest food
//when reached the food - eating state

import type{Creature} from "../Creature.ts";
import type {CreatureState} from "./CreatureState.ts";
import {EatingState} from "./EatingState.ts";
import type {World} from "../World.ts";

export class HungryState implements CreatureState{
    public readonly name = "hungry";
    public update(creature: Creature, world: World): void {
        creature.hunger++;
        const food = world.findNearestFood(creature);
        if (food === null) {
            return; //no food anywhere - wait
        }

        //one step up/down if the food is in another row, otherwise one step left/right
        let result="blocked";
        if(food.row<creature.row){
            result = world.moveCreature(creature, -1, 0);
        } 
        else if(food.row>creature.row){
            result = world.moveCreature(creature, 1, 0);
        }
        if(result === "blocked"){
            if (food.col<creature.col){
                result = world.moveCreature(creature, 0, -1);
            } 
            else if (food.col>creature.col) {
                result = world.moveCreature(creature, 0, 1);
            }
        }
        if (result === "ate") {
            world.changeState(creature, new EatingState());
        }
    }
      
}