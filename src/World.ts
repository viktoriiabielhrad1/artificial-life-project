// The MODEL: a grid of squares. Each square is empty (null), or has a creature or some food in it.
// No DOM in here - so it can be tested with Deno, away from the browser.
// It is also the SUBJECT in the Observer pattern: every change to it notifies its observers (e.g. the Display).
//it is also a publisher, it publishes named event like "food-eaten" on the event bus

import { Creature } from "./Creature.ts";
import { Food } from "./Food.ts";
import { Subject } from "./Subject.ts";
import {EventBus} from "./EventBus.ts";
import {CreatureState} from "./states/CreatureState.ts";



export const WIDTH = 20;
export const HEIGHT = 12;
export type MoveResult = "moved" | "ate" | "blocked";//what happens after creature tries to move

export class World extends Subject {
  public readonly grid: (Creature | Food | null)[][];
  private readonly bus: EventBus;
  private selected: Creature | null = null; // the creature the player controls - null until one is selected

  constructor(bus:EventBus = new EventBus()) {
    super();
    this.bus=bus;
    this.grid = [];
    for (let row = 0; row < HEIGHT; row++) {
      const squares: (Creature | Food | null)[] = [];
      for (let col = 0; col < WIDTH; col++) {
        squares.push(null);
      }
      this.grid.push(squares);
    }
  }

  /** Returns what is in a square (null if it is empty). */
  public getSquare(row: number, col: number): Creature | Food | null {
    return this.grid[row][col];
  }

  /** Returns the selected creature (null if none has been selected yet). */
  public getSelected(): Creature | null {
    return this.selected;
  }

  /** Selects a creature - the one the player controls. */
  public selectCreature(creature: Creature | null): void {
    this.selected = creature;
    if (creature){
        this.bus.publish("creature-selected", {message: `you control the ${creature.name}`, creature});
    }
    this.notify();
  }

  /** Puts a creature on the grid, at its own row and col. */
  public addCreature(creature: Creature): void {
    this.grid[creature.row][creature.col] = creature;
    this.notify();
  }

  /** Puts some food in a square. */
  public addFood(food: Food, row: number, col: number): void {
    this.grid[row][col] = food;
    this.bus.publish("food-added", {message: `a carrot appeared at ${row}, ${col}`, row, col});
    this.notify();
  }

  /**
   * Moves a creature one step (dRow, dCol). It stays where it is if that would take it off the
   * grid, or into another creature. If there is food there, it eats it.
   */
  public moveCreature(creature: Creature, dRow: number, dCol: number): MoveResult {
    const newRow = creature.row + dRow;
    const newCol = creature.col + dCol;

    if (newRow < 0 || newRow >= HEIGHT || newCol < 0 || newCol >= WIDTH) {
        this.bus.publish("move-blocked", {message: `${creature.name} bumped into the edge`, creature});
      return "blocked"; // off the edge - nothing changed, so no observer is notified
    }
    if (this.grid[newRow][newCol] instanceof Creature) {
        this.bus.publish("move-blocked", {message: `${creature.name} bumped into a creature`, creature});
      return "blocked"; // square already taken - nothing changed, so nobody is notified
    }

    const ate = this.grid[newRow][newCol] instanceof Food;
    this.grid[creature.row][creature.col] = null;
    creature.row = newRow;
    creature.col = newCol;
    this.grid[newRow][newCol] = creature; // replaces any food that was there
    this.bus.publish("creature-moved", {message: `${creature.name}  moved`, creature, row: newRow, col:newCol});
    if (ate){
        const message = `${creature.name} ate a carrot at ${newRow}, ${newCol}`;

        this.bus.publish("food-eaten", {message, creature, row: newRow, col: newCol});
    }
    this.notify();
    return ate? "ate": "moved";
  }


  /**returns every creature on the grid */
  public getCreatures():Creature[]{
    const creatures:Creature[]=[];
    for(const row of this.grid){
        for (const square of row){
            if (square instanceof Creature){
                creatures.push(square);
            }
        }
    }
    return creatures;
  }

  /**returns the square of the  food closest to the creature and null if no food */
  public findNearestFood(creature:Creature): {row:number;col:number}|null{
    let closest: {row:number;col:number}|null=null;
    let closestFood = Infinity;
    for(let row = 0;row<HEIGHT; row++){
        for(let col=0;col<WIDTH; col++){
            if (this.grid[row][col] instanceof Food){
                const distance = Math.abs(row-creature.row)+Math.abs(col-creature.col);
                if(distance < closestFood){
                    closestFood = distance;
                    closest ={row,col};
                }
            }
        }
    }
    return closest;
  }

  /***returns a random empty square, and null if the grid is full */
  public findEmptySquare(): {row:number;col:number}|null{
    const empty: {row:number;col:number}[]=[];
    for (let row=0;row<HEIGHT; row++){
        for(let col=0; col<WIDTH; col++){
            if (this.grid[row][col] ===null){
                empty.push({row,col});
            }
        }
    }
    if (empty.length===0){
        return null;
    }
    return empty[Math.floor(Math.random()*empty.length)];

  }

  /**switches a creature to a new state and notifies about it */
public changeState(creature: Creature, state: CreatureState): void{
    creature.setState(state);
    this.bus.publish("state-changed",{message:`${creature.name} is now ${state.name}`,creature});

    this.notify();
}
/**one step made by creature, does whatever its state says */
public updateCreatures(): void {
    for(const creature of this.getCreatures()){
        creature.update(this);
    }
}




}
