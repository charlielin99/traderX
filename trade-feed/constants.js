/**
 * Socket.IO event name constants used by the trade-feed server.
 * These constants define the event names that clients must use to communicate with the server.
 * 
 * IMPORTANT: These values must match exactly what clients emit/listen for.
 * Any typos here will break client-server communication.
 */

const SUBSCRIBE = "subscribe";
const UNSUBSCRIBE = "unsubscribe";
const PUBLISH = "publish";

module.exports = {
  SUBSCRIBE,
  UNSUBSCRIBE,
  PUBLISH
};
