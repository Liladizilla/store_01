export default function Footer() {
  return (
    <footer className="border-t border-line/60">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="font-display text-xl">Realm</p>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-bone/60">
              Realm Limited Company. Skincare and body care, chosen with
              care, shipped worldwide.
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-bone/80">Support</p>
            <ul className="mt-3 space-y-2 text-sm text-bone/60">
              <li>
                <a href="mailto:hello@realmstore.com" className="hover:text-bone">
                  hello@realmstore.com
                </a>
              </li>
              <li>Shipping & returns</li>
              <li>Track an order</li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium text-bone/80">Legal</p>
            <ul className="mt-3 space-y-2 text-sm text-bone/60">
              <li>Terms of service</li>
              <li>Privacy policy</li>
            </ul>
          </div>
        </div>
        <p className="mt-10 text-xs text-bone/40">
          © {new Date().getFullYear()} Realm Limited Company. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
