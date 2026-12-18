export type Contact = { id: string; name: string; relationship: string; phone: string; email: string; interests: string };
export type ImportantDate = { id: string; contactId: string; title: string; date: string; yearly: boolean };
export type Idea = { id: string; contactId: string; title: string; price: string; category: string; status: 'Saved' | 'Purchased' | 'Given' };
export type Memory = { id: string; contactId: string; text: string; date: string };
export type DemoData = { today: string; contacts: Contact[]; dates: ImportantDate[]; ideas: Idea[]; memories: Memory[] };

export function isoDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function dateAfter(today: string, days: number) {
  const date = new Date(`${today}T12:00:00`);
  date.setDate(date.getDate() + days);
  return isoDate(date);
}
export function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}
export function nextOccurrence(event: ImportantDate, today: string) {
  if (!event.yearly) return event.date;
  const year = Number(today.slice(0, 4));
  // February 29 birthdays fall on February 28 in a non-leap year.
  const inYear = (y: number) => {
    const month = Number(event.date.slice(5, 7));
    const day = Math.min(Number(event.date.slice(8)), new Date(y, month, 0).getDate());
    return `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };
  const next = inYear(year);
  return next >= today ? next : inYear(year + 1);
}
export function daysUntil(date: string, today: string) {
  return Math.round((Date.parse(`${date}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86400000);
}
export function sampleConversation(contact: Contact) {
  return `Caught up with ${contact.name.split(' ')[0]} over lunch. We talked about ${contact.interests.toLowerCase()}. They would love to make more time for that this year. Remember to ask how it is going next time we catch up.`;
}
export function createSampleData(): DemoData {
  const today = isoDate(new Date());
  return {
    today,
    contacts: [
      { id: 'maya', name: 'Maya Bennett', relationship: 'Friend', phone: '(555) 010-0142', email: 'maya@example.com', interests: 'Pottery, hiking, and trying new coffee shops. Loves a good mystery novel.' },
      { id: 'alex', name: 'Alex Rivera', relationship: 'Friend', phone: '(555) 010-0183', email: 'alex@example.com', interests: 'Cooking, film photography, and weekend farmers markets. Learning to make sourdough.' },
      { id: 'emma', name: 'Emma Collins', relationship: 'Family', phone: '(555) 010-0167', email: 'emma@example.com', interests: 'Gardening, watercolor painting, and live jazz. Favorite flowers are peonies.' },
      { id: 'james', name: 'James Parker', relationship: 'Coworker', phone: '(555) 010-0124', email: 'james@example.com', interests: 'Board games, trail running, and specialty tea. Training for a half marathon.' },
      { id: 'olivia', name: 'Olivia Brooks', relationship: 'Family', phone: '(555) 010-0196', email: 'olivia@example.com', interests: 'Travel, baking, and puzzles. Planning a trip to Japan.' },
      { id: 'noah', name: 'Noah Kim', relationship: 'Friend', phone: '(555) 010-0158', email: 'noah@example.com', interests: 'Climbing, guitar, and science fiction. Always looking for a new climbing spot.' },
    ],
    dates: [
      { id: 'd1', contactId: 'maya', title: 'Birthday', date: today, yearly: true },
      { id: 'd2', contactId: 'alex', title: 'Birthday', date: dateAfter(today, 5), yearly: true },
      { id: 'd3', contactId: 'emma', title: 'Anniversary', date: dateAfter(today, 12), yearly: true },
      { id: 'd4', contactId: 'james', title: 'Half marathon', date: dateAfter(today, 23), yearly: false },
      { id: 'd5', contactId: 'olivia', title: 'Trip to Japan', date: dateAfter(today, 36), yearly: false },
    ],
    ideas: [
      { id: 'i1', contactId: 'maya', title: 'A pottery workshop together', price: '$50–$100', category: 'Experience', status: 'Saved' },
      { id: 'i2', contactId: 'alex', title: 'Sourdough starter kit', price: '$25–$50', category: 'Item', status: 'Saved' },
      { id: 'i3', contactId: 'emma', title: 'Watercolor travel set', price: '$25–$50', category: 'Item', status: 'Purchased' },
      { id: 'i4', contactId: 'james', title: 'Board game café night', price: 'Under $25', category: 'Experience', status: 'Saved' },
      { id: 'i5', contactId: 'noah', title: 'Science fiction book subscription', price: '$25–$50', category: 'Subscription', status: 'Saved' },
    ],
    memories: [
      { id: 'm1', contactId: 'maya', date: dateAfter(today, -2), text: 'Met for coffee. Maya finished her first pottery class and wants to try making a whole dinner set. She takes her coffee with oat milk.' },
      { id: 'm2', contactId: 'alex', date: dateAfter(today, -4), text: 'Alex is experimenting with sourdough on the weekends. His favorite place to shop is the Saturday farmers market.' },
      { id: 'm3', contactId: 'emma', date: dateAfter(today, -7), text: 'Emma has been painting the flowers in her garden. She mentioned wanting a small watercolor set to take on walks.' },
      { id: 'm4', contactId: 'james', date: dateAfter(today, -9), text: 'James signed up for his first half marathon. He is running three mornings a week and would love some company.' },
    ],
  };
}
