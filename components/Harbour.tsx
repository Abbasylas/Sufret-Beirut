import art from "@/data/harbour.json";
// Only locally generated paths from scripts/harbour.cjs enter the SVG.
// The static layer is a CSS background so only one resolution is requested.
export function Harbour() {
  return (
    <div className="shore" aria-hidden="true">
      {(["small", "wide"] as const).map((k) => {
        const width = k === "wide" ? 1200 : 720;
        return (
          <div key={k} className={"coast " + k}>
            <svg
              className="sky"
              viewBox={"0 0 " + width + " 205"}
              width={width}
              height={205}
            >
              <circle className="sun" cx="221" cy="103" r="39" fill="#ca7453" />
            </svg>
            <svg
              className="quay"
              viewBox={"0 0 " + width + " 205"}
              width={width}
              height="205"
              fill="none"
              stroke="#3A5F58"
              strokeLinecap="round"
              strokeLinejoin="round"
              dangerouslySetInnerHTML={{ __html: art[k] }}
            />
          </div>
        );
      })}
    </div>
  );
}
