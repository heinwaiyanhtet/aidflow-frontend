/** @type {import('tailwindcss').Config} */
import { heroui } from "@heroui/react";

export const content = [
  "./index.html",
  "./src/**/*.{js,jsx,tsx}",
  "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
];
export const theme = {
  extend: {},
};
export const plugins = [heroui()];
