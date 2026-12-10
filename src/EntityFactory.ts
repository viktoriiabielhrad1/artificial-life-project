//Factory - one place that knows how to make both creatures and food

import {Creature} from "./Creature.ts";
import {Food} from "./Food.ts";


export class EntityFactory {

    //make a new creature of given type at location [row,col]
    public createCreature(type:string, row:number, col:number):Creature {
    if(type === "ant"){
        return new Creature("ant", "images/sprites/ant.png", row, col);
    } 
    else if(type === "rabbit"){
        return new Creature("rabbit", "images/sprites/rabbit.png", row, col);
    } 
    else{
        return new Creature("lizard", "images/sprites/lizard.png", row, col);
    }
  }
    //make a new food 
    public createFood(): Food{
        return new Food("images/sprites/carrot.png");
    }
}