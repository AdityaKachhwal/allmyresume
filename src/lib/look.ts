import type { Tag } from "@/lib/types";

export const COLORS: Record<Tag, string> = { Tech: "#4F7BFF", Management: "#14B8A6", Banking: "#E89B0C", AI: "#E056C1", General: "#8B8FA8" };
const GRADS = ["#6D5BFF,#E24BFF", "#38BDF8,#4F46E5", "#FB923C,#EC4899", "#22C55E,#06B6D4", "#F59E0B,#EF4444", "#A855F7,#EC4899"];
export const grad = (id: string) => `linear-gradient(135deg,${GRADS[parseInt(id.slice(0, 6), 16) % GRADS.length]})`;
export const mono = (name: string) => name.slice(0, 2).toUpperCase();
