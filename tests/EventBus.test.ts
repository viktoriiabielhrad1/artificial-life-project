// Tests for src/EventBus.ts - publish / subscribe.

import { assertEquals } from "@std/assert";
import { EventBus, type GameEvent } from "../src/EventBus.ts";
import { Creature } from "../src/Creature.ts";
import { Food } from "../src/Food.ts";
import { World } from "../src/World.ts";

Deno.test("a subscriber is called for its topic, with the data", () => {
  const bus = new EventBus();
  const received: string[] = [];
  bus.subscribe("food-eaten", (event) => received.push(event.message));

  bus.publish("food-eaten", { message: "ant ate a carrot" });

  assertEquals(received, ["ant ate a carrot"]);
});

Deno.test("a subscriber is NOT called for other topics", () => {
  const bus = new EventBus();
  let count = 0;
  bus.subscribe("food-eaten", () => count++);

  bus.publish("creature-moved", { message: "ant moved" });

  assertEquals(count, 0);
});

Deno.test("after unsubscribing, a subscriber is not called any more", () => {
  const bus = new EventBus();
  let count = 0;
  const handler = () => count++;
  bus.subscribe("food-eaten", handler);
  
  bus.unsubscribe("food-eaten", handler);
  bus.publish("food-eaten", { message: "ant ate a carrot" });

  assertEquals(count, 0);
});

Deno.test("the world publishes food-eaten when a creature moves onto food", () => {
  const bus = new EventBus();
  const world = new World(bus);
  const ant = new Creature("ant", "ant.png", 3, 4);
  world.addCreature(ant);
  world.addFood(new Food("carrot.png"), 3, 5);
  const events: GameEvent[] = [];
  bus.subscribe("food-eaten", (event) => events.push(event));

  world.moveCreature(ant, 0, 1);

  assertEquals(events.length, 1);
  assertEquals([events[0].row, events[0].col], [3, 5]);
  assertEquals(events[0].creature, ant);
});