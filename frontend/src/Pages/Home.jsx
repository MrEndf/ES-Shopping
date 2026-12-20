import Hero from '../Components/Hero'
import Category from '../Components/Category'
import BestSellers from '../Components/BestSellers'
import Newcollections from '../Components/Newcollections'

const Home = () => {
  return (
    <div className="home">
      <Hero />
      <Category />
      <BestSellers />
      <Newcollections />
    </div>
  )
}

export default Home
