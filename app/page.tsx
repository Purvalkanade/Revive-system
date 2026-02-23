import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Navigation */}
      <nav className="border-b border-muted-foreground/20 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">SR</span>
              </div>
              <h1 className="text-xl font-bold text-foreground">Store Ratings</h1>
            </div>
            <div className="flex gap-4">
              <Link href="/auth/login">
                <Button variant="outline">Sign In</Button>
              </Link>
              <Link href="/auth/sign-up">
                <Button>Sign Up</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center space-y-6">
          <h1 className="text-5xl sm:text-6xl font-bold text-balance">
            Discover Trusted Stores
          </h1>
          <p className="text-xl text-muted-foreground text-balance max-w-2xl mx-auto">
            Read honest reviews and ratings from real customers. Find the best stores in your area or browse ratings from customers worldwide.
          </p>
          <div className="flex gap-4 justify-center pt-6">
            <Link href="/auth/login">
              <Button size="lg">Start Browsing</Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button size="lg" variant="outline">Create Account</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-card border-t border-muted-foreground/20 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                <span className="text-2xl">⭐</span>
              </div>
              <h3 className="text-xl font-semibold">Honest Reviews</h3>
              <p className="text-muted-foreground">
                Read verified customer reviews and ratings to make informed decisions.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                <span className="text-2xl">🔍</span>
              </div>
              <h3 className="text-xl font-semibold">Easy Search</h3>
              <p className="text-muted-foreground">
                Find stores near you or search by category to discover new places.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                <span className="text-2xl">📝</span>
              </div>
              <h3 className="text-xl font-semibold">Share Your Opinion</h3>
              <p className="text-muted-foreground">
                Rate stores and leave detailed reviews to help other customers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-12 text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Join thousands of customers helping each other find and rate the best stores.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/auth/sign-up">
              <Button size="lg">Create Your Account</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-muted-foreground/20 bg-background mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-4">
              <h3 className="font-semibold">Store Ratings</h3>
              <p className="text-sm text-muted-foreground">
                The trusted platform for discovering and rating stores.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-sm">Product</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Browse Stores</a></li>
                <li><a href="#" className="hover:text-foreground">Leave Reviews</a></li>
                <li><a href="#" className="hover:text-foreground">Become a Store Owner</a></li>
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-sm">Company</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">About</a></li>
                <li><a href="#" className="hover:text-foreground">Blog</a></li>
                <li><a href="#" className="hover:text-foreground">Careers</a></li>
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-sm">Legal</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Privacy</a></li>
                <li><a href="#" className="hover:text-foreground">Terms</a></li>
                <li><a href="#" className="hover:text-foreground">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-muted-foreground/20 pt-8">
            <p className="text-sm text-muted-foreground text-center">
              © 2024 Store Ratings. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
