import { EventEmitter } from 'events'

declare global {
    var chatEmitter: EventEmitter | undefined
}

// Ensure the emitter is a singleton even with HMR in development
export const chatEmitter = global.chatEmitter || new EventEmitter()

if (process.env.NODE_ENV !== 'production') {
    global.chatEmitter = chatEmitter
}
