import { Hero } from "@/components/landing/Hero"
import { FeaturedVehicles } from "@/components/landing/FeaturedVehicles"
import { Financing } from "@/components/landing/Financing"
import { Location } from "@/components/landing/Location"

export function Home() {
  return (
    <>
      <Hero />
      <FeaturedVehicles />
      <Financing />
      <Location />
    </>
  )
}
