const glyphs: Record<string, string> = {
  Soy: "M3 19Q9 22 16 15Q22 9 20 3Q15 7 10 7Q3 8 3 19ZM5 17Q14 14 17 8M4 19L2 21",
  Fish: "M3 12Q10 2 18 10L22 6V18L18 14Q10 22 3 12ZM8 11h.5M12 7Q8 12 12 17",
  Shellfish:
    "M9 21L3 12Q1 6 7 5Q12 0 17 5Q23 6 21 12L15 21ZM7 6l4 14M17 6l-4 14M12 4v15",
  Mustard:
    "M4 13Q13 13 15 3Q22 10 19 16Q17 21 12 21Q4 21 4 13ZM8 17Q14 17 16 12",
  arrow: "M3 12h17m-7-7 7 7-7 7",
  up: "M5 19 19 5M5 5h14v14",
  down: "M12 3v18M5 14l7 7 7-7",
  right: "M9 5l7 7-7 7",
  phone:
    "M8 3H5a2 2 0 0 0-2 2C3 13 11 21 19 21a2 2 0 0 0 2-2v-3l-5-2-2 2a15 15 0 0 1-6-6l2-2Z",
  instagram:
    "M8 3h8q5 0 5 5v8q0 5-5 5H8q-5 0-5-5V8q0-5 5-5Zm8 9a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM17.2 6.8h.3v.3h-.3z",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6",
  filter:
    "M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z",
  list: "M4 6h16M4 12h16M4 18h10",
  x: "M5 5l14 14M5 19 19 5",
  "Sesame Seeds":
    "M8 4C1 9 1 15 6 14Q10 13 8 4ZM20 4Q11 6 12 11Q17 15 20 4ZM17 15Q8 14 8 19Q12 23 17 15Z",
  Milk: "M9 3h6v5l3 5v8H6v-8l3-5ZM8 3h8M7 13h10M9 7h6",
  Nuts: "M6 18C1 13 8 5 17 4Q22 5 19 12C17 18 10 23 6 18ZM9 16l5-7M8 12l3-4M13 16l3-5",
  Gluten:
    "M12 22V9M12 9Q7 5 12 1Q17 5 12 9ZM12 14Q5 13 5 7Q11 8 12 14ZM12 14Q19 13 19 7Q13 8 12 14ZM12 20Q5 19 5 13Q11 14 12 20ZM12 20Q19 19 19 13Q13 14 12 20Z",
  Lupin: "M7 19Q0 16 4 8Q9 1 17 5C22 7 22 17 14 20Z M8 14Q5 11 10 8 M12 16l4-6",
  Eggs: "M12 3C5 3 1 21 12 21S19 3 12 3Z",
  check: "M4 12l5 5L20 6",
};
export function Icon({ name, size = 19 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={glyphs[name]} />
    </svg>
  );
}
export function Wave() {
  return (
    <svg
      aria-hidden="true"
      width="39"
      height="11"
      viewBox="0 0 39 11"
      fill="none"
      stroke="var(--clay)"
      strokeWidth="1.55"
      strokeLinecap="round"
    >
      <path d="M1 4Q5 0 10 3T19 3T28 3T38 2 M1 9Q5 5 10 8T19 8T28 8T38 7" />
    </svg>
  );
}
