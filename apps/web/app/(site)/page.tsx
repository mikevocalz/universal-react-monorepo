import { SiteHeader } from '../../components/site/SiteHeader'
import { Landing } from '../../components/site/Landing'
import { Footer } from '../../components'

// §8.1 landing — server shell; motion lives in the Landing client island.
export default function Home() {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-surface">
      <SiteHeader />
      <main className="min-h-screen flex-1">
        <Landing />
      </main>
      <Footer />
    </div>
  )
}
