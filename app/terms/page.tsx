import type { Metadata } from "next";
import DocWindow from "@/components/DocWindow";

// Ported 1:1 from legacy/terms/index.html.
export const metadata: Metadata = { title: "PLS FIX (ME) — Terms & Conditions" };

export default function TermsPage() {
  return (
    <DocWindow file="terms.html" windowTitle="terms_and_conditions.txt">
      <div className="content">

      <h1>Terms &amp; Conditions</h1>
      <div className="subtitle">Last updated: <span className="placeholder">28.6. 2026</span></div>

      <h2>1. Who we are</h2>
      <p>
        pls fix (me) is a brand and project operated and legally represented by <span className="placeholder">SmartShark Tech, s.r.o.</span> <br /><br />

        This website, including the pls fix (me) brand, drop pages, reservations, pre-orders, orders, payments, and related communication, is operated by: <br /><br />

        SmartShark Tech, s.r.o. <br />
        Registered office: Na Rejdišti 70/14, 288 02 Nymburk, Czech Republic <br />
        Company ID No.: 23931281 <br />
        Registered in the Commercial Register maintained by the Municipal Court in Prague, Section C, Insert 435168 <br /><br />

        For the purposes of these Terms, SmartShark Tech, s.r.o. is referred to as “we”, “us”, or the “Seller”. <br /><br />

        Contact email: <span className="placeholder">plsfix-me@smartshark.tech</span> <br />
        Website: <span className="placeholder">plsfix-me.com</span>
      </p>

      <h2>2. What these terms cover</h2>
      <p>
        These Terms apply to purchases, reservations, pre-orders, and other transactions made through the pls fix (me) website. <br /><br />

        By placing an order, reservation, or pre-order, you agree to these Terms. <br /><br />

        The current version of these Terms is always available on the website. <br /><br />

        The version valid at the time of your order applies to that order. <br />
      </p>

      <h2>3. The product</h2>
      <p>
        pls fix (me) creates limited clothing, caps, accessories, and related merchandise. <br /><br />

        Our products are usually released through limited drops. <br /><br />

        A drop means that the product is available for reservation or pre-order only for a limited period of time, in a limited quantity, or both. <br /><br />

        Unless stated otherwise on the drop page, the product is not shipped immediately after the order. The caps are sent to production and dispatched only after the relevant drop has fully ended. <br /><br />

        This allows us to avoid unnecessary overproduction, keep the product more exclusive, and focus on producing each item in the best possible quality. <br /><br />

        Product details, including price, availability, estimated production time, estimated shipping date, materials, sizing, colours, and other relevant information, are shown on the product or drop page. <br /><br />

        Because the products are limited, availability is not guaranteed until the order or pre-order is confirmed and paid. <br />
      </p>

      <h2>4. Limited drops and exclusivity</h2>
      <p>
        Our products may be released in small quantities. <br /><br />

        A product shown on the website does not guarantee permanent availability. <br /><br />

        Once a drop is sold out or closed, we may not restock the exact same version. <br /><br />

        In some cases, we may release another batch, edition, or follow-up drop of a similar product. However, any such future batch may have different labelling, marking, numbering, packaging, detail, colour, edition identification, or other distinguishing element. <br /><br />

        This is done to preserve the exclusivity and identity of the first pieces and early drop editions. <br /><br />

        We reserve the right to limit the number of items purchased by one person, especially to keep the drop fair. <br />
      </p>

      <h2>5. Orders and pre-orders</h2>
      <p>
        You can place an order or pre-order through the website. <br /><br />

        Before submitting the order, you will be able to review the selected product, price, payment method, and your contact or delivery details. <br /><br />

        The contract is concluded when we confirm your order by email. <br /><br />

        After placing and paying for a pre-order, you will receive a payment confirmation and an order confirmation. <br /><br />

        Unless stated otherwise, the product is sent to production only after your pre-order has been successfully paid and the relevant drop has closed. <br /><br />

        This means that the product may not exist as ready stock at the time of your order. It is produced based on confirmed demand. <br /><br />

        We use this model to reduce waste, avoid unnecessary surplus stock, maintain the limited nature of the drop, and create a higher-quality product with proper attention to detail. <br /><br />

        If we are unable to fulfil your order, for example because of a production issue, supplier issue, or lack of availability, we will inform you and refund any payment already made. <br />
      </p>

      <h2>6. Reservations</h2>
      <p>
        Some drops may allow a reservation before full purchase. <br /><br />

        A reservation does not always mean that the product is immediately available or already produced. <br /><br />

        Reservation rules, including whether payment is required, whether the reservation is binding, and when the product will be produced or shipped, will be stated on the relevant drop page. <br /><br />

        If a reservation requires payment, the same rules on payment, production, cancellation, withdrawal, and refunds apply unless stated otherwise. <br /><br />

        For paid pre-orders, production starts only after successful payment and usually after the full drop period has ended. <br />
      </p>

      <h2>7. Prices</h2>
      <p>
        All prices are shown on the website. <br /><br />

        Prices may be displayed in EUR, CZK, or another currency, depending on the drop setup. <br /><br />

        The final price will be shown before you confirm the order. <br /><br />

        Unless stated otherwise, the price does not include shipping costs. Shipping costs will be shown before the order is completed. <br /><br />

        We reserve the right to correct obvious pricing errors. <br /><br />

        If an obvious pricing error occurs, we may cancel the affected order and refund any payment already made. <br />
      </p>

      <h2>8. Payment</h2>
      <p>
        Payments are processed through Stripe or another payment provider shown during checkout. <br /><br />

        Available payment methods may include card payment or other methods supported by the payment provider. <br /><br />

        We do not store your full payment card details. <br /><br />

        For pre-orders, your payment confirms your place in the drop and allows us to include your item in production. <br /><br />

        Your order may be processed only after successful payment, unless explicitly stated otherwise. <br />
      </p>

      <h2>9. Delivery</h2>
      <p>
        We deliver to the countries listed during checkout. <br /><br />

        Estimated production and delivery times are shown on the website, on the drop page, or in the order confirmation. <br /><br />

        For limited drops and pre-orders, delivery takes place only after the drop has fully ended and the products have been produced, checked, packed, and shipped. <br /><br />

        This means that delivery may take longer than with standard ready-stock e-commerce. <br /><br />

        We will do our best to meet the estimated production and delivery time, but delivery dates are indicative unless expressly confirmed as binding. <br /><br />

        If production or delivery is delayed, we will inform you using the contact details provided in your order. <br /><br />

        Risk of damage or loss passes to you when you receive the goods. <br />
      </p>

      <h2>10. Digital communication</h2>
      <p>
        By placing an order, reservation, or pre-order, you agree that we may communicate with you electronically, especially by email. <br /><br />

        This includes order confirmation, payment confirmation, production updates, shipping updates, customer support, legal notices, and other information related to your order. <br />
      </p>

      <h2>11. Right of withdrawal</h2>
      <p>
        If you are a consumer, you generally have the right to withdraw from a distance contract within 14 days from receiving the goods. <br /><br />

        You do not need to give a reason. <br /><br />

        To withdraw from the contract, contact us at: <br /><br />

        <span className="placehold">plsfix-me@smartshark.tech</span> <br /><br />

        You may use the model withdrawal form included at the end of these Terms, but it is not required. <br /><br />

        Simply sending the goods back without clearly informing us that you are withdrawing from the contract may not be enough. <br />
      </p>

      <h2>12. Returning goods after withdrawal</h2>
      <p>
        If you withdraw from the contract, you must send the goods back no later than 14 days after informing us about the withdrawal. <br /><br />

        Return address: <br />

        Na Rejdišti 70/14, Nymburk, 28802, Czechia  <br /><br />

        You bear the direct cost of returning the goods, unless we state otherwise. <br /><br />

        The goods should be returned clean, unused, undamaged, and preferably in the original packaging. <br /><br />

        You may inspect the goods as you would in a regular store, but you are responsible for any decrease in value caused by handling the goods beyond what is necessary to inspect them. <br />
      </p>

      <h2>13. Refunds</h2>
      <p>
        If you withdraw from the contract properly, we will refund the payment received from you, including the standard delivery cost, if applicable. <br /><br />

        We may wait with the refund until we receive the returned goods or until you prove that you have sent them back. <br /><br />

        Refunds will usually be made using the same payment method used for the original transaction, unless agreed otherwise. <br /><br />

        Additional delivery costs resulting from your choice of a delivery method other than the cheapest standard delivery offered by us may not be refunded. <br />
      </p>

      <h2>14. Exceptions to withdrawal</h2>
      <p>
        The right of withdrawal may not apply in cases provided by law. <br /><br />

        This may include, for example, goods made to your specifications or clearly personalised goods. <br /><br />

        If a specific product is non-returnable due to personalisation or another legal exception, this will be stated on the product page. <br /><br />

        A limited drop or pre-order alone does not automatically remove your statutory consumer rights, unless a legal exception applies. <br />
      </p>

      <h2>15. Defective goods and complaints</h2>
      <p>
        We are responsible for defects according to applicable law. <br /><br />

        If the product is defective, you may contact us at: <br />

        <span className="placeholder">plsfix-me@smartshark.tech</span>  <br /><br />

        Please include:
      </p>

      <ul>
        <li>your name,</li>
        <li>order number,</li>
        <li>description of the defect,</li>
        <li>photo of the defect, if possible,</li>
        <li>preferred solution.</li>
      </ul>

      <p>
        A defect does not include normal wear and tear, damage caused by improper use, incorrect washing, careless handling, or natural changes in the material. <br /><br />

        We will handle complaints without undue delay and within the legal period. <br />
      </p>

      <h2>16. Care instructions</h2>
      <p>
        Please follow the care instructions provided with the product or on the product page. <br /><br />

        Damage caused by incorrect washing, drying, ironing, cleaning, storage, or other improper care may not be considered a defect. <br />
      </p>

      <h2>17. Product photos and colours</h2>
      <p>
        We try to display products as accurately as possible. <br /><br />

        However, colours may look slightly different depending on your screen, lighting, device settings, or production batch. <br /><br />

        Minor differences in colour, texture, stitching, placement, embroidery, print, label positioning, or finish may occur and do not automatically mean the product is defective. <br />
      </p>

      <h2>18. Intellectual property</h2>
      <p>
        All content on the website, including the pls fix (me) name, texts, graphics, designs, photos, logos, product concepts, visual identity, campaign concepts, and related materials, is protected by intellectual property rights. <br /><br />

        You may not copy, reproduce, distribute, modify, imitate, or commercially use our content without our prior written consent. <br /><br />

        Buying a product does not give you any rights to our brand, designs, or intellectual property. <br />
      </p>

      <h2>19. User behaviour</h2>
      <p>
        You agree not to misuse the website. <br /><br />

        In particular, you must not: <br />
      </p>

      <ul>
        <li>interfere with the website operation,</li>
        <li>attempt unauthorised access,</li>
        <li>use the website for fraudulent purposes,</li>
        <li>copy or scrape website content without permission,</li>
        <li>place orders using false or misleading information,</li>
        <li>attempt to bypass order limits or drop rules.</li>
      </ul>

      <p>
        We reserve the right to cancel suspicious, fraudulent, or abusive orders. <br />
      </p>

      <h2>20. Liability</h2>
      <p>
        We are liable according to applicable law. <br /><br />

        We are not liable for delays or failures caused by circumstances beyond our reasonable control, such as carrier delays, supplier issues, production issues, technical outages, strikes, natural events, import or customs delays, or other force majeure events. <br /><br />

        Nothing in these Terms limits your statutory consumer rights. <br />
      </p>

      <h2>21. Alternative dispute resolution</h2>
      <p>
        If you are a consumer and a dispute arises between you and us, you may contact the Czech Trade Inspection Authority for alternative dispute resolution. <br /><br />

        Czech Trade Inspection Authority / Česká obchodní inspekce <br />
        Website: <span className="placeholder">coi.gov.cz</span> <br /><br />

        Before starting alternative dispute resolution, we recommend contacting us first so we can try to resolve the matter directly. <br />
      </p>

      <h2>22. Governing law</h2>
      <p>
        These Terms are governed by the laws of the Czech Republic. <br /><br />

        If you are a consumer, this does not affect any mandatory rights you may have under the laws of your country of residence. <br />
      </p>

      <h2>23. Changes to these Terms</h2>
      <p>
        We may update these Terms from time to time. <br /><br />

        The version valid at the time of your order applies to that order. <br /><br />

        The latest version will always be available on the website. <br />
      </p>

            </div>
    </DocWindow>
  );
}
