//publish/subscribe - event bus
//publishers announce events on named topic
//subscribers ask to be called for a topic
//pub and sub don't know about each other, only about the bus

import type{Creature} from "./Creature.ts";

//every topic that can be  published
export type Topic = "creature-moved" | "creature-selected" | "move-blocked" | "food-eaten" | "food-added" | "state-changed";

//the data sent with every event
//publisher pushes it to the subscribers
export interface GameEvent {
    message: string;//like 'ant ate a carrot at *row, col*'
    creature?: Creature;
    row?: number;
    col?: number;
}
export type Handler = (event: GameEvent) => void;

export class EventBus{
    private readonly handlers:Map<Topic, Handler[]> = new Map();


    //call handler every time when topic is published
    //returns a funcrion that unsubscribes
    public subscribe (topic: Topic, handler:Handler): () => void{
        const list = this.handlers.get(topic) ?? [];
        list.push(handler);
        
        this.handlers.set(topic, list);
        return ()=>this.unsubscribe(topic, handler);
    }

    //stops calling handler for topic
    public unsubscribe(topic: Topic, handler: Handler): void{
        const list = this.handlers.get(topic)??[];
        const index = list.indexOf(handler);
        if(index !== -1) {
            list.splice(index, 1);
        }
    }

    //sends event to every handler subscribed to topic
    public publish (topic: Topic, event: GameEvent): void {
        const list = this.handlers.get(topic) ??[];
        for(const handler of [...list]){
            handler(event);
        }
    }

}

/** 
 * Topic - lists every allowed topic name
 * handlers - list of functions to call
 * subscribe() - adds function to the list for a topic, and returns an unsubscribe function
 * publich() - calls every function in the list fort that topic, [..list] makes a copy so its safe if a handler unsubscribes while running
*/
