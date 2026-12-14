import TrackForm from '@/components/TrackForm'

export const metadata = {
  title: 'Track your order',
  description: 'See where your Shreeji Collection order has reached.',
  robots: { index: false, follow: true },
}

export default function Page() {
  return <TrackForm />
}
