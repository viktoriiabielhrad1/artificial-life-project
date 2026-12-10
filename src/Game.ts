// The CONTROLLER: sets up the world, and turns key presses into changes to it.
// No DOM in here either - main.ts passes in the name of each key that is pressed.
//uses factory to make every creature and food, state pattern to give creatures a life

import { Creature } from "./Creature.ts";
import { EntityFactory } from "./EntityFactory.ts";
import { World } from "./World.ts";
import {EventBus} from "./EventBus.ts";
import {FoodSpawner} from "./FoodSpawner.ts";
import {ControlledByUserState} from "./states/ControlledByUserState.ts";
import {WanderingState}from "./states/WanderingState.ts";

export const FRAMES_PER_STEP = 40;

export class Game {
    public readonly bus: EventBus;
  public readonly world: World;
  public readonly ant: Creature;
  public readonly rabbit: Creature;
  public readonly lizard: Creature;
  public readonly factory:EntityFactory;
  public readonly foodSpawner: FoodSpawner;
  private frameCount=0;
  


  constructor() {
    this.bus = new EventBus();
    this.world = new World(this.bus);
    this.factory = new EntityFactory();

    this.ant = this.factory.createCreature("ant", 2,3);
    this.rabbit = this.factory.createCreature("rabbit",  8, 15);
    this.lizard = this.factory.createCreature("lizard",  10, 1);

    this.world.addCreature(this.ant);
    this.world.addCreature(this.rabbit);
    this.world.addCreature(this.lizard);

    this.world.addFood(this.factory.createFood(), 2, 8);
    this.world.addFood(this.factory.createFood(), 5, 12);
     this.world.addFood(this.factory.createFood(), 9, 4);

     this.foodSpawner = new FoodSpawner(this.bus, this.world, this.factory);

     this.takeControl(this.ant);

  }

  /** Handles one key press, e.g. "1", "2", "3" ,"ArrowUp". */
  public handleKey(key: string): void {
    if (key === "1") {
      this.takeControl(this.ant);
    } else if (key === "2") {
      this.takeControl(this.rabbit);
    } else if (key === "3") {
      this.takeControl(this.lizard);
    }else if (key==="0"){
        this.releaseControl();
    }
    else if (key === "ArrowUp") {
      this.moveSelected(-1, 0);
    } else if (key === "ArrowDown") {
      this.moveSelected(1, 0);
    } else if (key === "ArrowLeft") {
      this.moveSelected(0, -1);
    } else if (key === "ArrowRight") {
      this.moveSelected(0, 1);
    }
  }

  /**
   * One "tick" of the simulation - main.ts calls it every frame. It does nothing yet: later, creatures
   * could wander, get hungry, ... - by calling World methods, which notify the observers.
   * 
   * edited: one frame - main.ts calls it 60times a second. every frames_per_step - every creature takes one step 
   */
  public update(): void {
    this.frameCount++;
    if (this.frameCount % FRAMES_PER_STEP === 0){
        this.world.updateCreatures();
    }
  }
/**user controles this creature. if the creature isn't controlled by a user it goes to wandering state */
private takeControl(creature: Creature): void{
    const old = this.world.getSelected();
    if(old && old!==creature){
        this.world.changeState(old, new WanderingState());
    }
    this.world.selectCreature(creature);
    this.world.changeState(creature,new ControlledByUserState());
}
/***the player lets go, and the selected creature goea back to wandering state , and nothing is selected */
private releaseControl():void{
    const old = this.world.getSelected();
    if(old){
        this.world.changeState(old,new WanderingState());
        this.world.selectCreature(null);
    }
}
  /** Moves the selected creature one step (if one is selected). */
  private moveSelected(dRow: number, dCol: number): void {
    const selected = this.world.getSelected();
    if (selected) {
      this.world.moveCreature(selected, dRow, dCol);
    }
  }
}
