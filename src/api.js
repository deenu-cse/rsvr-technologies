const initialTickets = [
  { id: 101, title: 'Invoice PDF fails to download', status: 'Open', customer: 'Olivia Chen', initials: 'OC', color: 'lilac', email: 'olivia.chen@example.com', updated: '12 min ago', updatedAt: Date.now() - 12 * 60 * 1000, priority: 'High', category: 'Billing' },
  { id: 102, title: 'Update billing contact', status: 'In progress', customer: 'Marcus Reed', initials: 'MR', color: 'mint', email: 'marcus.reed@example.com', updated: '48 min ago', updatedAt: Date.now() - 48 * 60 * 1000, priority: 'Normal', category: 'Account' },
  { id: 103, title: 'Duplicate confirmation email', status: 'Resolved', customer: 'Sofia Patel', initials: 'SP', color: 'peach', email: 'sofia.patel@example.com', updated: 'Yesterday', updatedAt: Date.now() - 24 * 60 * 60 * 1000, priority: 'Normal', category: 'Email' },
];

// A tiny in-memory service makes the assignment reproducible without a backend.
let tickets = initialTickets.map((ticket) => ({ ...ticket }));
let hasFailedFirstSave = false;
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const ticketApi = {
  async list() {
    await delay(850);
    return tickets.map((ticket) => ({ ...ticket }));
  },
  async updateStatus(id, status) {
    await delay(700);
    if (!hasFailedFirstSave) {
      hasFailedFirstSave = true;
      throw new Error('We couldn’t save this change. Your ticket is still in its previous status. Please try again.');
    }
    tickets = tickets.map((ticket) => ticket.id === id ? { ...ticket, status, updated: 'Just now', updatedAt: Date.now() } : ticket);
    return tickets.find((ticket) => ticket.id === id);
  },
  async create(input) {
    await delay(450);
    const ticket = {
      ...input,
      id: Math.max(100, ...tickets.map((item) => item.id)) + 1,
      initials: input.customer.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'C',
      color: ['lilac', 'mint', 'peach'][tickets.length % 3],
      status: 'Open',
      updated: 'Just now',
      updatedAt: Date.now(),
    };
    tickets = [ticket, ...tickets];
    return { ...ticket };
  },
};
