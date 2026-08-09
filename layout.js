import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "Rest Care Inventory",
  description:
    "Weekly supply inventory checks for Rest Care Home Services: caregivers submit counts, the app flags low stock every Sunday, and Claude drafts a prioritized reorder list.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <div className="topbar-inner">
            <Link href="/" className="brand">Rest Care Inventory</Link>
            <nav>
              <Link href="/">Dashboard</Link>
              <Link href="/count">Count Entry</Link>
              <Link href="/reorder">Reorder List</Link>
            </nav>
          </div>
        </header>
        <main className="container">{children}</main>
        <footer className="footer">
          Weekly supply &amp; medication-adjacent inventory tracker for a small assisted living
          home. Caregivers submit counts, the app flags low stock every Sunday evening, and
          Claude drafts a prioritized reorder summary for the owner.
        </footer>
      </body>
    </html>
  );
}
