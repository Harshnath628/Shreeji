import Contact from '@/views/Contact'

export const metadata = {
  title: 'Contact',
  description: 'Talk to Shreeji Collection about sizes, custom orders, bulk enquiries or an order already placed.',
  alternates: { canonical: '/contact' },
}

export default async function Page({ searchParams }) {
  const { topic } = await searchParams
  return <Contact topic={topic} />
}
