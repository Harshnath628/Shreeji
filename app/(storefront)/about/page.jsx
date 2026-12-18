import About from '@/views/About'

export const metadata = {
  title: 'About us',
  description: 'A journey written by Shri Radha Rani’s grace — how Shri Ji Collection began three years ago, and the devotion behind every piece we choose.',
  alternates: { canonical: '/about' },
}

export default function Page() {
  return <About />
}
