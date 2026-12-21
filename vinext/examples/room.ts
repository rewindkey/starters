// Optional Worlds example. Keep the room separate from invoice data.
import { permissions } from "@rewindkey/sdk";
import { t, world } from "@rewindkey/sdk/world";

export const Room = permissions("room", { join: {} });
export const room = world(t.object({})).ticks(20).occupants(8).can(Room.join);
export const teammates = room.occupants({
  pos: t.vec3().fixed(1 / 256).shared(),
  ready: t.bool().shared(),
}).visible(32);

export const readyChanged = room.notice({ ready: t.bool() });
export const setReady = room.event({ ready: t.bool() }).rate(2)
  .handle(({ me, input }: { me: { ready: boolean }; input: { ready: boolean } }) => {
    if (me.ready === input.ready) return;
    me.ready = input.ready;
    readyChanged.emit({ ready: me.ready }).all();
  });
