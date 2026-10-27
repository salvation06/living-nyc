import Link from "next/link";
export default function Privacy() {
  return (
    <main className="privacy">
      <Link href="/">← Living NYC</Link>
      <h1>Your questions stay yours.</h1>
      <p>
        Living NYC is an independent portfolio project, not a government
        service.
      </p>
      <ul>
        <li>
          Program data comes from NYC Open Data. Published rules and dates may
          lag current conditions.
        </li>
        <li>
          Saved programs are stored in this browser. They are not synchronized
          to an account in this release. Use the collection view to remove them.
        </li>
        <li>
          Chats are held in page memory, sent to this app’s server to answer
          your question, and not intentionally stored in a conversation
          database.
        </li>
        <li>
          When AI is enabled, your current question and this program’s source
          information are sent to the configured model provider through Vercel
          AI Gateway. Provider and hosting logs/retention policies apply. Do not
          submit names, personal identifiers, medical records, or financial
          documents.
        </li>
        <li>
          Voice uses your browser’s speech service. Voices may be device-local
          or remotely processed; this is not guaranteed offline playback.
        </li>
        <li>
          Shared links contain public program identifiers or report filters such
          as category, agency, population label, and source dates. Private
          keyword searches are omitted from report links. They do not contain
          chat text, ZIP inputs, or account information.
        </li>
        <li>
          When configured, Clerk manages sign-in and account information under
          its own privacy terms. Public browsing does not require an account.
        </li>
        <li>
          ZIP entry provides NYC browsing context only. It does not screen
          eligibility or filter verified service areas.
        </li>
      </ul>
      <p>
        <a href="https://data.cityofnewyork.us/stories/s/Terms-of-Use/k9k7-3cje/">
          NYC data terms
        </a>{" "}
        · <a href="https://clerk.com/legal/privacy">Clerk privacy</a> ·{" "}
        <a href="https://vercel.com/legal/privacy-policy">Vercel privacy</a>
      </p>
    </main>
  );
}
