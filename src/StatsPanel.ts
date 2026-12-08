//subscriber - counts moves, bumps, carrots eaten, and shows them above the grid

import type {EventBus} from "./EventBus.ts";

export class StatsPanel{
    private readonly element: HTMLParagraphElement | null;
    private moves = 0;
    private bumps = 0;
    private eaten= 0;

    constructor(bus:EventBus){
        this.element = document.querySelector<HTMLParagraphElement>("#stats");

        bus.subscribe("creature-moved", () =>{
            this.moves++;
            this.show();
        });
        bus.subscribe("move-blocked", () => {
            this.bumps++;
            this.show();
        });
        bus.subscribe("food-eaten", () =>{
            this.eaten++;
            this.show();
        });
        this.show();
    }
    private show(): void{
        if (!this.element)
        return;

        this.element.textContent = `Moves: ${this.moves} | Bumps: ${this.bumps} | Carrots eaten: ${this.eaten}`;
    }

}