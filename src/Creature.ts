// A creature that lives on the grid. It knows its own name, picture, and where it is.
//its also a context in the state pattern(holds curr state, passes each step to it)
import type {CreatureState} from "./states/CreatureState.ts";
import type {World} from "./World.ts";
import {WanderingState } from "./states/WanderingState.ts";

export class Creature {
  public readonly name: string;
  public readonly image: string;
  public row: number;
  public col: number;
  
  public hunger=0;
  private state: CreatureState;

  constructor(name: string, image: string, row: number, col: number) {
    this.name = name;
    this.image = image;
    this.row = row;
    this.col = col;
    this.state = new WanderingState();
  }
  public getState(): CreatureState{
    return this.state;
  }
  public setState(state:CreatureState): void {
    this.state = state;
  }
  //curr state decides what happens
  public update(world: World): void{/*creature has no 'if' to decide which state is next, it passes the work to its state object*/
    this.state.update(this, world );
  }
}
