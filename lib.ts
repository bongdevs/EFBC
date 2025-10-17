// --- MOCK DATA --- //
export const MOCK_EVENTS = [
    { id: 1, year: 2024, name: "EFBC Annual Conference 2024", date: "2024-10-26", eventId: 1 },
    { id: 2, year: 2023, name: "EFBC Annual Conference 2023", date: "2023-10-20", eventId: 2 },
];

export const MOCK_REGISTRATIONS = [
    { id: 101, userId: 1, eventId: 1, name: "John Doe", email: "john.doe@example.com", category: "Golf" },
    { id: 102, userId: 2, eventId: 1, name: "Jane Smith", email: "jane.smith@example.com", category: "Fishing" },
    { id: 103, userId: 3, eventId: 1, name: "Peter Jones", email: "peter.jones@example.com", category: "Networking" },
    { id: 104, userId: 4, eventId: 1, name: "Mary Williams", email: "mary.w@example.com", category: "Fishing" },
];

export const MOCK_GROUPS = [
    { id: 201, eventId: 1, category: "Fishing", name: "Boat A", members: [104, 102] },
    { id: 202, eventId: 1, category: "Fishing", name: "Boat B", members: [] },
    { id: 203, eventId: 1, category: "Golf", name: "Team 1", members: [101] },
    { id: 204, eventId: 1, category: "Golf", name: "Team 2", members: [] },
    { id: 205, eventId: 1, category: "Networking", name: "Table Alpha", members: [103] },
    { id: 206, eventId: 1, category: "Networking", name: "Table Beta", members: [] },
];

// --- CONSTANTS --- //
export const CATEGORIES = ["Golf", "Fishing", "Networking"];

// --- HELPER FUNCTIONS --- //
export const isEventExpired = (eventDate) => new Date(eventDate) < new Date();
