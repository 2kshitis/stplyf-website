import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Clock3, ShieldCheck } from "lucide-react";
import styles from "./pricing.module.css";

const plans = [
  { name: "Starter", price: "₹999", description: "For individuals and smaller teams.", features: ["500 AI messages per month", "Personal workspace", "Basic automation", "Email support"] },
  { name: "Professional", price: "₹2,999", description: "Advanced tools for growing businesses.", features: ["2,000 AI messages per month", "Advanced analytics", "Document-based AI", "Advanced workflows", "Priority support"], featured: true },
  { name: "Business", price: "₹5,999", description: "For collaborative business operations.", features: ["5,000 AI messages per month", "Team workspace", "Business automation", "Priority support"] },
];

export const metadata = {
  title: "Pricing & 7-Day Professional Trial | StpLYF",
  description: "Explore proposed StpLYF subscription plans and the upcoming seven-day free trial of Professional.",
};

export default function PricingPage() {
  return <main className={styles.page}>
    <header className={styles.nav}><Link href="/"><ArrowLeft size={17}/> Back to StpLYF</Link><strong>Stp<span>LYF</span>.</strong><span className={styles.label}>EARLY ACCESS</span></header>
    <div className={styles.wrap}>
      <div className={styles.hero}>
        <p className={styles.eyebrow}>SIMPLE PRICING · CLEAR VALUE</p>
        <h1>Experience Professional.<br/><span>Free for 7 days.</span></h1>
        <p>We’re preparing a seven-day free trial of the Professional plan for new customers. The trial is not open for registration yet, and no payment is collected on this page.</p>
        <div className={styles.trial}><Clock3 size={20}/><span><strong>Upcoming offer:</strong> 7 days of Professional access at ₹0, then ₹2,999/month only if you choose to subscribe. No automatic charge from this preview.</span></div>
        <Link className={styles.cta} href="/account">Customer account status <ArrowRight size={17}/></Link>
        <p><Link href="/workspace">Try the free browser workspace instead</Link></p>
      </div>
      <section className={styles.grid} aria-label="Subscription plans">
      {plans.map(plan=><article className={styles.card} key={plan.name}>
        {plan.featured && <div className={styles.featured}>7-DAY FREE TRIAL PLANNED</div>}
        <h2>{plan.name}</h2><p>{plan.description}</p>
        <div className={styles.price}>{plan.price}<small>/month</small></div>
        <ul>{plan.features.map(f=><li key={f}><Check size={17}/>{f}</li>)}</ul>
        <span className={styles.pending}>Subscriptions not yet available</span>
      </article>)}
      </section>
      <section className={styles.faq}>
        <h2>Trial policy</h2>
        <div><h3>How long is the free trial?</h3><p>Seven consecutive days after the trial is activated on your account, once the subscription system launches.</p></div>
        <div><h3>Will I be charged automatically?</h3><p>No. Our proposed trial flow will require you to explicitly choose and authorize a paid subscription after the trial. The demo page does not collect payment details.</p></div>
        <div><h3>What happens after seven days?</h3><p>Professional trial access ends unless you actively subscribe to a paid plan. Your available Free workspace can continue separately.</p></div>
        <div><h3>Can I try the product now?</h3><p>Yes. The <Link href="/workspace">local browser workspace</Link> has CSV analytics, workflow checklists and document keyword search. Live AI and cloud billing are still in development.</p></div>
      </section>
      <p className={styles.footer}><ShieldCheck size={17}/> Prices and trial terms are proposed and will be confirmed before paid subscriptions launch. No purchases can be made from this page.</p>
    </div>
  </main>;
}
