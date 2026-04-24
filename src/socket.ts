import { io, Socket } from "socket.io-client";
import { useGameStore } from "./store";

let socket: Socket | null = null;

export const initSocket = (roomId: string) => {
  if (socket) return socket;

  socket = io();

  socket.emit("join-room", roomId);

  socket.on("player-updated", (data) => {
    useGameStore.getState().updateRemotePlayer(data.id, data);
  });

  socket.on("player-disconnected", (id) => {
    useGameStore.getState().removeRemotePlayer(id);
  });

  return socket;
};

export const getSocket = () => socket;
