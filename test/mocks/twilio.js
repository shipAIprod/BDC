// Mock Twilio client
const twilioMock = {
  messages: {
    create: () => Promise.resolve({ sid: 'mock-sid' })
  },
  video: {
    rooms: {
      create: () => Promise.resolve({ sid: 'mock-room-sid' })
    }
  },
  // Add other Twilio methods as needed
};

// Export mock constructor
export default function() {
  return twilioMock;
}