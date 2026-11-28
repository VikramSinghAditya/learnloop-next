import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link href="/" className="logo">
            <span className="logo-mark" aria-hidden="true">L</span> Learnloop
          </Link>
          <p className="footer-about">Short lessons, real skills. Learn at your own pace.</p>
        </div>
        <div>
          <h4>Learn</h4>
          <Link href="/#courses">All courses</Link>
          <Link href="/#how">How it works</Link>
          <Link href="/#reviews">Reviews</Link>
        </div>
        <div>
          <h4>Company</h4>
          <Link href="/">About us</Link>
          <Link href="/">Careers</Link>
          <Link href="/">Contact</Link>
        </div>
        <div>
          <h4>Support</h4>
          <Link href="/">Help centre</Link>
          <Link href="/">Privacy policy</Link>
          <Link href="/">Terms of use</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} Learnloop. All rights reserved.</p>
      </div>
    </footer>
  );
}
