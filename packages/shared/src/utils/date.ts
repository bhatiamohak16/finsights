export const toRelativeDate = (date: Date): string => {
  try {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  } catch (error) {
    return "";
  }
};

export const formatDateISO = (date: Date): string => {
  try {
    return date.toISOString().split("T")[0] ?? "";
  } catch (error) {
    return "";
  }
};
