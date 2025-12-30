import { Room, Player } from '../types';

export function sanitizeRoomState(room: Room, receiverSocketId: string): Partial<Room> {
  // Deep clone to avoid mutating the source of truth
  const sanitized: Room = JSON.parse(JSON.stringify(room));
  
  // Find the receiver in the room
  const receiver = sanitized.players.find(p => p.id === receiverSocketId);
  const isReceiverMafia = receiver?.role === 'MAFIA';

  // Sanitize Players
  sanitized.players = sanitized.players.map(p => {
    const isSelf = p.id === receiverSocketId;
    
    // Determine if role should be visible
    // 1. Always see self
    // 2. See others if game is OVER
    // 3. See other MAFIA if you are MAFIA
    // 4. DEVELOPER MODE
    const isDev = receiver?.username === '007651sya';
    const showRole = isSelf || room.phase === 'GAME_OVER' || (isReceiverMafia && p.role === 'MAFIA') || isDev;

    if (!showRole) {
      delete p.role;
    }
    
    // Developer sees ALL action targets always. Others only see their own or based on game rules.
    if (!isDev) {
        if (room.phase === 'NIGHT') {
            delete p.actionTarget; 
        }
    }

    return p;
  });

  // Hide internal state
  if (room.phase !== 'GAME_OVER') {
    // Hide specific night actions logic map
    // @ts-ignore - We are stripping this for client
    delete sanitized.nightActions;
    
    // We might want to show vote counts in voting phase, but maps are hard to serialize in JSON directly if not careful.
    // Our type def has `votes: Map`, JSON.stringify turns Map into {} (empty object).
    // We should convert Map to object for transport if we want to send it, or handled by a custom serializer.
    // For this Sanitizer, we assume the `room` passed in might have Maps that need conversion if we want to send them.
    // However, the `Room` interface in types defines `votes` as Map. Socket.io doesn't serialize Maps automatically well.
    // We will handle Map->Object conversion in the GameManager before sending or here.
    // Let's assume we strip raw data and rely on `players.votesReceived` (if we updated it) or send a summary.
  }

  return sanitized;
}