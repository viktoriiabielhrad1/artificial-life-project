// Tests for src/EntityFactory.ts - the Factory pattern.

import { assertEquals } from "@std/assert";
import { EntityFactory } from "../src/EntityFactory.ts";

Deno.test("the factory makes a creature with the right name, picture and position", () => {
  const factory = new EntityFactory();
  const rabbit = factory.createCreature("rabbit", 8, 15);
  assertEquals(rabbit.name, "rabbit");
  assertEquals(rabbit.image, "images/sprites/rabbit.png");
  assertEquals([rabbit.row, rabbit.col], [8, 15]);
});

Deno.test("the factory makes a carrot", () => {
  const factory = new EntityFactory();
  const food = factory.createFood();
  assertEquals(food.image, "images/sprites/carrot.png");
});