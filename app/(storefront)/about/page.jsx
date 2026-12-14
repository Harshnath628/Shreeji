import About from '@/views/About'

export const metadata = {
  title: 'About us',
  description: 'It began with one Laddu Gopal at home. How Shreeji Collection makes poshak and shringar, and the care that goes into each piece.',
  alternates: { canonical: '/about' },
}

export default function Page() {
  return <About />
}
