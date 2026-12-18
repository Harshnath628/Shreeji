import Home from '@/views/Home'
import { getFeaturedReviews, getShopRating } from '@/lib/reviews'

export const metadata = {
  // The default title in the root layout already names the shop and what it
  // sells, so the home page keeps it rather than restating it; what it needs
  // is its own canonical, or the apex competes with every other spelling of
  // the address a link might use.
  alternates: { canonical: '/' },
}

export default async function Page() {
  // Read on the server because they live in the database, and passed down
  // rather than fetched in the browser so the homepage still arrives in one
  // piece with the reviews already in it.
  const [reviews, rating] = await Promise.all([
    getFeaturedReviews(3),
    getShopRating(),
  ])

  return <Home reviews={reviews} rating={rating} />
}
