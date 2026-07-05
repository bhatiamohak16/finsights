import React from "react";

const readableText = (hex: string): string => {
  try {
    const color = hex.replace("#", "");
    const r = parseInt(color.substring(0, 2), 16);
    const g = parseInt(color.substring(2, 4), 16);
    const b = parseInt(color.substring(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.6 ? "#1E293B" : "#F8FAFC";
  } catch (error) {
    return "#1E293B";
  }
};

export const Badge = ({ color, children }: { color: string; children: React.ReactNode }) => {
  const textColor = readableText(color);
  return (
    <span className="rounded-full px-2 py-0.5 text-xs font-medium" style={{ backgroundColor: color, color: textColor }}>
      {children}
    </span>
  );
};
