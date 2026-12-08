//subscriber - shows the latest events as a list under the grid

import type{EventBus, GameEvent} from "./EventBus.ts";

const MAX_MESSAGES = 8;

export class MessageLog{
    private readonly list: HTMLUListElement | null;
    private readonly messages: string[] = [];

    constructor(bus: EventBus){
        this.list = document.querySelector<HTMLUListElement>("#log");
        bus.subscribe("food-eaten", (event) => this.add(event));
        bus.subscribe("food-added", (event) => this.add(event));
        bus.subscribe("state-changed", (event) => this.add(event));
        bus.subscribe("creature-selected", (event) => this.add(event));


    }

    private add(event: GameEvent): void {
        this.messages.unshift(event.message);//newest first

        if(this.messages.length > MAX_MESSAGES){
            this.messages.pop();
        }
        this.show();
    }
    private show(): void {
        if (!this.list)
        return;

        let html = "";
        for(const message of this.messages){
            html += `<li>${message}</li>`;
        }
        this.list.innerHTML = html;
    }
}