import Link from "next/link";

export function AnnouncementBar() {
  return (
    <section className="bar" aria-label="Announcement">
      <div className="wrap">
        <p>
          Open for appointments.{" "}
          <Link className="under" href="/book">
            See free times
          </Link>
        </p>
        <p className="r">
          <Link className="under" href="/contact">
            Ask on WhatsApp
          </Link>
        </p>
      </div>
    </section>
  );
}
