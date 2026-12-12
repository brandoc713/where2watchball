import "@fontsource-variable/inter/index.css";
import "./style.css";
export const metadata = {
  title: "where2watchball · NBA & NFL schedules",
  description:
    "Find US TV channels and streaming options for NBA and NFL games.",
  other: { "page-type": "software", "site-kind": "software" },
};
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-type="software">
      <body>{children}</body>
    </html>
  );
}
