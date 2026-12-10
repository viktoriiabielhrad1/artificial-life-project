//creature can't move on its own
//creature is controlled by user - moves only when user presses arrow keys

import type {Creature} from "../Creature.ts";
import type {World} from "../World.ts";
import type {CreatureState} from "./CreatureState.ts";

export class ControlledByUserState implements CreatureState{
    public readonly name="player";
    public update(_creature: Creature,_world: World): void{
        //do nothing
    }//'_' before params means i know they are unused 
}