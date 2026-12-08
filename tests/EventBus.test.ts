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
  const unsubscribe = bus.subscribe("food-eaten", () => count++);

  unsubscribe();
  bus.publish("food-eaten", { message: "ant ate a carrot" });

  assertEquals(count, 0);
});