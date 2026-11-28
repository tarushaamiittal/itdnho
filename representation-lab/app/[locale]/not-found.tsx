import Link from 'next/link'

export default function NotFound() {
  return (
    <>
      <h1>404</h1>
      <p><Link href="/en">Representation Lab</Link> · <Link href="/hi">रिप्रेज़ेंटेशन लैब</Link></p>
    </>
  )
}
