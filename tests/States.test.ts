// Tests for the State pattern: WanderingState, HungryState, EatingState.

import { assertEquals } from "@std/assert";
import { Creature } from "../src/Creature.ts";
import { EatingState } from "../src/states/EatingState.ts";
import { Food } from "../src/Food.ts";
import { HungryState } from "../src/states/HungryState.ts";
import { HUNGRY_AT, WanderingState } from "../src/states/WanderingState.ts";
import { World } from "../src/World.ts";

Deno.test("a wandering creature moves one step, and gets hungrier", () => {
  const world = new World();
  const ant = new Creature("ant", "ant.png", 5, 5);
  world.addCreature(ant);
  ant.setState(new WanderingState());

  ant.update(world);

  const distance = Math.abs(ant.row - 5) + Math.abs(ant.col - 5);
  assertEquals(distance, 1); // the step is random, but it is always exactly one square
  assertEquals(ant.hunger, 1);
});

Deno.test("a wandering creature that gets hungry enough switches to hungry", () => {
  const world = new World();
  const ant = new Creature("ant", "ant.png", 5, 5);
  world.addCreature(ant);
  ant.setState(new WanderingState());

  for (let i = 0; i < HUNGRY_AT; i++) {
    ant.update(world);
  }

  assertEquals(ant.getState().name, "hungry");
});

Deno.test("a hungry creature next to food moves onto it, and switches to eating", () => {
  const world = new World();
  const ant = new Creature("ant", "ant.png", 5, 5);
  world.addCreature(ant);
  world.addFood(new Food("carrot.png"), 5, 6);
  ant.setState(new HungryState());

  ant.update(world);

  assertEquals([ant.row, ant.col], [5, 6]);
  assertEquals(ant.getState().name, "eating");
});

Deno.test("an eating creature's hunger goes down, then it goes back to wandering", () => {
  const world = new World();
  const ant = new Creature("ant", "ant.png", 5, 5);
  world.addCreature(ant);
  ant.hunger = 9;
  ant.setState(new EatingState());

  ant.update(world);
  ant.update(world);
  ant.update(world);

  assertEquals(ant.hunger, 0);
  assertEquals(ant.getState().name, "wandering");
});