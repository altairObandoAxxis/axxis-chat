// This file describes all socket actions/messages/events for documentation and API exposure

const socketActions = [
  {
    event: 'joinRoom',
    description: 'Client joins a new room. Notifies the client and all agents about the new room.',
    payload: '{ room: string }',
    emitted: ['joinRoom', 'rooms']
  },
  {
    event: 'joinToClientRoom',
    description: 'Agent joins a client room. Notifies the agent.',
    payload: '{ clientEmail: string }',
    emitted: ['joinToClientRoom']
  },
  {
    event: 'rooms',
    description: 'Request the list of active rooms. Returns an array of rooms.',
    payload: 'none',
    emitted: ['rooms']
  },
  {
    event: 'activeUsers',
    description: 'Request the list of active users (clients and agents).',
    payload: 'none',
    emitted: ['activeUsers']
  },
  {
    event: 'message',
    description: 'Send a message to a room. Broadcasts to all users in the room.',
    payload: '{ room: string, msg: string }',
    emitted: ['message']
  },
  {
    event: 'privateMessage',
    description: 'Send a private message to a specific client.',
    payload: '{ clientId: string, msg: string }',
    emitted: ['privateMessage']
  }
];

module.exports = socketActions;
