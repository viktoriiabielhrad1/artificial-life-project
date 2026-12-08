//Factory - one place that knows how to make both creatures and food

import {Creature} from "./Creature.ts";
import {Food} from "./Food.ts";

export type CreatureType = "ant" | "rabbit"|"lizard";

export class EntityFactory {
    private readonly images:
    Record<CreatureType, string> = {
        ant: "images/sprites/ant.png",
        rabbit: "images/sprites/rabbit.png",
        lizard:"images/sprites/lizard.png",
    };

    //make a new creature of given type at location [row,col]
    public createCreature(type: CreatureType, row: number, col:number):
    Creature{
        return new Creature(type, this.images[type], row, col);
    
    }
    //make a new food 
    public createFood(): Food{
        return new Food("images/sprites/carrot.png");
    }
}