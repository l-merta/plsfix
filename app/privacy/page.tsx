import type { Metadata } from "next";
import DocWindow from "@/components/DocWindow";

// Ported 1:1 from legacy/privacy/index.html.
export const metadata: Metadata = { title: "PLS FIX (ME) — Privacy Policy" };

export default function PrivacyPage() {
  return (
    <DocWindow file="privacy.html" windowTitle="privacy_policy.txt">
      <div className="content">

      <h1>Privacy Policy</h1>
      <div className="subtitle">Last updated: <span className="placeholder">16.6. 2026</span></div>

      {/* <div className="notice">
        ⚠ <strong>Draft template.</strong> This is a structured starting point under the EU GDPR.
        Fill the highlighted fields and have it reviewed by a qualified person before launch.
      </div> */}

      <h2>1. Who we are</h2>
      <p>
        pls fix (me) is not a separate legal entity. It is a brand, drop, and quiet cry for help operated under <span className="placeholder">SmartShark Tech, s.r.o.</span>
        <br /><br />
        The legal operator and data controller of this website is: <br />
        SmartShark Tech, s.r.o. <br />
        Registered office: Na Rejdišti 70/14, 288 02 Nymburk, Czech Republic <br />
        Company ID No.: 23931281 <br />
        Registered in the Commercial Register maintained by the Municipal Court in Prague, Section C, Insert 435168 <br /><br />
        
        For the purposes of this Privacy Policy, SmartShark Tech, s.r.o. is referred to as “we”, “us”, or the “Controller”. <br /><br />

        For any privacy question, contact us at: <br />
        <span className="placeholder">plsfix-me@smartshark.tech</span>
      </p>

      <h2>2. What data we collect</h2>
      <p>
        We only collect data needed to operate the site, process reservations or orders, and communicate with you. <br /><br />

        This may include:
      </p>
      <ul>
        <li><strong>Email address</strong> — when you reserve a cap, join a waiting list, or subscribe to drop updates.</li>
        <li><strong>Name and delivery details</strong> — if you place an order.</li>
        <li><strong>Order and payment information</strong> — processed through Stripe or another payment provider.</li>
        <li><strong>Basic communication data</strong> — if you contact us by email, form, or social media.</li>
        <li><strong>Consent records</strong> — when you accept cookies, terms, or marketing communication.</li>
        <li><strong>Basic technical data</strong> — such as browser type, device type, IP address, and necessary cookies required for the site to function.</li>
      </ul>

      <p>We do not store your full card number. Payment details are handled by the payment provider.</p>

      <h2>3. Why we use your data</h2>

      <p>
        We use your personal data for the following purposes: <br /><br />
      </p>

      <ul>
        <li><strong>To process your reservation or order</strong> — including payment confirmation, fulfilment, delivery, customer support, and possible returns.</li>
        <li><strong>To send drop updates / newsletter</strong> — only if you signed up or gave consent.</li>
        <li><strong>To respond to your messages</strong> — when you contact us.</li>
        <li><strong>To meet legal and accounting obligations</strong> — for example keeping invoices or transaction records.</li>
        <li><strong>To protect our rights</strong> — for example in case of a dispute, fraud prevention, or misuse of the site.</li>
        <li><strong>To improve the website</strong> — only if analytics cookies are enabled.</li>
      </ul>

      <h2>4. Legal basis</h2>
      <p>We process your data under the following legal bases:</p>

      <ul>
        <li><strong>Performance of a contract</strong> — when we process your reservation, order, payment, or delivery.</li>
        <li><strong>Consent</strong> — when you sign up for newsletters, drop updates, or allow optional cookies.</li>
        <li><strong>Legal obligation</strong> — when we must keep accounting or tax records.</li>
        <li><strong>Legitimate interest</strong> — for basic communication, site security, fraud prevention, and protection of our rights.</li>
      </ul>

      <p>For tax documents, Czech law generally requires retention of VAT tax documents for 10 years from the end of the relevant tax period.  </p>

      <h2>5. Payments &amp; Stripe</h2>
      <p>
        Payments may be processed by <strong>Stripe</strong> or another secure payment provider. <br /><br />

        We receive payment confirmation and basic order information, but we do not receive or store your full card number. <br /><br />

        Stripe or the relevant payment provider may process your data as an independent controller or processor according to its own privacy policy. <br /><br />
      </p>

      <h2>6. Who we share data with</h2>
      <p>
        We only share your data where necessary. <br /><br />

        This may include: <br />
      </p>

      <ul>
        <li>payment providers</li>
        <li>hosting and website providers</li>
        <li>e-commerce tools</li>
        <li>delivery providers</li>
        <li>email and newsletter tools</li>
        <li>accounting or tax advisors</li>
        <li>public authorities, if required by law.</li>
      </ul>

      <p>We do not sell your personal data.</p>
      
      <h2>7. How long we keep it</h2>
      <p>We keep your data only for as long as necessary.</p>

      <ul>
        <li><strong>Order data</strong> — for the time needed to complete the order, handle returns, complaints, and protect our rights.</li>
        <li><strong>Accounting and tax records</strong> — for the period required by law.</li>
        <li><strong>Newsletter data</strong> — until you unsubscribe or withdraw consent.</li>
        <li><strong>Communication data</strong> — for as long as needed to respond and, if necessary, protect our rights.</li>
        <li><strong>Cookie consent records</strong> — for as long as needed to prove your choice.</li>
      </ul>

      <h2>8. Your rights</h2>
      <p>Under GDPR, you have the right to:</p>

      <ul>
        <li>access your personal data</li>
        <li>correct inaccurate data</li>
        <li>request deletion of your data</li>
        <li>restrict processing</li>
        <li>object to processing</li>
        <li>request data portability</li>
        <li>withdraw consent at any time</li>
        <li>lodge a complaint with a data protection authority</li>
      </ul>

      <p>
        In the Czech Republic, the supervisory authority is: <br /><br />

        Úřad pro ochranu osobních údajů <br />
        Website: <span className="placeholder">uoou.gov.cz</span> <br /><br />

        You can contact us about your rights at: <br /><br />

        <span className="placeholder">plsfix-me@smartshark.tech</span> <br /><br />

        The GDPR rights include, among others, access, rectification, erasure, restriction, objection, portability, and the right to complain to a supervisory authority.  
      </p>

      <h2>9. Cookies</h2>
      <p>
        Cookies are small files stored in your browser. They help the website work properly, remember your choices, and, if you allow it, help us understand how the site is used. <br /><br />

        We use the following types of cookies: <br /><br />

        Necessary cookies <br /><br />

        These cookies are required for the site to work. <br /><br />

        They may be used for: <br />
      </p>

      <ul>
        <li>page loading,</li>
        <li>security,</li>
        <li>checkout,</li>
        <li>cart or reservation functionality,</li>
        <li>cookie consent storage.</li>
      </ul>

      <p>
        These cookies do not require consent because the website cannot function properly without them. <br /><br />

        Analytics cookies <br /><br />

        These cookies help us understand how visitors use the site. <br /><br />

        They may show us: <br />
      </p>

      <ul>
        <li>which pages are visited,</li>
        <li>how users move through the site,</li>
        <li>whether the drop page works properly,</li>
        <li>basic performance statistics.</li>
      </ul>

      <p>
        We only use analytics cookies if you give consent. <br /><br />

        Marketing cookies <br /><br />

        These cookies may be used to measure campaigns or show relevant content. <br /><br />

        We only use marketing cookies if you give consent. <br />
      </p>

      <h2>10. Managing cookies</h2>
      <p>
        When you first visit the site, you can choose whether to accept or reject optional cookies. <br /><br />

        You can change or withdraw your cookie consent at any time through the cookie settings on the website. <br /><br />

        You can also block or delete cookies in your browser settings. <br />
      </p>

      <h2>11. Security</h2>
      <p>
        We use reasonable technical and organisational measures to protect your personal data against loss, misuse, unauthorised access, or disclosure. <br /><br />

        That said, no website, payment system, or online service can be guaranteed to be completely secure. <br />
      </p>

      <h2>12. Changes</h2>
      <p>
        We may update this Privacy Policy from time to time. <br /><br />

        The latest version will always be available on this page.
      </p>

            </div>
    </DocWindow>
  );
}
