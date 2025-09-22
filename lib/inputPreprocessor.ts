export function preprocessLeaveRequest(input: string): string {
    let standardizedInput = input.trim().toLowerCase();
  
    // Standardizing leave types
    standardizedInput = standardizedInput
      .replace(/\b(work from home|remote work)\b/g, "WFH")
      .replace(/\b(sick leave|medical leave)\b/g, "sick leave")
      .replace(/\b(vacation|annual leave)\b/g, "leave");
  
    // Replacing informal date mentions
    const today = new Date().toISOString().split("T")[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  
    standardizedInput = standardizedInput
      .replace(/\b(today)\b/g, today)
      .replace(/\b(tomorrow)\b/g, tomorrow)
      .replace(/\b(next monday)\b/g, getNextWeekday(1))
      .replace(/\b(next tuesday)\b/g, getNextWeekday(2))
      .replace(/\b(next wednesday)\b/g, getNextWeekday(3))
      .replace(/\b(next thursday)\b/g, getNextWeekday(4))
      .replace(/\b(next friday)\b/g, getNextWeekday(5));
  
    return standardizedInput;
  }
  
  // Helper function to get the date for "next Monday", "next Tuesday", etc.
  function getNextWeekday(weekday: number): string {
    const today = new Date();
    let daysToAdd = weekday - today.getDay();
    if (daysToAdd <= 0) daysToAdd += 7; // Move to next week if needed
    const targetDate = new Date(today.setDate(today.getDate() + daysToAdd));
    return targetDate.toISOString().split("T")[0];
  }
  