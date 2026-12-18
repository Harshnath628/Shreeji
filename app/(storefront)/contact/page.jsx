import Contact from '@/views/Contact'

export const metadata = {
  title: 'Contact',
  description: 'Product enquiries, order questions, exchange requests — reach Shri Ji Collection on WhatsApp, email or the contact form.',
  alternates: { canonical: '/contact' },
}

export default async function Page({ searchParams }) {
  const { topic } = await searchParams
  return <Contact topic={topic} />
}
