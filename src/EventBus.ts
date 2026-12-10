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

//one subscription - call this handler for this topic
interface Subscription {
  topic: Topic;
  handler: Handler;
}

export class EventBus {
    private readonly subscriptions: Subscription[] = [];
    //call handler every time when topic is published
    public subscribe(topic:Topic, handler:Handler): void {
        this.subscriptions.push({topic:topic, handler:handler});
    }

    //stops calling handler for topic
    public unsubscribe(topic: Topic, handler:Handler): void{
        for(let i = 0; i < this.subscriptions.length; i++) {
            if(this.subscriptions[i].topic === topic && this.subscriptions[i].handler === handler) {
                this.subscriptions.splice(i, 1);
                return;
            }
        }
    }

   //sends event to every handler subscribed to topic
    public publish(topic:Topic, event:GameEvent):void{
        for(const subscription of this.subscriptions) {
            if(subscription.topic === topic) {
                subscription.handler(event);
            }
        }
    }
}

