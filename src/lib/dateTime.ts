export function getTodayInputValue(date = new Date()) {
  return toInputDate(date);
}

export function getMaxBookingDateInputValue(date = new Date()) {
  const maxDate = new Date(date);
  maxDate.setDate(maxDate.getDate() + 10);
  return toInputDate(maxDate);
}

export function generateTimeSlots() {
  const slots: string[] = [];
  for (let hour = 9; hour <= 19; hour += 1) {
    for (const minute of [0, 30]) {
      if (hour === 19 && minute > 0) continue;
      slots.push(`${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`);
    }
  }
  return slots;
}

export function formatTimeSlot(slot: string) {
  const [hourString, minute] = slot.split(':');
  const hour = Number(hourString);
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minute} ${period}`;
}

function toInputDate(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}
