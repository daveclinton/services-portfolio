import type { Metadata } from "next"
import Link from "next/link"
import { email } from "@/lib/portfolio-data"

export const metadata: Metadata = {
  title: "Privacy",
  description: "How email subscriptions and Ask AI handle the information you choose to share.",
  alternates: { canonical: "/privacy" },
}

export default function PrivacyPage() {
  return (
    <article>
      <header className="page-header">
        <h1>Your privacy</h1>
        <p>
          How the newsletter and <Link href="/ask-ai">Ask AI</Link> use your information.
        </p>
      </header>

      <div className="blog-prose">
        <section>
          <h2>Newsletter</h2>
          <p>Subscribe to receive occasional emails from David. If you’re new to the list, Sendy sends a confirmation email. You join after confirming. Existing subscribers do not receive another confirmation. Signup respects previous opt-outs and blocked addresses.</p>
          <p>This site stores subscription, confirmation, and unsubscribe records. Sendy receives your address and email content to deliver messages and handle delivery blocks. Every newsletter has an unsubscribe link. An opt-out record is kept so you do not receive future newsletters.</p>
          <p>Temporary, hashed network and email identifiers help limit repeated signup requests. Your email address is not added to chat records or application request logs. Newsletter consent is separate from Ask AI.</p>
        </section>
        <section>
          <h2>Ask AI</h2>
          <p>
            Sending a message means you agree to have your questions and the assistant&apos;s
            answers stored for 30 days to review and improve answer quality. If you do not
            want your conversation stored, do not send a message.
          </p>
          <p>
            Selected projects and saved brief edits stay in this browser tab. When you send a
            follow-up, the selected context or reviewed brief is sent with it and stored for
            the same 30 days. Unsaved edits are not sent. Choose Remove above the message box
            to leave a selection out of future questions. This does not delete earlier questions.
          </p>
        </section>

        <section>
          <h2>Technical information</h2>
          <p>
            Chat records include a random conversation ID, timestamps, response status, and
            broad device, browser, and operating system types. Raw IP addresses and complete
            browser identification strings are not stored. A network hash that changes daily
            is kept briefly to help detect abuse and review quality.
          </p>
        </section>

        <section>
          <h2>Service providers</h2>
          <p>
            OpenAI processes your messages to generate answers. If a successful conversation
            suggests hiring, pricing, or contact interest, a short question and answer preview
            may be sent through Sendy as a private notification. Greetings, ordinary browsing,
            and failed answers do not trigger this under the default policy. These services
            process the conversation to operate and improve Ask AI.
          </p>
        </section>

        <section>
          <h2>Keep private information out of chats</h2>
          <p>
            Do not send passwords, contact details, health or financial information, or
            anything else you consider private.
          </p>
        </section>

        <section>
          <h2>Access and deletion</h2>
          <p>
            Conversations expire after 30 days. To request access to or deletion of your
            subscription or chat data, <a href={email.href}>email David</a>. For a chat, include
            its approximate date and what you asked so it can be found.
          </p>
        </section>
      </div>
    </article>
  )
}
