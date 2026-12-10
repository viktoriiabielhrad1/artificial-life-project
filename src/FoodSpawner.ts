//a subscriber - every time food eaten , it grows carrots in empty squares
//uses factory to make food

import type {EntityFactory} from "./EntityFactory.ts";
import type {EventBus} from "./EventBus.ts";
import type {World} from "./World.ts";

export class FoodSpawner {
    private readonly world:World;
    private readonly factory:EntityFactory;

    constructor(bus:EventBus, world:World, factory:EntityFactory){
        this.world = world;
        this.factory = factory;
        bus.subscribe("food-eaten", ()=>this.spawnFood());
    }

    //puts carrot in random empty space
    public spawnFood():void{
        const square = this.world.findEmptySquare();
        if(square){
            this.world.addFood(this.factory.createFood(),square.row, square.col);
        }
    }
}